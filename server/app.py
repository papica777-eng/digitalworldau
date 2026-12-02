"""Digital World AU — Autonomous Google Maps Audit & Outreach Server (FastAPI + Akash Persistent SQLite)."""

from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager
from datetime import datetime
import hmac
import html
import logging
import os
import time
from typing import Any
from zoneinfo import ZoneInfo

from fastapi import Body, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse

from db import get_accounting_summary, get_conn, init_db, load_env_file, record_accounting_event
from notifications import (
    check_inbox_replies_and_forward,
    normalize_email,
    send_telegram_alert,
    verify_unsubscribe_token,
)
from outreach_agent import build_no_website_sms_pitch, resolve_business_offer, run_daily_au_outreach
from places_crawler import crawl_australia_businesses, get_no_website_high_impact_leads, get_top_qualified_targets

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("digitalworld.app")

MELBOURNE_TZ = ZoneInfo("Australia/Melbourne")
HEARTBEAT_STATE: dict[str, Any] = {
    "started_at": int(time.time()),
    "scheduler_ticks": 0,
    "last_b2b_run_date": "",
    "last_b2b_summary": {},
}


def _load_local_env() -> None:
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as fh:
        for line in fh:
            raw = line.strip()
            if not raw or raw.startswith("#") or "=" not in raw:
                continue
            k, v = raw.split("=", 1)
            k = k.strip()
            if k and k not in os.environ:
                os.environ[k] = v.strip()


_load_local_env()


async def run_daily_au_cycle_if_due(db_path: str | None = None) -> dict[str, Any]:
    """Run daily AU Google Maps discovery, site audit, and outreach once per Melbourne business day (Mon-Fri 09:00-17:00)."""
    now_mel = datetime.now(MELBOURNE_TZ)
    today_key = now_mel.strftime("%Y-%m-%d")
    if now_mel.weekday() >= 5 or not (9 <= now_mel.hour < 17):
        return {"ran": False, "reason": "outside_au_business_hours"}

    if HEARTBEAT_STATE["last_b2b_run_date"] == today_key:
        return {"ran": False, "reason": "already_ran_today"}

    has_maps_key = bool((os.environ.get("GOOGLE_PLACES_API_KEY") or "").strip() or (os.environ.get("SERPAPI_API_KEY") or "").strip())
    crawl_res: dict[str, Any] = {"inserted": 0, "weak_or_no_website": 0, "emails_found": 0}
    if has_maps_key:
        crawl_res = await crawl_australia_businesses(db_path=db_path)

    outreach_res = await run_daily_au_outreach(db_path=db_path)
    inbox_res = await check_inbox_replies_and_forward(db_path=db_path)
    if not outreach_res.get("transport_blocked"):
        HEARTBEAT_STATE["last_b2b_run_date"] = today_key

    with get_conn(db_path) as conn:
        acct = get_accounting_summary(conn)

    summary = {"ran": True, "date": today_key, "crawl": crawl_res, "outreach": outreach_res, "inbox": inbox_res, "accounting": acct}
    HEARTBEAT_STATE["last_b2b_summary"] = summary

    await send_telegram_alert(
        f"DIGITAL WORLD AU DAILY ACCOUNTING ({today_key}):\n"
        f"- New Leads: +{crawl_res.get('inserted', 0)} (Weak/No-Site: {crawl_res.get('weak_or_no_website', 0)})\n"
        f"- Emails Sent Today: {acct['emails_sent_today']} | Total: {acct['emails_sent_total']}\n"
        f"- Warm Replies: {acct['replies_total']} ({acct['reply_rate_pct']}%) | Unsubs: {acct['unsubscribes_total']}\n"
        f"- API Cost: A${acct['total_cost_aud']:.3f} | Pipeline: A${acct['pipeline_value_aud']:,.0f}"
    )
    return summary


