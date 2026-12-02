"""Spam Act 2003 compliant Australian B2B Web Design Outreach Agent (Score < 50, Build-First Pay-When-Ready)."""

from __future__ import annotations

import argparse
import asyncio
from datetime import date
import html
import json
import logging
import os
import re
import time
from typing import Any

import httpx

from db import get_accounting_summary, get_conn, init_db, load_env_file, record_accounting_event
from notifications import is_unsubscribed, normalize_email, send_outreach_email, send_telegram_alert

logger = logging.getLogger("digitalworld.outreach")

# Competitive Australian flat-rate packages by granular niche (AUD, $0 upfront until ready)
BUSINESS_PRICING_MATRIX: dict[str, dict[str, Any]] = {
    "plumber": {
        "vertical": "tradies",
        "niche_label": "plumbing business",
        "label": "plumbing lead-generation website",
        "price_aud": 790,
        "cta_feature": "instant Click-to-Call & urgent quote request buttons",
        "roi_template": (
            "For a {niche} in {city}, just 1 or 2 extra emergency call-outs booked from mobile visitors "
            "completely covers the one-time A$790 investment — everything after that is pure profit."
        ),
    },
    "electrician": {
        "vertical": "tradies",
        "niche_label": "electrical business",
        "label": "electrical lead-generation website",
        "price_aud": 790,
        "cta_feature": "instant Click-to-Call & quote request buttons",
        "roi_template": (
            "For an {niche} in {city}, just 1 or 2 extra service jobs booked through your phone "
            "completely pays back the one-time A$790 cost — everything after that is pure profit."
        ),
    },
    "mechanic": {
        "vertical": "auto",
        "niche_label": "auto repair workshop",
        "label": "automotive workshop website",
        "price_aud": 790,
        "cta_feature": "instant Click-to-Call & service booking buttons",
        "roi_template": (
            "For an {niche} in {city}, just 2 regular car services or repairs booked from local mobile searches "
            "completely covers the one-time A$790 fee — everything after that is pure profit."
        ),
    },
    "beauty": {
        "vertical": "beauty",
        "niche_label": "salon",
        "label": "salon & booking website",
        "price_aud": 890,
        "cta_feature": "instant Click-to-Book & call buttons",
        "roi_template": (
            "For a {niche} in {city}, just 4 to 5 new recurring bookings from local mobile searches "
            "completely covers the one-time A$890 build — everything after that is pure profit."
        ),
    },
    "builder": {
        "vertical": "builders",
        "niche_label": "building & renovation company",
        "label": "builder & project portfolio website",
        "price_aud": 1190,
        "cta_feature": "instant Click-to-Call & project quote request buttons",
        "roi_template": (
            "For a {niche} in {city}, even a single won renovation or building project delivers a 5x-10x+ return "
            "on the one-time A$1,190 cost."
        ),
    },
    "dental": {
        "vertical": "clinics",
        "niche_label": "dental clinic",
        "label": "dental clinic & patient-booking website",
        "price_aud": 1290,
        "cta_feature": "instant Click-to-Book & call buttons",
        "roi_template": (
            "For a {niche} in {city}, just 1 new regular patient booking an appointment from their phone "
            "completely covers the one-time A$1,290 investment — everything after that is pure profit."
        ),
    },
    "physio": {
        "vertical": "clinics",
        "niche_label": "physiotherapy clinic",
        "label": "physio clinic & booking website",
        "price_aud": 1290,
        "cta_feature": "instant Click-to-Book & call buttons",
        "roi_template": (
            "For a {niche} in {city}, just 1 new patient completing a treatment plan booked through your site "
            "pays for the entire A$1,290 website upgrade — everything after that is pure profit."
        ),
    },
    "accountant": {
        "vertical": "professional",
        "niche_label": "accounting practice",
        "label": "accounting & advisory authority website",
        "price_aud": 1490,
        "cta_feature": "instant Click-to-Call & consultation booking buttons",
        "roi_template": (
            "For an {niche} in {city}, just 1 new business tax or advisory client "
            "covers the one-time A$1,490 fee many times over."
        ),
    },
    "clinics": {
        "vertical": "clinics",
        "niche_label": "local clinic",
        "label": "clinic & patient-booking website",
        "price_aud": 1290,
        "cta_feature": "instant Click-to-Book & call buttons",
        "roi_template": (
            "For a {niche} in {city}, just 1 new regular patient booking from their phone "
            "completely covers the one-time A$1,290 investment — everything after that is pure profit."
        ),
    },
    "professional": {
        "vertical": "professional",
        "niche_label": "professional services firm",
        "label": "corporate authority website",
        "price_aud": 1490,
        "cta_feature": "instant Click-to-Call & consultation request buttons",
        "roi_template": (
            "For a {niche} in {city}, just 1 new ongoing client booking through your site "
            "covers the one-time A$1,490 fee many times over."
        ),
    },
    "builders": {
        "vertical": "builders",
        "niche_label": "building & renovation company",
        "label": "builder & project portfolio website",
        "price_aud": 1190,
        "cta_feature": "instant Click-to-Call & project quote request buttons",
        "roi_template": (
            "For a {niche} in {city}, even a single won renovation or building project delivers a 5x-10x+ return "
            "on the one-time A$1,190 cost."
        ),
    },
    "auto": {
        "vertical": "auto",
        "niche_label": "auto repair workshop",
        "label": "automotive workshop website",
        "price_aud": 790,
        "cta_feature": "instant Click-to-Call & service booking buttons",
        "roi_template": (
            "For an {niche} in {city}, just 2 regular car services or repairs booked from local mobile searches "
            "completely covers the one-time A$790 fee — everything after that is pure profit."
        ),
    },
    "tradies": {
        "vertical": "tradies",
        "niche_label": "local trade business",
        "label": "tradie lead-generation website",
        "price_aud": 790,
        "cta_feature": "instant Click-to-Call & quote request buttons",
        "roi_template": (
            "For a {niche} in {city}, just 1 or 2 extra jobs booked through your phone "
            "completely covers the one-time A$790 cost — everything after that is pure profit."
        ),
    },
}


