"""Resend + SMTP email transport, Spam Act 2003 opt-out, IMAP reply forwarder, and Telegram alerts."""

from __future__ import annotations

import asyncio
import email
from email.header import decode_header
from email.message import EmailMessage
from email.utils import parseaddr
import hashlib
import hmac
import html
import imaplib
import logging
import os
import re
import smtplib
import socket
import sqlite3
import ssl
import subprocess
import time
import urllib.parse
from typing import Any

import httpx

from db import get_conn, init_db, record_accounting_event

logger = logging.getLogger("digitalworld.notifications")

DISPOSABLE_OR_PLACEHOLDER_DOMAINS = {
    "mailinator.com",
    "10minutemail.com",
    "tempmail.com",
    "guerrillamail.com",
    "sharklasers.com",
    "trashmail.com",
    "yopmail.com",
    "throwawaymail.com",
    "example.com",
    "example.org",
    "emailaddress.com",
    "emailaddress.com.au",
    "mail.com",
    "email.com",
    "test.com",
    "domain.com",
    "mysite.com",
    "yourcompany.com",
    "yourdomain.com",
}
_MX_CACHE: dict[str, tuple[bool, str]] = {}
_STRICT_EMAIL_RE = re.compile(r"^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$")


def verify_recipient_mx_deliverable(addr: str) -> tuple[bool, str]:
    """StrictRealEmailVerifier gatekeeper: validate syntax, block disposables/placeholders, and confirm live DNS MX."""
    clean = normalize_email(addr)
    if not _STRICT_EMAIL_RE.match(clean):
        return False, "invalid_syntax"
    local_part, domain = clean.split("@", 1)
    if domain in DISPOSABLE_OR_PLACEHOLDER_DOMAINS or domain.endswith((".edu.au", ".gov.au")):
        return False, f"blocked_domain:{domain}"
    if local_part in ("example", "test", "user", "my", "name", "email", "noreply", "no-reply", "donotreply", "webmaster"):
        return False, f"blocked_local:{local_part}"

    cached = _MX_CACHE.get(domain)
    if cached is not None:
        return cached

    mx_found = False
    mx_host = ""
    try:
        import dns.resolver  # type: ignore

        answers = dns.resolver.resolve(domain, "MX", lifetime=4.0)
        for rdata in answers:
            host = str(rdata.exchange).strip().rstrip(".")
            if host:
                mx_found = True
                mx_host = host
                break
    except Exception:
        pass

    if not mx_found:
        try:
            out = subprocess.check_output(
                ["nslookup", "-type=mx", domain],
                stderr=subprocess.DEVNULL,
                timeout=5,
            ).decode("utf-8", errors="ignore")
            for line in out.splitlines():
                if "mail exchanger =" in line.lower():
                    host = line.split("=", 1)[1].strip().rstrip(".")
                    if host:
                        mx_found = True
                        mx_host = host
                        break
        except Exception:
            pass

    if not mx_found:
        try:
            socket.gethostbyname(domain)
            mx_found = True
            mx_host = domain
        except Exception:
            mx_found = False

    res = (True, f"mx_ok:{mx_host}") if mx_found else (False, f"no_mx:{domain}")
    _MX_CACHE[domain] = res
    return res


def normalize_email(addr: str) -> str:
    """Normalize email address safely."""
    return (addr or "").strip().lower()


def sign_unsubscribe_token(addr: str, secret: str | None = None) -> str:
    """Create deterministic HMAC-SHA256 opt-out verification token for Spam Act 2003 links."""
    key = (secret or os.environ.get("UNSUBSCRIBE_SECRET") or "digitalworldau-dev-unsub-key").encode("utf-8")
    msg = normalize_email(addr).encode("utf-8")
    return hmac.new(key, msg, hashlib.sha256).hexdigest()[:32]