async def _scheduler_loop() -> None:
    """Autonomous 24/7 scheduler loop: checks IMAP client replies every 2 minutes + runs daily AU cycle."""
    while True:
        try:
            HEARTBEAT_STATE["scheduler_ticks"] += 1
            if (os.environ.get("AU_AUTOPILOT_ENABLED") or "true").strip().lower() == "true":
                inbox_res = await check_inbox_replies_and_forward()
                HEARTBEAT_STATE["last_inbox_check"] = {"ts": int(time.time()), **inbox_res}
                await run_daily_au_cycle_if_due()
        except Exception as exc:
            logger.exception("Scheduler tick error: %s", exc)
        await asyncio.sleep(120)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    task = asyncio.create_task(_scheduler_loop())
    try:
        yield
    finally:
        task.cancel()


app = FastAPI(title="Digital World AU — Google Maps Audit & Outreach Engine", version="1.0.0", lifespan=lifespan)

allowed_origins = [o.strip() for o in (os.environ.get("ALLOWED_ORIGINS") or "https://digitalworldau.com,https://www.digitalworldau.com").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, Any]:
    init_db()
    with get_conn() as conn:
        total_leads = conn.execute("SELECT COUNT(*) FROM au_leads").fetchone()[0]
        sent_emails = conn.execute("SELECT COUNT(*) FROM au_outreach_log").fetchone()[0]
    return {
        "status": "ok",
        "service": "digitalworldau-outreach-engine",
        "total_leads": total_leads,
        "sent_emails": sent_emails,
        "dry_run": (os.environ.get("OUTREACH_DRY_RUN") or "false").strip().lower() == "true",
        "scheduler": HEARTBEAT_STATE,
    }


@app.get("/")
def root_identity() -> dict[str, Any]:
    return {
        "service": "Digital World AU — Australia Google Maps Audit & Outreach Engine",
        "brand": "https://digitalworldau.com",
        "health": "/health",
        "dashboard": "/dashboard",
    }


@app.get("/unsubscribe", response_class=HTMLResponse)
def unsubscribe_endpoint(email: str = Query(...), token: str = Query(...)) -> HTMLResponse:
    clean_email = normalize_email(email)
    if not verify_unsubscribe_token(clean_email, token):
        raise HTTPException(status_code=403, detail="Invalid unsubscribe verification token")

    init_db()
    with get_conn() as conn:
        conn.execute(
            "INSERT OR IGNORE INTO unsubscribes (email, reason, created_at) VALUES (?, 'one_click_link', ?)",
            (clean_email, int(time.time())),
        )
        conn.execute("UPDATE au_leads SET status = 'unsubscribed' WHERE LOWER(TRIM(email)) = ?", (clean_email,))
        record_accounting_event(
            conn,
            event_type="unsubscribe",
            recipient_email=clean_email,
            transport="http_link",
            status="opted_out",
            notes="Spam Act 2003 1-click unsubscribe",
        )
    return HTMLResponse(
        f"<!doctype html><html><body style='font-family:system-ui;max-width:520px;margin:60px auto;padding:20px;'>"
        f"<h2>You have been unsubscribed</h2>"
        f"<p><strong>{html.escape(clean_email)}</strong> has been permanently removed from Digital World AU outreach.</p>"
        f"</body></html>"
    )


@app.get("/api/replies")
def api_client_replies(limit: int = Query(default=100, ge=1, le=500)) -> dict[str, Any]:
    """Return all captured AU client email replies (warm leads)."""
    init_db()
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT id, lead_id, business_name, city, sender_email, subject, message_body, proposal_file, received_at
            FROM au_replies
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return {"total": len(rows), "replies": [dict(r) for r in rows]}


@app.get("/proposals/{filename}", response_class=HTMLResponse)
def view_generated_proposal(filename: str) -> HTMLResponse:
    """Serve an auto-generated branded HTML proposal for a warm client reply."""
    safe_name = os.path.basename(filename)
    if not safe_name.endswith(".html") or ".." in filename or "/" in filename or "\\" in filename:
        raise HTTPException(status_code=400, detail="Invalid proposal filename")
    prop_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "proposals", safe_name)
    if not os.path.isfile(prop_path):
        raise HTTPException(status_code=404, detail="Proposal not found")
    with open(prop_path, encoding="utf-8") as fh:
        return HTMLResponse(fh.read())