def resolve_business_offer(lead: dict[str, Any]) -> dict[str, Any]:
    """Select competitive Australian pricing, niche label, and realistic ROI tailored to the exact business type."""
    name_low = str(lead.get("name") or "").lower()
    cat = str(lead.get("category") or "tradies").lower()

    if re.search(r"\b(dental|dentist|orthodont)", name_low):
        return BUSINESS_PRICING_MATRIX["dental"]
    if re.search(r"\b(physio|chiro|osteo|podiatr)", name_low):
        return BUSINESS_PRICING_MATRIX["physio"]
    if re.search(r"\b(clinic|medical|health|vet|veterinary|optom)", name_low):
        return BUSINESS_PRICING_MATRIX["clinics"]
    if re.search(r"\b(builder|builders|building|construction|homes|renovation|renovations|extensions)\b", name_low):
        return BUSINESS_PRICING_MATRIX["builder"]
    if re.search(r"\b(accountant|accountants|accounting|tax|bookkeep|cpa|chartered)\b", name_low):
        return BUSINESS_PRICING_MATRIX["accountant"]
    if re.search(r"\b(law|lawyer|lawyers|legal|solicitor|conveyanc|consult|advisory|broker)", name_low):
        return BUSINESS_PRICING_MATRIX["professional"]
    if re.search(r"\b(salon|beauty|skin|hair|spa|day spa|barber|nail|nails|lash|lashes|aesthetic)\b", name_low):
        return BUSINESS_PRICING_MATRIX["beauty"]
    if re.search(r"\b(mechanic|mechanics|mechanical|auto|automotive|tyre|tyres|tire|smash|motor|motors|panel beater|brake|car service)\b", name_low):
        return BUSINESS_PRICING_MATRIX["mechanic"]
    if re.search(r"(plumb|drain|gasfit)", name_low):
        return BUSINESS_PRICING_MATRIX["plumber"]
    if re.search(r"(electr|sparky|\bsolar\b|air con|hvac)", name_low):
        return BUSINESS_PRICING_MATRIX["electrician"]
    return BUSINESS_PRICING_MATRIX.get(cat, BUSINESS_PRICING_MATRIX["tradies"])