def verify_unsubscribe_token(addr: str, token: str, secret: str | None = None) -> bool:
    """Constant-time validation of unsubscribe link signature."""
    expected = sign_unsubscribe_token(addr, secret)
    return hmac.compare_digest(expected, (token or "").strip())


def build_unsubscribe_url(addr: str) -> str:
    """Construct signed 1-click unsubscribe URL hosted on PUBLIC_BASE_URL."""
    base = (os.environ.get("PUBLIC_BASE_URL") or "https://digitalworldau.com").rstrip("/")
    clean = normalize_email(addr)
    tok = sign_unsubscribe_token(clean)
    return f"{base}/unsubscribe?email={urllib.parse.quote(clean)}&token={tok}"


def is_unsubscribed(conn: sqlite3.Connection, addr: str) -> bool:
    """Return True if recipient has opted out."""
    clean = normalize_email(addr)
    if not clean:
        return True
    row = conn.execute("SELECT 1 FROM unsubscribes WHERE email = ?", (clean,)).fetchone()
    return row is not None


async def send_telegram_alert(message: str) -> bool:
    """Push instant lead, email action, or accounting alert to configured Telegram bot recipients."""
    token = (os.environ.get("TELEGRAM_BOT_TOKEN") or "").strip()
    raw_chat_ids = (os.environ.get("TELEGRAM_CHAT_ID") or "").strip()
    chat_ids = [cid.strip() for cid in raw_chat_ids.split(",") if cid.strip()]
    if not token or not chat_ids:
        logger.info("Telegram alert skipped (credentials unset): %s", message.replace("\n", " | "))
        return False

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    delivered = 0
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            for chat_id in chat_ids:
                resp = await client.post(url, json={"chat_id": chat_id, "text": message})
                if resp.status_code < 400:
                    delivered += 1
                else:
                    logger.warning("Telegram API error (%s): %s", resp.status_code, resp.text[:200])
            return delivered > 0
    except httpx.HTTPError as exc:
        logger.warning("Telegram request failed: %s", exc)
        return False