@app.get("/api/sent")
def api_sent_registry(limit: int = Query(default=100, ge=1, le=500)) -> dict[str, Any]:
    """Return deduplicated registry of all already-contacted businesses & emails."""
    init_db()
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT o.id, o.lead_id, l.name AS business_name, l.city, o.recipient_email,
                   o.step, o.subject, o.status, o.sent_at
            FROM au_outreach_log o
            JOIN au_leads l ON l.id = o.lead_id
            ORDER BY o.id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return {"total": len(rows), "sent_registry": [dict(r) for r in rows]}


@app.get("/api/accounting")
def api_accounting(limit: int = Query(default=50, ge=1, le=200)) -> dict[str, Any]:
    init_db()
    with get_conn() as conn:
        summary = get_accounting_summary(conn)
        rows = conn.execute(
            """
            SELECT id, ts, date_au, event_type, business_name, city, recipient_email,
                   step, transport, api_calls_used, estimated_cost_aud, pipeline_value_aud, status, notes
            FROM accounting_ledger
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    return {"summary": summary, "ledger": [dict(r) for r in rows]}


@app.post("/api/test-telegram")
async def test_telegram(x_admin_key: str = Header(default="")) -> dict[str, Any]:
    expected = (os.environ.get("ADMIN_API_KEY") or "").strip()
    if expected and not hmac.compare_digest(expected, (x_admin_key or "").strip()):
        raise HTTPException(status_code=403, detail="Invalid admin key")
    init_db()
    with get_conn() as conn:
        # Auto-scrub any historical non-client system notifications (e.g. GitHub Actions emails)
        conn.execute(
            "DELETE FROM accounting_ledger WHERE event_type = 'reply_received' AND LOWER(recipient_email) LIKE '%@github.com'"
        )
        conn.execute(
            "DELETE FROM au_replies WHERE LOWER(sender_email) LIKE '%@github.com'"
        )
        acct = get_accounting_summary(conn)
    ok = await send_telegram_alert(
        f"DIGITAL WORLD AU TELEMETRY PING:\n"
        f"Bot connected! Leads={acct['total_leads']} | Emails={acct['emails_sent_total']} | "
        f"Replies={acct['replies_total']} | Pipeline=A${acct['pipeline_value_aud']:,.0f}"
    )
    return {"ok": ok, "accounting": acct}


@app.post("/api/check-inbox")
async def trigger_inbox_check(
    limit: int = Query(default=30, ge=1, le=100),
    x_admin_key: str = Header(default=""),
) -> dict[str, Any]:
    expected = (os.environ.get("ADMIN_API_KEY") or "").strip()
    if expected and not hmac.compare_digest(expected, (x_admin_key or "").strip()):
        raise HTTPException(status_code=403, detail="Invalid admin key")
    init_db()
    res = await check_inbox_replies_and_forward(limit=limit)
    HEARTBEAT_STATE["last_inbox_check"] = {"ts": int(time.time()), **res}
    return {"ok": True, **res}


@app.post("/api/sync-state")
def sync_state_snapshot(
    payload: dict[str, Any] = Body(...),
    x_admin_key: str = Header(default=""),
) -> dict[str, Any]:
    """Idempotently hydrate SQLite tables from local snapshot so Akash inherits already-sent dedup locks."""
    expected = (os.environ.get("ADMIN_API_KEY") or "").strip()
    if not expected or not hmac.compare_digest(expected, (x_admin_key or "").strip()):
        raise HTTPException(status_code=403, detail="Invalid admin key")
    init_db()
    inserted_leads = 0
    inserted_logs = 0
    inserted_ledger = 0
    with get_conn() as conn:
        id_map: dict[int, int] = {}
        for row in payload.get("au_leads") or []:
            old_id = row.get("id")
            cur = conn.execute(
                """
                INSERT OR IGNORE INTO au_leads (
                    place_id, name, category, city, suburb, address, phone, website, email,
                    rating, reviews_count, audit_grade, audit_score, ttfb_ms, load_ms, page_kb,
                    has_ssl, has_viewport, tech_stack, audit_issues_json, lead_score, status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    row["place_id"], row["name"], row["category"], row["city"], row["suburb"],
                    row["address"], row["phone"], row["website"], row["email"], row["rating"],
                    row["reviews_count"], row["audit_grade"], row["audit_score"], row["ttfb_ms"],
                    row["load_ms"], row["page_kb"], row["has_ssl"], row["has_viewport"],
                    row["tech_stack"], row["audit_issues_json"], row["lead_score"], row["status"],
                    row["created_at"],
                ),
            )
            if cur.rowcount > 0:
                inserted_leads += 1
            existing = conn.execute("SELECT id FROM au_leads WHERE place_id = ?", (row["place_id"],)).fetchone()
            if existing and old_id is not None:
                id_map[int(old_id)] = int(existing["id"])
                if row.get("status") in ("contacted", "warm", "sequence_complete", "unsubscribed"):
                    conn.execute("UPDATE au_leads SET status = ? WHERE id = ?", (row["status"], existing["id"]))

        for row in payload.get("au_outreach_log") or []:
            mapped_lead_id = id_map.get(int(row["lead_id"]))
            if not mapped_lead_id:
                continue
            cur = conn.execute(
                """
                INSERT OR IGNORE INTO au_outreach_log (lead_id, step, recipient_email, subject, body, status, sent_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (mapped_lead_id, row["step"], row["recipient_email"], row["subject"], row["body"], row["status"], row["sent_at"]),
            )
            if cur.rowcount > 0:
                inserted_logs += 1

        for row in payload.get("unsubscribes") or []:
            conn.execute(
                "INSERT OR IGNORE INTO unsubscribes (email, reason, created_at) VALUES (?, ?, ?)",
                (row["email"], row["reason"], row["created_at"]),
            )

        for row in payload.get("api_usage_counters") or []:
            conn.execute(
                """
                INSERT INTO api_usage_counters (usage_date, metric, count) VALUES (?, ?, ?)
                ON CONFLICT(usage_date, metric) DO UPDATE SET count = MAX(count, excluded.count)
                """,
                (row["usage_date"], row["metric"], row["count"]),
            )

        existing_ledger_count = conn.execute("SELECT COUNT(*) FROM accounting_ledger").fetchone()[0]
        if existing_ledger_count == 0:
            for row in payload.get("accounting_ledger") or []:
                mapped_lid = id_map.get(int(row["lead_id"])) if row.get("lead_id") is not None else None
                conn.execute(
                    """
                    INSERT INTO accounting_ledger (
                        ts, date_au, event_type, lead_id, business_name, city, recipient_email,
                        step, transport, api_calls_used, estimated_cost_aud, pipeline_value_aud, status, notes
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        row["ts"], row["date_au"], row["event_type"], mapped_lid, row["business_name"],
                        row["city"], row["recipient_email"], row["step"], row["transport"],
                        row["api_calls_used"], row["estimated_cost_aud"], row["pipeline_value_aud"],
                        row["status"], row["notes"],
                    ),
                )
                inserted_ledger += 1

    return {
        "ok": True,
        "inserted_leads": inserted_leads,
        "inserted_outreach_logs": inserted_logs,
        "inserted_ledger": inserted_ledger,
    }