def _extract_site_specific_diagnostics(lead: dict[str, Any], issues: list[str]) -> tuple[list[str], list[str], str]:
    """Build individualized per-site problem bullets, 1-to-1 tailored upgrade bullets, and subject hook."""
    load_ms = int(lead.get("load_ms") or 0)
    has_ssl = int(lead.get("has_ssl") if lead.get("has_ssl") is not None else 1)
    has_viewport = int(lead.get("has_viewport") if lead.get("has_viewport") is not None else 1)
    tech_stack = str(lead.get("tech_stack") or "").strip()
    phone = str(lead.get("phone") or "").strip()
    city = str(lead.get("city") or "Melbourne").strip()
    audit_score = int(lead.get("audit_score") or 0)
    offer = resolve_business_offer(lead)
    joined_low = " | ".join(i.lower() for i in issues)

    problems: list[str] = []
    upgrades: list[str] = []

    if any("http error" in i.lower() for i in issues):
        problems.append("currently returns an error page when customers click from Google Maps")
        upgrades.append("Launch a rock-solid, always-online site on global edge hosting with sub-1-second load speed")
    elif load_ms >= 2000:
        problems.append(f"takes {load_ms / 1000:.1f} seconds to load on mobile (most visitors leave after 3 seconds)")
        stack_note = f" (replacing slow {tech_stack} bloat)" if tech_stack and tech_stack not in ("Custom/HTML", "None") else ""
        upgrades.append(f"Cut mobile load speed from {load_ms / 1000:.1f}s down to under 1 second{stack_note}")

    if not has_ssl or "ssl" in joined_low:
        problems.append("shows a 'Not Secure' browser warning (missing HTTPS SSL certificate)")
        upgrades.append("Full HTTPS security certificate so Chrome & Safari show your business as trusted")

    if not has_viewport or "viewport" in joined_low:
        problems.append("isn't properly sized for smartphone screens (forcing mobile users to pinch and zoom)")
        upgrades.append("True mobile-first redesign built cleanly for iPhone & Android screens")

    footer_issue = next((i for i in issues if "last updated" in i.lower()), "")
    if footer_issue:
        year_txt = footer_issue.split("(")[-1].rstrip(")")
        problems.append(f"runs on an outdated design ({year_txt})")
        upgrades.append(f"Fresh modern design that matches your reputation instead of looking stuck in {year_txt.replace('last updated ', '')}")
    elif tech_stack in ("Wix", "Weebly", "GoDaddy Builder", "Joomla"):
        problems.append(f"runs on a slow legacy template builder ({tech_stack})")
        upgrades.append(f"Replace the bulky {tech_stack} template with clean, fast custom code")
    elif "script bloat" in joined_low or "jquery 1.x" in joined_low:
        problems.append("loads heavy legacy scripts that freeze older smartphones")
        upgrades.append("Clean zero-bloat architecture that opens instantly even on 4G mobile data")

    if "tap-to-call" in joined_low:
        problems.append("has no one-tap mobile Click-to-Call button on the homepage")
        phone_ref = f" linked directly to {phone}" if phone else ""
        upgrades.append(f"Sticky one-tap mobile Click-to-Call button{phone_ref} so ready buyers call in 1 second")

    if "quote or booking form" in joined_low:
        problems.append("has no quick online quote or booking form visible on the homepage")
        upgrades.append(f"Add {offer['cta_feature']} right above the fold for mobile visitors")

    if "seo title" in joined_low or "h1 service headline" in joined_low:
        problems.append(f"is missing core Google SEO title/heading structure for {city} searches")
        upgrades.append(f"Local Google SEO structure built specifically to rank higher in {city}")

    # Guarantee concise, high-impact lists without generic padding
    if not problems:
        problems.append(f"scored {audit_score}/100 on our mobile speed and conversion audit")
    if len(upgrades) < 3:
        fallbacks = [
            f"Mobile-first layout with {offer['cta_feature']}",
            f"Local Google SEO structure built specifically for {city} searches",
            "Sub-1-second load speed on clean modern code (zero bloated templates)",
        ]
        for fb in fallbacks:
            if len(upgrades) >= 3:
                break
            if fb.lower()[:20] not in " | ".join(u.lower() for u in upgrades):
                upgrades.append(fb)

    if load_ms >= 2500:
        subject_tag = f"loads in {load_ms / 1000:.1f}s"
    elif not has_ssl:
        subject_tag = "showing 'Not Secure'"
    elif not has_viewport:
        subject_tag = "mobile layout issue"
    elif footer_issue:
        subject_tag = "outdated site check"
    else:
        subject_tag = f"mobile check {audit_score}/100"

    return problems[:4], upgrades[:4], subject_tag