def _send_smtp_sync(
    *,
    host: str,
    port: int,
    smtp_user: str,
    smtp_pass: str,
    from_addr: str,
    to_email: str,
    subject: str,
    html_full: str,
    text_full: str,
    unsub_url: str,
) -> tuple[bool, str]:
    """Send multipart HTML+text email synchronously via SSL or STARTTLS SMTP."""
    msg = EmailMessage()
    msg["From"] = from_addr
    msg["Reply-To"] = f"Digital World AU <{smtp_user}>"
    msg["To"] = to_email
    msg["Subject"] = subject
    msg["List-Unsubscribe"] = f"<{unsub_url}>"
    msg["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"
    msg.set_content(text_full)
    msg.add_alternative(html_full, subtype="html")

    tls_ctx = ssl.create_default_context()
    ports_to_try = [port] + ([587] if port == 465 else ([465] if port == 587 else []))
    last_exc: Exception | None = None
    for candidate_port in ports_to_try:
        try:
            if candidate_port == 465:
                with smtplib.SMTP_SSL(host, candidate_port, timeout=8, context=tls_ctx) as server:
                    server.login(smtp_user, smtp_pass)
                    server.send_message(msg)
            else:
                with smtplib.SMTP(host, candidate_port, timeout=8) as server:
                    server.ehlo()
                    server.starttls(context=tls_ctx)
                    server.ehlo()
                    server.login(smtp_user, smtp_pass)
                    server.send_message(msg)
            logger.info("Email dispatched via SMTP port %s -> %s", candidate_port, to_email)
            return True, "sent_smtp"
        except (smtplib.SMTPException, OSError) as exc:
            last_exc = exc
            logger.warning("SMTP port %s failed for %s: %s", candidate_port, to_email, exc)
    return False, f"smtp_error: {last_exc}"


async def send_outreach_email(
    conn: sqlite3.Connection,
    to_email: str,
    subject: str,
    html_body: str,
    text_body: str,
) -> tuple[bool, str]:
    """Send Spam Act 2003 compliant outreach email via Resend or SMTP (or dry-run if enabled)."""
    clean_to = normalize_email(to_email)
    if not clean_to or "@" not in clean_to:
        return False, "invalid_email"
    if is_unsubscribed(conn, clean_to):
        return False, "unsubscribed"

    dry_run = (os.environ.get("OUTREACH_DRY_RUN") or "false").strip().lower() == "true"
    if dry_run:
        return True, "dry_run"

    # StrictRealEmailVerifier MX/disposable gatekeeper right before real transmission
    mx_ok, mx_reason = await asyncio.to_thread(verify_recipient_mx_deliverable, clean_to)
    if not mx_ok:
        logger.warning("Blocked unverified recipient %s (%s)", clean_to, mx_reason)
        return False, f"mx_blocked:{mx_reason}"

    api_key = (os.environ.get("RESEND_API_KEY") or "").strip()
    from_addr = (os.environ.get("OUTREACH_FROM_EMAIL") or "Digital World AU <hello@digitalworldau.com>").strip()
    unsub_url = build_unsubscribe_url(clean_to)
    sender_addr = (os.environ.get("SENDER_PHYSICAL_ADDRESS") or "Digital World AU, Melbourne VIC 3000, Australia").strip()

    footer_html = (
        f'<hr style="margin:24px 0;border:none;border-top:1px solid #e5e7eb;">'
        f'<p style="font-size:12px;color:#6b7280;">Digital World AU · '
        f'<a href="https://digitalworldau.com">digitalworldau.com</a> · {html.escape(sender_addr)} · '
        f'<a href="{html.escape(unsub_url)}">Unsubscribe instantly</a></p>'
    )
    footer_text = f"\n\n---\nDigital World AU | https://digitalworldau.com | {sender_addr}\nUnsubscribe: {unsub_url}\n"
    full_html = f"{html_body}{footer_html}"
    full_text = f"{text_body}{footer_text}"

    if api_key and not api_key.startswith("re_replace"):
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                resp = await client.post(
                    "https://api.resend.com/emails",
                    headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                    json={
                        "from": from_addr,
                        "to": [clean_to],
                        "subject": subject,
                        "html": full_html,
                        "text": full_text,
                        "headers": {
                            "List-Unsubscribe": f"<{unsub_url}>",
                            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
                        },
                    },
                )
                if resp.status_code < 400:
                    return True, "sent_resend"
                logger.warning("Resend returned %s, checking SMTP fallback.", resp.status_code)
        except httpx.HTTPError as exc:
            logger.warning("Resend transport error: %s", exc)

    smtp_host = (os.environ.get("SMTP_HOST") or "").strip()
    smtp_port = int(os.environ.get("SMTP_PORT") or "465")
    smtp_user = (os.environ.get("SMTP_USER") or "").strip()
    smtp_pass = (os.environ.get("SMTP_PASS") or "").strip()
    if smtp_host and smtp_user and smtp_pass:
        smtp_from = from_addr if "@" in from_addr else smtp_user
        return await asyncio.to_thread(
            _send_smtp_sync,
            host=smtp_host,
            port=smtp_port,
            smtp_user=smtp_user,
            smtp_pass=smtp_pass,
            from_addr=smtp_from,
            to_email=clean_to,
            subject=subject,
            html_full=full_html,
            text_full=full_text,
            unsub_url=unsub_url,
        )

    return False, "no_email_transport_configured"


def _fetch_imap_recent_sync(imap_host: str, user: str, password: str, limit: int = 25) -> list[dict[str, str]]:
    """Read recent inbox messages via IMAP4_SSL synchronously."""
    results: list[dict[str, str]] = []
    mail = imaplib.IMAP4_SSL(imap_host, 993)
    try:
        mail.login(user, password)
        mail.select("INBOX", readonly=True)
        status, data = mail.search(None, "ALL")
        if status != "OK" or not data or not data[0]:
            return []
        msg_ids = data[0].split()[-limit:]
        msg_ids.reverse()
        for mid in msg_ids:
            res, mdata = mail.fetch(mid, "(RFC822)")
            if res != "OK" or not mdata or not mdata[0]:
                continue
            raw_email = mdata[0][1]
            if not isinstance(raw_email, bytes):
                continue
            msg = email.message_from_bytes(raw_email)

            def _decode(hdr: str) -> str:
                if not hdr:
                    return ""
                out = []
                for b, enc in decode_header(hdr):
                    out.append(b.decode(enc or "utf-8", errors="replace") if isinstance(b, bytes) else str(b))
                return "".join(out)

            subj = _decode(msg.get("Subject", ""))
            from_hdr = _decode(msg.get("From", ""))
            _, sender_email = parseaddr(from_hdr)
            msg_id_hdr = (msg.get("Message-ID") or mid.decode("utf-8", errors="ignore")).strip()

            body_preview = ""
            if msg.is_multipart():
                for part in msg.walk():
                    if part.get_content_type() == "text/plain" and "attachment" not in str(part.get("Content-Disposition")):
                        payload = part.get_payload(decode=True)
                        if payload:
                            body_preview = payload.decode("utf-8", errors="replace")[:520].strip()
                            break
            else:
                payload = msg.get_payload(decode=True)
                if payload:
                    body_preview = payload.decode("utf-8", errors="replace")[:520].strip()

            results.append(
                {
                    "msg_uid": msg_id_hdr,
                    "from_email": normalize_email(sender_email),
                    "from_raw": from_hdr,
                    "subject": subj,
                    "preview": body_preview,
                }
            )
    finally:
        try:
            mail.logout()
        except Exception:
            pass
    return results


async def check_inbox_replies_and_forward(db_path: str | None = None, limit: int = 25) -> dict[str, Any]:
    """Poll IMAP inbox for AU lead replies, update accounting ledger, and forward to Telegram."""
    init_db(db_path)
    imap_host = (os.environ.get("IMAP_HOST") or "imap.gmail.com").strip()
    user = (os.environ.get("SMTP_USER") or "").strip()
    password = (os.environ.get("SMTP_PASS") or "").strip()
    if not user or not password:
        return {"checked": 0, "forwarded": 0, "reason": "imap_credentials_unset"}

    try:
        messages = await asyncio.to_thread(_fetch_imap_recent_sync, imap_host, user, password, limit)
    except Exception as exc:
        logger.warning("IMAP reply check failed: %s", exc)
        return {"checked": 0, "forwarded": 0, "error": str(exc)}

    PUBLIC_MAIL_DOMAINS = {
        "gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "yahoo.com.au",
        "icloud.com", "live.com", "live.com.au", "bigpond.com", "optusnet.com.au",
        "proton.me", "protonmail.com", "aol.com", "me.com",
    }

    IGNORED_SYSTEM_SENDERS = (
        "mailer-daemon@",
        "postmaster@",
        "noreply@",
        "no-reply@",
        "notifications@",
        "notification@",
        "automated@",
        "alerts@",
        "billing@",
        "security@",
        "donotreply@",
        "do-not-reply@",
    )
    IGNORED_SYSTEM_DOMAINS = (
        "github.com",
        "google.com",
        "accounts.google.com",
        "cloudflare.com",
        "vercel.com",
        "netlify.com",
        "akash.network",
        "stripe.com",
        "paypal.com",
        "egov.bg",
    )

    forwarded = 0
    for m in messages:
        sender = m["from_email"]
        uid = m["msg_uid"]
        if not sender or not uid or sender == normalize_email(user):
            continue
        sender_domain = sender.split("@", 1)[1] if "@" in sender else ""
        if any(sender.startswith(b) or b in sender for b in IGNORED_SYSTEM_SENDERS):
            continue
        if sender_domain in IGNORED_SYSTEM_DOMAINS or any(sender_domain.endswith("." + d) for d in IGNORED_SYSTEM_DOMAINS):
            continue

        lead_row = None
        already_logged = False
        with get_conn(db_path) as conn:
            lead_row = conn.execute(
                "SELECT id, name, city, suburb, audit_grade FROM au_leads WHERE LOWER(TRIM(email)) = ?",
                (sender,),
            ).fetchone()
            # Also match replies from ANY staff/owner mailbox on the same custom business domain!
            if not lead_row and sender_domain and sender_domain not in PUBLIC_MAIL_DOMAINS:
                lead_row = conn.execute(
                    """
                    SELECT l.id, l.name, l.city, l.suburb, l.audit_grade
                    FROM au_leads l
                    WHERE LOWER(TRIM(l.email)) LIKE ?
                    ORDER BY CASE WHEN l.status = 'contacted' THEN 0 ELSE 1 END, l.id DESC
                    LIMIT 1
                    """,
                    (f"%@{sender_domain}",),
                ).fetchone()

            subj_low = (m["subject"] or "").lower()
            is_real_reply_subj = subj_low.startswith(("re:", "fw:", "fwd:")) and any(
                k in (subj_low + " " + (m["preview"] or "").lower())
                for k in (
                    "quick question about",
                    "'s website",
                    "website preview",
                    "$0 upfront",
                    "zero upfront risk",
                    "digital world au",
                )
            )
            if not lead_row and not is_real_reply_subj:
                continue

            dup = conn.execute(
                "SELECT 1 FROM accounting_ledger WHERE event_type = 'reply_received' AND notes LIKE ?",
                (f"%{uid}%",),
            ).fetchone()
            if dup:
                already_logged = True
                continue

            biz_name = lead_row["name"] if lead_row else m["from_raw"]
            city = lead_row["city"] if lead_row else "AU"
            lead_id = lead_row["id"] if lead_row else None
            if lead_id is not None:
                conn.execute("UPDATE au_leads SET status = 'warm' WHERE id = ?", (lead_id,))
            record_accounting_event(
                conn,
                event_type="reply_received",
                lead_id=lead_id,
                business_name=biz_name,
                city=city,
                recipient_email=sender,
                transport="imap",
                pipeline_value_aud=790.0,
                status="warm_reply",
                notes=f"uid={uid} | {m['subject'][:120]}",
            )

        if not already_logged:
            proposal_note = ""
            proposal_filename = ""
            if lead_id is not None:
                try:
                    from outreach_agent import resolve_business_offer
                    from proposal_generator import generate_client_proposal

                    with get_conn(db_path) as conn:
                        full_lead = conn.execute("SELECT * FROM au_leads WHERE id = ?", (lead_id,)).fetchone()
                    if full_lead:
                        lead_dict = dict(full_lead)
                        prop_path = generate_client_proposal(lead_dict, resolve_business_offer(lead_dict))
                        proposal_filename = os.path.basename(prop_path)
                        proposal_note = f"\nAuto-Proposal Generated: {proposal_filename}"
                except Exception as exc:
                    logger.warning("Auto-proposal generation skipped: %s", exc)

            with get_conn(db_path) as conn:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO au_replies (
                        lead_id, business_name, city, sender_email, subject, message_body, msg_uid, proposal_file, received_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        lead_id,
                        biz_name,
                        city,
                        sender,
                        m["subject"][:240],
                        m["preview"][:1500],
                        uid,
                        proposal_filename,
                        int(time.time()),
                    ),
                )

            tg_msg = (
                f"🔥 NEW AU CLIENT REPLY (WARM LEAD!)\n"
                f"Business: {biz_name} ({city})\n"
                f"From: {m['from_raw']}\n"
                f"Subject: {m['subject']}\n"
                f"Message:\n{m['preview'][:420]}{proposal_note}"
            )
            await send_telegram_alert(tg_msg)
            forwarded += 1

    return {"checked": len(messages), "forwarded": forwarded}