@app.post("/api/run-cycle")
async def trigger_manual_cycle(
    crawl: bool = Query(default=True),
    outreach: bool = Query(default=True),
    inbox: bool = Query(default=True),
    x_admin_key: str = Header(default=""),
) -> dict[str, Any]:
    expected = (os.environ.get("ADMIN_API_KEY") or "").strip()
    if expected and not hmac.compare_digest(expected, (x_admin_key or "").strip()):
        raise HTTPException(status_code=403, detail="Invalid admin key")

    init_db()
    crawl_res = await crawl_australia_businesses() if crawl else {"skipped": True}
    outreach_res = await run_daily_au_outreach() if outreach else {"skipped": True}
    inbox_res = await check_inbox_replies_and_forward() if inbox else {"skipped": True}
    return {"ok": True, "crawl": crawl_res, "outreach": outreach_res, "inbox": inbox_res}


@app.get("/dashboard", response_class=HTMLResponse)
def dashboard_html() -> HTMLResponse:
    init_db()
    max_score = int(os.environ.get("MAX_AUDIT_SCORE") or "50")
    with get_conn() as conn:
        # Auto-scrub any historical non-client system notifications (e.g. GitHub Actions emails)
        conn.execute(
            "DELETE FROM accounting_ledger WHERE event_type = 'reply_received' AND LOWER(recipient_email) LIKE '%@github.com'"
        )
        conn.execute(
            "DELETE FROM au_replies WHERE LOWER(sender_email) LIKE '%@github.com'"
        )
        acct = get_accounting_summary(conn)
        client_replies = conn.execute(
            """
            SELECT business_name, city, sender_email, subject, message_body, proposal_file, received_at
            FROM au_replies
            ORDER BY id DESC
            LIMIT 50
            """
        ).fetchall()
        sent_history = conn.execute(
            """
            SELECT o.step, o.recipient_email, o.subject, o.status AS send_status, o.sent_at,
                   l.name, l.city, l.audit_score, l.load_ms, l.reviews_count, l.status AS lead_status, l.category
            FROM au_outreach_log o
            JOIN au_leads l ON l.id = o.lead_id
            ORDER BY o.id DESC
            LIMIT 50
            """
        ).fetchall()
        recent_ledger = conn.execute(
            """
            SELECT date_au, event_type, business_name, recipient_email, step, transport,
                   api_calls_used, estimated_cost_aud, pipeline_value_aud, status, notes
            FROM accounting_ledger ORDER BY id DESC LIMIT 30
            """
        ).fetchall()
    top_targets = get_top_qualified_targets(max_audit_score=max_score, limit=30)
    no_site_leads = get_no_website_high_impact_leads(limit=15)

    def _fmt_ts(ts_val: int) -> str:
        if not ts_val:
            return "—"
        return datetime.fromtimestamp(int(ts_val), MELBOURNE_TZ).strftime("%Y-%m-%d %H:%M AEST")

    def _status_badge(st: str) -> str:
        low = (st or "").lower()
        if low == "warm":
            return '<span class="pill pill-warm">🔥 WARM REPLY</span>'
        if low == "contacted":
            return '<span class="pill pill-sent">SENT</span>'
        if low == "unsubscribed":
            return '<span class="pill pill-unsub">UNSUB</span>'
        return f'<span class="pill">{html.escape(st or "new")}</span>'

    def _proposal_btn(fname: str) -> str:
        if not fname:
            return '<span class="muted">Pending</span>'
        safe = html.escape(fname)
        return f'<a class="btn" href="/proposals/{safe}" target="_blank">Open Proposal</a>'

    reply_rows = "".join(
        f"<tr class='warm-row'><td>{html.escape(_fmt_ts(r['received_at']))}</td>"
        f"<td><strong>{html.escape(r['business_name'])}</strong><br><span class='muted'>{html.escape(r['city'])}</span></td>"
        f"<td>{html.escape(r['sender_email'])}</td>"
        f"<td><strong>{html.escape(r['subject'])}</strong><div class='reply-msg'>{html.escape(r['message_body'])}</div></td>"
        f"<td>{_proposal_btn(r['proposal_file'])}</td></tr>"
        for r in client_replies
    ) or "<tr><td colspan='5' class='muted'>No client replies received yet — IMAP watcher checks every 2 minutes 24/7 and pushes replies here &amp; to @Digitalworldaubot automatically.</td></tr>"

    sent_rows = "".join(
        f"<tr><td>{html.escape(_fmt_ts(r['sent_at']))}</td>"
        f"<td><strong>{html.escape(r['name'])}</strong><br><span class='muted'>{html.escape(r['city'])} · {r['reviews_count']} rev</span></td>"
        f"<td>{html.escape(r['recipient_email'])}</td>"
        f"<td>Step {r['step']}/3 · A${resolve_business_offer(dict(r))['price_aud']:,}</td>"
        f"<td>{html.escape(r['subject'])}</td>"
        f"<td>{_status_badge(r['lead_status'])}</td></tr>"
        for r in sent_history
    ) or "<tr><td colspan='6' class='muted'>No outreach emails dispatched yet.</td></tr>"

    lead_rows = "".join(
        f"<tr><td>{html.escape(r['name'])}</td><td>{html.escape(r['city'])} · {html.escape(r['suburb'])}</td>"
        f"<td><strong>{r['audit_score']}/100</strong> ({r['load_ms']/1000:.1f}s · {r['reviews_count']} rev)</td>"
        f"<td>A${resolve_business_offer(r)['price_aud']:,}</td>"
        f"<td>{html.escape(r['email'] or '—')}</td><td>{_status_badge(r['status'])}</td></tr>"
        for r in top_targets
    ) or "<tr><td colspan='6'>No qualified targets under score 50 yet.</td></tr>"

    no_site_rows = "".join(
        f"<tr><td><strong>{html.escape(r['name'])}</strong> ({html.escape(r['city'])})</td>"
        f"<td>{r['rating']:.1f}★ ({r['reviews_count']} rev)</td>"
        f"<td>{html.escape(r['phone'] or 'Maps only')}</td>"
        f"<td>A${resolve_business_offer(r)['price_aud']:,}</td>"
        f"<td class='muted' style='font-size:12px;'>{html.escape(build_no_website_sms_pitch(r))}</td></tr>"
        for r in no_site_leads
    ) or "<tr><td colspan='5' class='muted'>No no-website prospects logged yet.</td></tr>"

    ledger_rows = "".join(
        f"<tr><td>{html.escape(r['date_au'])}</td><td><strong>{html.escape(r['event_type'])}</strong></td>"
        f"<td>{html.escape(r['business_name'] or '—')}</td><td>{html.escape(r['recipient_email'] or '—')}</td>"
        f"<td>{html.escape(r['transport'])}</td><td>A${float(r['estimated_cost_aud'] or 0):.3f}</td>"
        f"<td>A${float(r['pipeline_value_aud'] or 0):,.0f}</td><td>{html.escape(r['notes'])}</td></tr>"
        for r in recent_ledger
    ) or "<tr><td colspan='8'>No accounting events recorded yet.</td></tr>"

    last_inb = HEARTBEAT_STATE.get("last_inbox_check") or {}
    last_inb_str = _fmt_ts(int(last_inb.get("ts") or 0)) if last_inb.get("ts") else "Initializing..."
    inb_checked = int(last_inb.get("checked") or 0)

    return HTMLResponse(
        f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="60">
<title>Digital World AU · Live Replies, Outreach &amp; Accounting Dashboard</title>
<style>
  body {{ background:#090d16; color:#e2e8f0; font-family:system-ui,-apple-system,sans-serif; margin:0; padding:24px 28px; }}
  h1 {{ margin:0 0 6px; font-size:24px; }}
  h2 {{ margin:26px 0 10px; font-size:16px; color:#f8fafc; }}
  .sub {{ color:#94a3b8; font-size:13px; margin-bottom:18px; }}
  .live-dot {{ display:inline-block; width:9px; height:9px; border-radius:50%; background:#10b981; margin-right:6px; box-shadow:0 0 8px #10b981; }}
  .grid {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin:16px 0 26px; }}
  .card {{ background:#111827; border:1px solid #1e293b; border-radius:10px; padding:15px; }}
  .card-warm {{ border-color:#10b981; background:linear-gradient(135deg,#0d231e,#111827); }}
  .num {{ font-size:25px; font-weight:800; color:#fbbf24; }}
  .card-warm .num {{ color:#34d399; }}
  .lbl {{ font-size:11px; color:#94a3b8; text-transform:uppercase; margin-top:4px; letter-spacing:0.4px; }}
  table {{ width:100%; border-collapse:collapse; background:#111827; border-radius:10px; overflow:hidden; margin-bottom:22px; border:1px solid #1e293b; }}
  th,td {{ padding:10px 12px; border-bottom:1px solid #1e293b; text-align:left; font-size:13px; vertical-align:top; }}
  th {{ background:#0f172a; color:#94a3b8; font-size:11px; text-transform:uppercase; }}
  .warm-box {{ border:1px solid rgba(16,185,129,0.45); }}
  .warm-row {{ background:rgba(16,185,129,0.08); }}
  .reply-msg {{ margin-top:6px; padding:8px 10px; background:#0b1220; border-left:3px solid #10b981; border-radius:4px; white-space:pre-wrap; color:#e2e8f0; font-size:12.5px; }}
  .muted {{ color:#94a3b8; }}
  .pill {{ display:inline-block; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; background:#1e293b; color:#cbd5e1; }}
  .pill-warm {{ background:rgba(16,185,129,0.2); color:#34d399; border:1px solid rgba(16,185,129,0.5); }}
  .pill-sent {{ background:rgba(56,189,248,0.15); color:#38bdf8; border:1px solid rgba(56,189,248,0.35); }}
  .pill-unsub {{ background:rgba(239,68,68,0.15); color:#f87171; }}
  .btn {{ display:inline-block; padding:6px 10px; background:#10b981; color:#04130d; font-weight:700; border-radius:6px; text-decoration:none; font-size:12px; }}
</style>
</head>
<body>
  <h1>Digital World AU — Live Replies, Outreach &amp; Accounting Dashboard</h1>
  <div class="sub"><span class="live-dot"></span>24/7 Akash Autopilot · IMAP Reply Watcher (2 min interval · Last check: <strong>{html.escape(last_inb_str)}</strong>, scanned {inb_checked} emails) · Auto-refreshes every 60s</div>
  <div class="grid">
    <div class="card card-warm"><div class="num">{len(client_replies)} ({acct['reply_rate_pct']}%)</div><div class="lbl">🔥 Client Replies (Warm)</div></div>
    <div class="card"><div class="num">{acct['emails_sent_today']} / {acct['emails_sent_total']}</div><div class="lbl">Emails Sent (Today / Total)</div></div>
    <div class="card"><div class="num">A${acct['pipeline_value_aud']:,.0f}</div><div class="lbl">Active Pipeline (AUD)</div></div>
    <div class="card"><div class="num">{acct['total_leads']}</div><div class="lbl">Audited AU Businesses</div></div>
    <div class="card"><div class="num">{acct['no_website_leads']}</div><div class="lbl">No Website (SMS Ready)</div></div>
    <div class="card"><div class="num">A${acct['total_cost_aud']:.3f}</div><div class="lbl">API &amp; Mail Cost</div></div>
  </div>

  <h2>🔥 Client Replies — Warm Leads Ready To Build Preview ({len(client_replies)})</h2>
  <table class="warm-box"><thead><tr><th>Received (AU)</th><th>Business</th><th>From Email</th><th>Subject &amp; Client Reply</th><th>Proposal</th></tr></thead><tbody>{reply_rows}</tbody></table>

  <h2>✅ Already Sent Registry — Deduplication Locked ({len(sent_history)})</h2>
  <table><thead><tr><th>Sent (AU)</th><th>Business</th><th>Recipient Email</th><th>Step &amp; Offer</th><th>Subject</th><th>Status</th></tr></thead><tbody>{sent_rows}</tbody></table>

  <h2>🎯 Top Qualified AU Targets (&lt;50 Score · Sorted by Lowest Score &amp; Most Reviews)</h2>
  <table><thead><tr><th>Business</th><th>Location</th><th>Audit &amp; Reviews</th><th>Offer</th><th>Email</th><th>Status</th></tr></thead><tbody>{lead_rows}</tbody></table>

  <h2>📱 No-Website High-Impact AU Businesses (Phone / SMS / WhatsApp)</h2>
  <table><thead><tr><th>Business</th><th>Google Rating</th><th>Phone</th><th>Offer</th><th>Ready SMS / WhatsApp Pitch</th></tr></thead><tbody>{no_site_rows}</tbody></table>

  <h2>📒 Accounting &amp; Action Ledger (Telegram Synced)</h2>
  <table><thead><tr><th>Date</th><th>Event</th><th>Business</th><th>Recipient</th><th>Transport</th><th>Cost</th><th>Pipeline</th><th>Notes</th></tr></thead><tbody>{ledger_rows}</tbody></table>
</body>
</html>"""
    )