def build_no_website_sms_pitch(lead: dict[str, Any]) -> str:
    """Short individualized SMS/WhatsApp pitch for high-review AU businesses with NO website yet."""
    biz_name = str(lead.get("name") or "").strip()
    city = str(lead.get("city") or "Australia").strip()
    reviews = int(lead.get("reviews_count") or 0)
    rating = float(lead.get("rating") or 0.0)
    offer = resolve_business_offer(lead)
    rep_part = f"your {rating:.1f}★ Google rating ({reviews} reviews)" if reviews >= 10 and rating >= 4.0 else f"your Google Maps listing in {city}"
    niche_plural = f"{offer['niche_label']}es" if offer["niche_label"].endswith(("s", "ch", "sh")) else f"{offer['niche_label']}s"
    return (
        f"Hi {biz_name} team — saw {rep_part} and noticed you don't have a website linked yet. "
        f"We build fast mobile sites for AU {niche_plural} for A${offer['price_aud']:,} flat with $0 upfront "
        f"(we build your full preview first, you only pay if you love it). Want a free preview link? — Digital World AU"
    )


def build_au_audit_pitch(lead: dict[str, Any], step: int = 1) -> tuple[str, str, str]:
    """Build individualized 4-block AU B2B pitch: Exact Site Problems -> 1-to-1 Upgrades -> Realistic ROI -> Zero-Risk CTA."""
    biz_name = str(lead.get("name") or "Team").strip()
    city = str(lead.get("city") or "Melbourne").strip()
    suburb = str(lead.get("suburb") or city).strip()
    location_label = city
    grade = str(lead.get("audit_grade") or "critical").strip()
    website = str(lead.get("website") or "").strip()
    audit_score = int(lead.get("audit_score") or 0)
    reviews = int(lead.get("reviews_count") or 0)
    rating = float(lead.get("rating") or 0.0)
    offer = resolve_business_offer(lead)
    price_aud = offer["price_aud"]
    niche = offer["niche_label"]
    cta_feature = offer["cta_feature"]
    realistic_roi = offer["roi_template"].format(niche=niche, city=location_label)
    niche_article = "an" if niche[:1].lower() in "aeiou" else "a"

    reputation_hook = (
        f"You've clearly built a strong {rating:.1f}-star reputation ({reviews} Google reviews) in {location_label}"
        if reviews >= 20 and rating >= 4.2
        else f"I found {biz_name} on Google Maps in {location_label}"
    )

    try:
        issues = json.loads(lead.get("audit_issues_json") or "[]")
    except Exception:
        issues = []

    if step == 1:
        if grade == "no_website":
            subject = f"Quick question about {biz_name}'s Google Maps listing ($0 upfront)"
            text_body = (
                f"Hi {biz_name} team,\n\n"
                f"{reputation_hook} — and noticed you currently don't have a dedicated website linked to your Google Maps profile. "
                f"When local customers in {location_label} search on their phone for {niche_article} {niche}, most check a business's website "
                f"for services, pricing, and trust before calling — so launching your own fast site immediately lifts how many Google Maps views turn into real jobs.\n\n"
                f"What we build for {biz_name}:\n"
                f"- Sub-1-second mobile website tailored specifically to {biz_name}'s services & {location_label} suburbs\n"
                f"- Mobile-first layout with {cta_feature} and your Google reviews showcased up front\n"
                f"- Local Google SEO structure so you rank for local searches beyond just Maps\n\n"
                f"Realistic ROI:\n"
                f"{realistic_roi}\n\n"
                f"Zero upfront risk ($0 deposit):\n"
                f"1) Reply 'YES' to confirm you're interested.\n"
                f"2) We build your full website on a private preview link first.\n"
                f"3) You only pay A${price_aud:,} once it's live, tested on your phone, and 100% approved by you.\n\n"
                f"Want to see a preview? Just reply YES and we'll get started (or view our work at https://digitalworldau.com).\n\n"
                f"Best regards,\nDigital World AU Team\nMelbourne VIC | https://digitalworldau.com"
            )
        else:
            site_problems, site_upgrades, subject_tag = _extract_site_specific_diagnostics(lead, issues)
            problem_bullets = "\n".join(f"- {p[:1].upper()}{p[1:]}" for p in site_problems)
            upgrade_bullets = "\n".join(f"- {u}" for u in site_upgrades)
            site_ref = f" ({website})" if website else ""
            subject = f"Quick question about {biz_name}'s website ({subject_tag})"
            text_body = (
                f"Hi {biz_name} team,\n\n"
                f"{reputation_hook} — so I ran a live technical check on your website{site_ref}. "
                f"Here are the exact issues currently costing you mobile enquiries:\n"
                f"{problem_bullets}\n\n"
                f"Over 50% of mobile visitors leave when a site is slow or awkward on a phone, which means local customers in {location_label} "
                f"searching for {niche_article} {niche} end up calling a competitor instead.\n\n"
                f"How we fix these exact issues for {biz_name}:\n"
                f"{upgrade_bullets}\n\n"
                f"Realistic ROI:\n"
                f"{realistic_roi}\n\n"
                f"Zero upfront risk ($0 deposit):\n"
                f"1) Reply 'YES' to confirm you're interested.\n"
                f"2) We build your full upgraded website on a private preview link first.\n"
                f"3) You only pay A${price_aud:,} once it's live, tested on your phone, and 100% approved by you.\n\n"
                f"Want to see a preview? Just reply YES and we'll get started (or check https://digitalworldau.com/free-website-audit/).\n\n"
                f"Best regards,\nDigital World AU Team\nMelbourne VIC | https://digitalworldau.com"
            )
    elif step == 2:
        subject = f"Re: Quick question about {biz_name}'s website ($0 upfront)"
        text_body = (
            f"Hi {biz_name} team,\n\n"
            f"Quick follow-up on my note about {biz_name}'s website ({audit_score}/100) — our Build-First offer stands: "
            f"$0 deposit while we build your upgraded {offer['label']} on a private preview link first.\n\n"
            f"Realistic ROI: {realistic_roi}\n\n"
            f"You only pay the A${price_aud:,} once you test it on your phone and are 100% happy. Just reply YES and we'll get started.\n\n"
            f"Best,\nDigital World AU | https://digitalworldau.com"
        )
    else:
        subject = f"Last check-in — private website preview for {biz_name}?"
        text_body = (
            f"Hi {biz_name} team,\n\n"
            f"Final note before I close your file for {location_label} — if you'd like us to build {biz_name}'s upgraded website "
            f"on a private preview link with $0 upfront (A${price_aud:,} only when live-tested and approved), "
            f"just reply YES. Otherwise I won't bother your inbox again.\n\n"
            f"Cheers,\nDigital World AU | https://digitalworldau.com"
        )

    html_paragraphs = "".join(f"<p>{html.escape(p).replace(chr(10), '<br>')}</p>" for p in text_body.split("\n\n"))
    return subject, html_paragraphs, text_body


async def personalize_with_llm_if_enabled(lead: dict[str, Any], step: int) -> tuple[str, str, str]:
    """Optionally polish email via Gemini OpenAI-compat API; strictly preserve Problem -> Upgrade -> ROI -> $0 Upfront."""
    subject, body_html, body_text = build_au_audit_pitch(lead, step=step)
    api_key = (os.environ.get("LLM_API_KEY") or "").strip()
    base_url = (os.environ.get("LLM_BASE_URL") or "").strip().rstrip("/")
    model = (os.environ.get("LLM_MODEL") or "gemini-2.5-flash").strip()
    if not api_key or not base_url:
        return subject, body_html, body_text

    offer = resolve_business_offer(lead)
    price_token = f"A${offer['price_aud']:,}"
    prompt = (
        f"Rewrite this Australian B2B outreach email for '{lead.get('name')}' in {lead.get('city')} so it reads like a genuine, "
        f"hand-written 1-to-1 email tailored specifically to THEIR business (never a generic mass template). "
        f"STRICT RULES: Plain business English (NO jargon like TTFB, HTML, JSON-LD, Core Web Vitals). "
        f"Keep every exact measured problem of THIS specific website, the 1-to-1 tailored fixes, the Realistic ROI section, "
        f"the exact flat price {price_token}, $0 upfront / pay only once live & approved, 'reply YES', and https://digitalworldau.com. "
        f"Under 210 words, authentic Australian B2B tone, zero emojis.\n\n"
        f"{body_text}"
    )
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                f"{base_url}/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={"model": model, "temperature": 0.2, "messages": [{"role": "user", "content": prompt}]},
            )
            if resp.status_code == 200:
                polished = resp.json()["choices"][0]["message"]["content"].strip()
                if (
                    polished
                    and len(polished) > 100
                    and "digitalworldau.com" in polished
                    and "YES" in polished
                    and price_token in polished
                    and "ROI" in polished
                ):
                    polished_html = "".join(
                        f"<p>{html.escape(p).replace(chr(10), '<br>')}</p>" for p in polished.split("\n\n")
                    )
                    return subject, polished_html, polished
    except Exception as exc:
        logger.warning("LLM personalization fallback engaged: %s", exc)

    return subject, body_html, body_text


def check_daily_b2b_budget(conn: Any, max_daily: int) -> int:
    """Return remaining outreach email quota for today."""
    today_key = date.today().isoformat()
    row = conn.execute(
        "SELECT count FROM api_usage_counters WHERE usage_date = ? AND metric = 'b2b_emails'",
        (today_key,),
    ).fetchone()
    used = int(row["count"]) if row else 0
    return max(0, max_daily - used)


def increment_daily_b2b_count(conn: Any) -> None:
    """Increment daily B2B send counter."""
    today_key = date.today().isoformat()
    conn.execute(
        """
        INSERT INTO api_usage_counters (usage_date, metric, count) VALUES (?, 'b2b_emails', 1)
        ON CONFLICT(usage_date, metric) DO UPDATE SET count = count + 1
        """,
        (today_key,),
    )


async def run_daily_au_outreach(
    db_path: str | None = None,
    max_audit_score: int | None = None,
    batch_limit: int | None = None,
    delay_seconds: float = 0.0,
) -> dict[str, Any]:
    """Send throttled Step 1, Day-3, Day-7 emails ONLY to AU leads with audit_score < 50 (or no_website)."""
    init_db(db_path)
    max_daily = int(os.environ.get("MAX_DAILY_B2B_EMAILS") or "25")
    score_cutoff = max_audit_score if max_audit_score is not None else int(os.environ.get("MAX_AUDIT_SCORE") or "50")
    now = int(time.time())
    sent = 0
    skipped = 0
    consecutive_errors = 0
    transport_blocked = False
    dispatched_list: list[dict[str, Any]] = []

    with get_conn(db_path) as conn:
        remaining = check_daily_b2b_budget(conn, max_daily)
        if batch_limit is not None:
            remaining = min(remaining, max(0, int(batch_limit)))
        if remaining <= 0:
            return {"sent": 0, "skipped": 0, "remaining_quota": 0, "transport_blocked": False, "dispatched": []}

        rows = conn.execute(
            """
            SELECT l.*,
                   COALESCE(MAX(o.step), 0) AS last_step,
                   COALESCE(MAX(o.sent_at), 0) AS last_sent_at
            FROM au_leads l
            LEFT JOIN au_outreach_log o ON o.lead_id = l.id
            LEFT JOIN unsubscribes u ON LOWER(TRIM(l.email)) = u.email
            WHERE l.email != ''
              AND (l.audit_grade = 'no_website' OR l.audit_score < ?)
              AND l.status IN ('new', 'contacted')
              AND u.email IS NULL
              AND NOT EXISTS (
                  SELECT 1 FROM au_outreach_log ox
                  WHERE LOWER(TRIM(ox.recipient_email)) = LOWER(TRIM(l.email))
                    AND ox.lead_id != l.id
              )
            GROUP BY l.id
            HAVING (last_step = 0)
                OR (last_step = 1 AND last_sent_at <= ?)
                OR (last_step = 2 AND last_sent_at <= ?)
            ORDER BY last_step DESC, l.audit_score ASC, l.reviews_count DESC, l.lead_score DESC
            LIMIT ?
            """,
            (score_cutoff, now - 3 * 86400, now - 4 * 86400, remaining),
        ).fetchall()
        candidates = [dict(r) for r in rows]

    seen_emails_this_run: set[str] = set()
    for lead in candidates:
        recipient = normalize_email(lead["email"])
        if not recipient or recipient in seen_emails_this_run:
            skipped += 1
            continue

        next_step = int(lead["last_step"]) + 1
        with get_conn(db_path) as conn:
            if is_unsubscribed(conn, recipient):
                skipped += 1
                continue
            # Hard email-level deduplication guard (blocks duplicate branches & repeat step sends)
            dup_row = conn.execute(
                """
                SELECT 1 FROM au_outreach_log
                WHERE (LOWER(TRIM(recipient_email)) = ? AND lead_id != ?)
                   OR (lead_id = ? AND step = ?)
                LIMIT 1
                """,
                (recipient, lead["id"], lead["id"], next_step),
            ).fetchone()
            if dup_row:
                conn.execute("UPDATE au_leads SET status = 'duplicate_email' WHERE id = ? AND status = 'new'", (lead["id"],))
                skipped += 1
                continue
        seen_emails_this_run.add(recipient)
        offer = resolve_business_offer(lead)
        est_value_aud = float(offer["price_aud"])
        subject, body_html, body_text = await personalize_with_llm_if_enabled(lead, next_step)
        summary_after: dict[str, Any] | None = None
        with get_conn(db_path) as conn:
            ok, status_msg = await send_outreach_email(conn, recipient, subject, body_html, body_text)
            if ok:
                sent += 1
                consecutive_errors = 0
                increment_daily_b2b_count(conn)
                conn.execute(
                    """
                    INSERT INTO au_outreach_log (lead_id, step, recipient_email, subject, body, status, sent_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (lead["id"], next_step, recipient, subject, body_text, status_msg, int(time.time())),
                )
                new_status = "sequence_complete" if next_step >= 3 else "contacted"
                conn.execute("UPDATE au_leads SET status = ? WHERE id = ?", (new_status, lead["id"]))
                record_accounting_event(
                    conn,
                    event_type="email_sent",
                    lead_id=lead["id"],
                    business_name=lead["name"],
                    city=lead.get("city") or "AU",
                    recipient_email=recipient,
                    step=next_step,
                    transport=status_msg,
                    estimated_cost_aud=0.002 if status_msg == "sent_resend" else 0.0,
                    pipeline_value_aud=est_value_aud if next_step == 1 else 0.0,
                    status="ok",
                    notes=f"A${offer['price_aud']} | {subject[:160]}",
                )
                summary_after = get_accounting_summary(conn)
            else:
                skipped += 1
                logger.warning("Email failed for %s (%s): %s", lead["name"], recipient, status_msg)
                record_accounting_event(
                    conn,
                    event_type="email_failed",
                    lead_id=lead["id"],
                    business_name=lead["name"],
                    city=lead.get("city") or "AU",
                    recipient_email=recipient,
                    step=next_step,
                    transport="error",
                    status="failed",
                    notes=str(status_msg)[:200],
                )
                if str(status_msg).startswith(("smtp_error:", "http_error:")):
                    consecutive_errors += 1
                    if consecutive_errors >= 3 and sent == 0:
                        transport_blocked = True
                        break

        if ok:
            dispatched_list.append(
                {
                    "business": lead["name"],
                    "city": lead.get("city") or "AU",
                    "email": recipient,
                    "audit_score": lead.get("audit_score"),
                    "price_aud": offer["price_aud"],
                    "step": next_step,
                    "transport": status_msg,
                    "subject": subject,
                }
            )
            print(
                f"[SENT {sent}/{remaining}] {lead['name']} ({lead.get('city')}) -> {recipient} | "
                f"A${offer['price_aud']:,} | {status_msg} | {subject}",
                flush=True,
            )

        if ok and summary_after and (os.environ.get("TELEGRAM_PER_EMAIL") or "true").strip().lower() == "true":
            load_txt = f"{int(lead.get('load_ms') or 0) / 1000:.1f}s" if lead.get("audit_grade") != "no_website" else "NO_SITE"
            tg_line = (
                f"EMAIL SENT (Step {next_step}/3 · {status_msg})\n"
                f"Business: {lead['name']} ({lead.get('city')})\n"
                f"Offer: A${offer['price_aud']:,} Build-First ($0 upfront)\n"
                f"To: {recipient}\n"
                f"Audit: score {lead.get('audit_score')}/100 ({load_txt} · {lead.get('reviews_count', 0)} rev)\n"
                f"Ledger: Today={summary_after['emails_sent_today']} | Total={summary_after['emails_sent_total']} | "
                f"Replies={summary_after['replies_total']} | Pipeline=A${summary_after['pipeline_value_aud']:,.0f}"
            )
            await send_telegram_alert(tg_line)

        if ok and delay_seconds > 0 and sent < remaining:
            await asyncio.sleep(delay_seconds)

    return {
        "sent": sent,
        "skipped": skipped,
        "remaining_quota": max(0, remaining - sent),
        "transport_blocked": transport_blocked,
        "dispatched": dispatched_list,
    }


async def _cli_main() -> None:
    load_env_file()
    parser = argparse.ArgumentParser(description="Digital World AU — Live Individualized B2B Outreach Runner")
    parser.add_argument("--limit", type=int, default=20, help="Max emails to send in this batch")
    parser.add_argument("--delay", type=float, default=2.5, help="Seconds between emails for clean SMTP deliverability")
    args = parser.parse_args()

    res = await run_daily_au_outreach(batch_limit=args.limit, delay_seconds=args.delay)
    with get_conn() as conn:
        acct = get_accounting_summary(conn)

    print(
        f"\nBATCH COMPLETE: sent={res['sent']} | skipped={res['skipped']} | "
        f"transport_blocked={res['transport_blocked']} | total_sent_all_time={acct['emails_sent_total']} | "
        f"pipeline_aud=A${acct['pipeline_value_aud']:,.0f}",
        flush=True,
    )
    if res["sent"] > 0:
        await send_telegram_alert(
            f"DIGITAL WORLD AU — LIVE BATCH COMPLETE!\n"
            f"Dispatched Now: {res['sent']} emails (Skipped/Blocked: {res['skipped']})\n"
            f"All-Time Sent: {acct['emails_sent_total']} | Warm Replies: {acct['replies_total']}\n"
            f"Pipeline Value: A${acct['pipeline_value_aud']:,.0f} | API Cost: A${acct['total_cost_aud']:.3f}\n"
            f"Deduplication Lock: ACTIVE (all {res['sent']} addresses locked in au_outreach_log)."
        )


if __name__ == "__main__":
    asyncio.run(_cli_main())
