"""Australia Google Maps Business Lead Engine (Google Places API New + SerpApi fallback) with live site audit."""

from __future__ import annotations

import argparse
import asyncio
from datetime import date
import json
import logging
import os
import time
from typing import Any

import httpx

from db import get_accounting_summary, get_conn, init_db, load_env_file, record_accounting_event
from website_auditor import audit_business_website

logger = logging.getLogger("digitalworld.places")

PLACES_FIELD_MASK = (
    "places.id,"
    "places.displayName,"
    "places.formattedAddress,"
    "places.websiteUri,"
    "places.nationalPhoneNumber,"
    "places.rating,"
    "places.userRatingCount"
)

# 20 high-value Australian queries across 6 major cities (~400 businesses/day within MAX_DAILY_PLACES_CALLS=20, ~A$0.50/day)
AUSTRALIA_VERTICAL_QUERIES: list[tuple[str, str, str, str, int]] = [
    # (category, city, ll_coords, text_query, base_score)
    ("electrician", "Melbourne", "@-37.8136,144.9631,12z", "Electrician Melbourne VIC", 92),
    ("mechanic", "Melbourne", "@-37.8136,144.9631,12z", "Mechanic auto repair Melbourne VIC", 88),
    ("accountant", "Melbourne", "@-37.8136,144.9631,12z", "Accounting firm Melbourne VIC", 90),
    ("plumber", "Sydney", "@-33.8688,151.2093,12z", "Plumber Sydney NSW", 92),
    ("electrician", "Sydney", "@-33.8688,151.2093,12z", "Electrician Sydney NSW", 90),
    ("physio", "Sydney", "@-33.8688,151.2093,12z", "Physiotherapy clinic Sydney NSW", 90),
    ("mechanic", "Sydney", "@-33.8688,151.2093,12z", "Mechanic auto repair Sydney NSW", 88),
    ("plumber", "Brisbane", "@-27.4698,153.0251,12z", "Plumber Brisbane QLD", 90),
    ("electrician", "Brisbane", "@-27.4698,153.0251,12z", "Electrician Brisbane QLD", 88),
    ("dental", "Brisbane", "@-27.4698,153.0251,12z", "Dental clinic Brisbane QLD", 94),
    ("builder", "Brisbane", "@-27.4698,153.0251,12z", "Home builder Brisbane QLD", 90),
    ("plumber", "Perth", "@-31.9505,115.8605,12z", "Plumber Perth WA", 88),
    ("accountant", "Perth", "@-31.9505,115.8605,12z", "Accounting firm Perth WA", 88),
    ("mechanic", "Perth", "@-31.9505,115.8605,12z", "Mechanic Perth WA", 86),
    ("dental", "Adelaide", "@-34.9285,138.6007,12z", "Dental clinic Adelaide SA", 90),
    ("plumber", "Adelaide", "@-34.9285,138.6007,12z", "Plumber Adelaide SA", 86),
    ("beauty", "Gold Coast", "@-28.0167,153.4000,12z", "Beauty salon skin clinic Gold Coast QLD", 85),
    ("plumber", "Melbourne", "@-37.8136,144.9631,12z", "Plumber Melbourne VIC", 90),
    ("builder", "Sydney", "@-33.8688,151.2093,12z", "Builder Sydney NSW", 92),
    ("dental", "Melbourne", "@-37.8136,144.9631,12z", "Dental clinic Melbourne VIC", 94),
]


def extract_suburb_from_address(address: str, default_city: str = "Melbourne VIC") -> str:
    """Extract suburb label from an Australian formatted address string."""
    parts = [p.strip() for p in (address or "").split(",") if p.strip()]
    if len(parts) >= 2:
        return parts[-2]
    return default_city


def check_and_increment_places_quota(conn: Any, max_daily: int) -> bool:
    """Enforce daily Google Maps / Places API cap to stay cleanly within quota."""
    today_key = date.today().isoformat()
    row = conn.execute(
        "SELECT count FROM api_usage_counters WHERE usage_date = ? AND metric = 'google_places'",
        (today_key,),
    ).fetchone()
    current = int(row["count"]) if row else 0
    if current >= max_daily:
        return False
    conn.execute(
        """
        INSERT INTO api_usage_counters (usage_date, metric, count) VALUES (?, 'google_places', 1)
        ON CONFLICT(usage_date, metric) DO UPDATE SET count = count + 1
        """,
        (today_key,),
    )
    return True


async def _fetch_places_google(client: httpx.AsyncClient, api_key: str, text_query: str) -> list[dict[str, Any]]:
    """Fetch normalized business records from Google Places API (New)."""
    resp = await client.post(
        "https://places.googleapis.com/v1/places:searchText",
        headers={
            "X-Goog-Api-Key": api_key,
            "X-Goog-FieldMask": PLACES_FIELD_MASK,
            "Content-Type": "application/json",
        },
        json={"textQuery": text_query, "regionCode": "AU", "maxResultCount": 20},
    )
    resp.raise_for_status()
    rows: list[dict[str, Any]] = []
    for place in resp.json().get("places") or []:
        rows.append(
            {
                "id": str(place.get("id") or "").strip(),
                "name": str((place.get("displayName") or {}).get("text") or "").strip(),
                "address": str(place.get("formattedAddress") or "").strip(),
                "website": str(place.get("websiteUri") or "").strip(),
                "phone": str(place.get("nationalPhoneNumber") or "").strip(),
                "rating": float(place.get("rating") or 0.0),
                "reviews": int(place.get("userRatingCount") or 0),
            }
        )
    return rows


async def _fetch_places_serpapi(
    client: httpx.AsyncClient, serp_key: str, text_query: str, ll_coords: str
) -> list[dict[str, Any]]:
    """Fetch normalized Australian business records from SerpApi Google Maps engine."""
    resp = await client.get(
        "https://serpapi.com/search.json",
        params={
            "engine": "google_maps",
            "q": text_query,
            "ll": ll_coords,
            "hl": "en",
            "gl": "au",
            "api_key": serp_key,
        },
    )
    resp.raise_for_status()
    rows: list[dict[str, Any]] = []
    for item in resp.json().get("local_results") or []:
        rows.append(
            {
                "id": str(item.get("place_id") or item.get("data_id") or "").strip(),
                "name": str(item.get("title") or "").strip(),
                "address": str(item.get("address") or "").strip(),
                "website": str(item.get("website") or "").strip(),
                "phone": str(item.get("phone") or "").strip(),
                "rating": float(item.get("rating") or 0.0),
                "reviews": int(item.get("reviews") or 0),
            }
        )
    return rows


async def crawl_australia_businesses(
    queries: list[tuple[str, str, str, str, int]] | None = None,
    db_path: str | None = None,
) -> dict[str, int]:
    """Query Google Maps (Places API New or SerpApi), audit every website, and store scored AU leads."""
    init_db(db_path)
    api_key = (os.environ.get("GOOGLE_PLACES_API_KEY") or "").strip()
    serp_key = (os.environ.get("SERPAPI_API_KEY") or "").strip()
    if not api_key and not serp_key:
        raise RuntimeError("GOOGLE_PLACES_API_KEY or SERPAPI_API_KEY is required to crawl Google Maps.")

    max_daily = int(os.environ.get("MAX_DAILY_PLACES_CALLS") or "20")
    inserted = 0
    weak_or_none = 0
    emails_found = 0
    api_calls_used = 0
    pipeline_added_aud = 0.0
    now = int(time.time())

    async with httpx.AsyncClient(timeout=20.0) as client:
        for category, city, ll_coords, text_query, base_score in (queries or AUSTRALIA_VERTICAL_QUERIES):
            with get_conn(db_path) as conn:
                if not check_and_increment_places_quota(conn, max_daily):
                    logger.warning("Daily Google Maps quota cap reached (%s). Stopping cleanly.", max_daily)
                    break

            places: list[dict[str, Any]] = []
            used_provider = "serpapi"
            if api_key:
                try:
                    places = await _fetch_places_google(client, api_key, text_query)
                    used_provider = "google_places"
                except httpx.HTTPStatusError as exc:
                    if serp_key and exc.response.status_code in (401, 403, 429):
                        logger.warning("Google Places returned %s; falling back to SerpApi.", exc.response.status_code)
                        places = await _fetch_places_serpapi(client, serp_key, text_query, ll_coords)
                    else:
                        raise
            else:
                places = await _fetch_places_serpapi(client, serp_key, text_query, ll_coords)
            api_calls_used += 1

            sem = asyncio.Semaphore(12)

            async def _audit_one(site_url: str) -> dict[str, Any]:
                async with sem:
                    try:
                        return await asyncio.wait_for(audit_business_website(site_url), timeout=22.0)
                    except (asyncio.TimeoutError, Exception):
                        return {
                            "audit_grade": "audit_timeout",
                            "audit_score": 55,
                            "ttfb_ms": 8000,
                            "load_ms": 8000,
                            "page_kb": 0,
                            "has_ssl": 1 if site_url.startswith("https://") else 0,
                            "has_viewport": 1,
                            "tech_stack": "Timeout/Unreachable",
                            "audit_issues": ["Audit timed out (>22s)"],
                            "email": "",
                        }

            audits = await asyncio.gather(*(_audit_one(p["website"]) for p in places))
            print(f"[crawl {api_calls_used}] {text_query}: {len(places)} places audited", flush=True)

            with get_conn(db_path) as conn:
                for place, aud in zip(places, audits):
                    place_id = place["id"]
                    name = place["name"]
                    if not place_id or not name:
                        continue
                    email = aud.get("email") or ""
                    if email:
                        emails_found += 1

                    grade = aud["audit_grade"]
                    if grade in ("no_website", "critical", "slow_outdated"):
                        weak_or_none += 1

                    # Prioritize weak/outdated sites with an email, and no-website businesses
                    grade_bonus = 20 if grade == "critical" else (15 if grade == "no_website" else (10 if grade == "slow_outdated" else -35))
                    lead_score = max(1, min(100, base_score + grade_bonus + (12 if email else 0)))
                    suburb = extract_suburb_from_address(place["address"], default_city=city)

                    cur = conn.execute(
                        """
                        INSERT OR IGNORE INTO au_leads (
                            place_id, name, category, city, suburb, address, phone, website, email,
                            rating, reviews_count, audit_grade, audit_score, ttfb_ms, load_ms, page_kb,
                            has_ssl, has_viewport, tech_stack, audit_issues_json, lead_score, status, created_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
                        """,
                        (
                            place_id,
                            name,
                            category,
                            city,
                            suburb,
                            place["address"],
                            place["phone"],
                            place["website"],
                            email,
                            place["rating"],
                            place["reviews"],
                            grade,
                            aud["audit_score"],
                            aud["ttfb_ms"],
                            aud["load_ms"],
                            aud["page_kb"],
                            aud["has_ssl"],
                            aud["has_viewport"],
                            aud["tech_stack"],
                            json.dumps(aud["audit_issues"], ensure_ascii=False),
                            lead_score,
                            now,
                        ),
                    )
                    if cur.rowcount > 0:
                        inserted += 1
                        if grade == "no_website":
                            pipeline_added_aud += 2500.0
                        elif grade in ("critical", "slow_outdated"):
                            pipeline_added_aud += 750.0

    if api_calls_used > 0 or inserted > 0:
        with get_conn(db_path) as conn:
            record_accounting_event(
                conn,
                event_type="crawl_batch",
                city="Australia",
                transport="maps_crawler",
                api_calls_used=api_calls_used,
                estimated_cost_aud=round(api_calls_used * 0.025, 4),
                pipeline_value_aud=pipeline_added_aud,
                status="ok",
                notes=f"+{inserted} leads ({weak_or_none} weak/no-site, {emails_found} emails)",
            )

    return {
        "inserted": inserted,
        "weak_or_no_website": weak_or_none,
        "emails_found": emails_found,
        "api_calls_used": api_calls_used,
        "pipeline_added_aud": pipeline_added_aud,
    }


async def reaudit_existing_leads(db_path: str | None = None) -> dict[str, int]:
    """Re-audit existing stored leads at zero Maps API cost to refresh scores & /contact email extraction."""
    init_db(db_path)
    with get_conn(db_path) as conn:
        rows = conn.execute("SELECT id, website, email FROM au_leads WHERE website != ''").fetchall()
        leads = [dict(r) for r in rows]

    if not leads:
        return {"reaudited": 0, "emails_added": 0, "under_50_with_email": 0}

    sem = asyncio.Semaphore(12)

    async def _run_one(url: str) -> dict[str, Any]:
        async with sem:
            try:
                return await asyncio.wait_for(audit_business_website(url), timeout=22.0)
            except (asyncio.TimeoutError, Exception):
                return {
                    "audit_grade": "audit_timeout",
                    "audit_score": 55,
                    "ttfb_ms": 8000,
                    "load_ms": 8000,
                    "page_kb": 0,
                    "has_ssl": 1 if url.startswith("https://") else 0,
                    "has_viewport": 1,
                    "tech_stack": "Timeout/Unreachable",
                    "audit_issues": ["Audit timed out (>22s)"],
                    "email": "",
                }

    audits = await asyncio.gather(*(_run_one(l["website"]) for l in leads))
    emails_added = 0
    under_50_email = 0

    with get_conn(db_path) as conn:
        for lead, aud in zip(leads, audits):
            new_email = aud.get("email") or lead["email"] or ""
            if new_email and not lead["email"]:
                emails_added += 1
            if new_email and (aud["audit_grade"] == "no_website" or aud["audit_score"] < 50):
                under_50_email += 1
            conn.execute(
                """
                UPDATE au_leads
                SET email = ?, audit_grade = ?, audit_score = ?, ttfb_ms = ?, load_ms = ?,
                    page_kb = ?, has_ssl = ?, has_viewport = ?, tech_stack = ?, audit_issues_json = ?
                WHERE id = ?
                """,
                (
                    new_email,
                    aud["audit_grade"],
                    aud["audit_score"],
                    aud["ttfb_ms"],
                    aud["load_ms"],
                    aud["page_kb"],
                    aud["has_ssl"],
                    aud["has_viewport"],
                    aud["tech_stack"],
                    json.dumps(aud["audit_issues"], ensure_ascii=False),
                    lead["id"],
                ),
            )
    return {"reaudited": len(leads), "emails_added": emails_added, "under_50_with_email": under_50_email}


def get_top_qualified_targets(
    db_path: str | None = None,
    max_audit_score: int = 50,
    limit: int = 25,
) -> list[dict[str, Any]]:
    """Fetch top AU leads with audit_score < 50 + real email, sorted by lowest audit_score & highest Google reviews."""
    with get_conn(db_path) as conn:
        rows = conn.execute(
            """
            SELECT l.*
            FROM au_leads l
            LEFT JOIN unsubscribes u ON LOWER(TRIM(l.email)) = u.email
            WHERE l.email != ''
              AND (l.audit_grade = 'no_website' OR l.audit_score < ?)
              AND u.email IS NULL
            ORDER BY l.audit_score ASC, l.reviews_count DESC, l.lead_score DESC
            LIMIT ?
            """,
            (max_audit_score, limit),
        ).fetchall()
        return [dict(r) for r in rows]


def get_no_website_high_impact_leads(db_path: str | None = None, limit: int = 25) -> list[dict[str, Any]]:
    """Fetch AU businesses with NO website (or social-profile only), ranked by Google reviews & rating."""
    with get_conn(db_path) as conn:
        rows = conn.execute(
            """
            SELECT *
            FROM au_leads
            WHERE audit_grade = 'no_website'
            ORDER BY reviews_count DESC, rating DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
        return [dict(r) for r in rows]


async def _cli_main() -> None:
    load_env_file()
    parser = argparse.ArgumentParser(description="Digital World AU — Google Maps Audit & Top-20 Lead Collector")
    parser.add_argument("--reaudit", action="store_true", help="Re-audit existing DB websites (zero API cost)")
    parser.add_argument("--crawl", action="store_true", help="Run Google Maps queries within MAX_DAILY_PLACES_CALLS")
    parser.add_argument("--top", type=int, default=25, help="Show top N qualified targets (audit_score < 50 + email)")
    parser.add_argument("--preview", type=int, default=0, help="Print K sample generated ROI outreach emails")
    parser.add_argument("--send-telegram", action="store_true", help="Send Top-20 & accounting report to @Digitalworldaubot")
    parser.add_argument("--json-out", type=str, default="", help="Optional path to export top targets JSON")
    args = parser.parse_args()

    from notifications import send_telegram_alert
    from outreach_agent import build_au_audit_pitch, build_no_website_sms_pitch, resolve_business_offer

    if args.reaudit:
        re_res = await reaudit_existing_leads()
        print("REAUDIT:", json.dumps(re_res, ensure_ascii=False))

    if args.crawl:
        cr_res = await crawl_australia_businesses()
        print("CRAWL:", json.dumps(cr_res, ensure_ascii=False))

    max_score = int(os.environ.get("MAX_AUDIT_SCORE") or "50")
    targets = get_top_qualified_targets(max_audit_score=max_score, limit=args.top)
    with get_conn() as conn:
        acct = get_accounting_summary(conn)
        total_qualified = int(
            conn.execute(
                "SELECT COUNT(*) AS c FROM au_leads WHERE email != '' AND (audit_grade='no_website' OR audit_score < ?)",
                (max_score,),
            ).fetchone()["c"]
        )

    print(f"\nSUMMARY: total_leads={acct['total_leads']} | total_qualified_under_{max_score}_with_email={total_qualified} | api_calls_today={acct['api_calls_today']} | cost_aud=A${acct['total_cost_aud']:.3f}")
    exported = []
    for idx, t in enumerate(targets, 1):
        offer = resolve_business_offer(t)
        issues = json.loads(t.get("audit_issues_json") or "[]")
        item = {
            "rank": idx,
            "name": t["name"],
            "city": t["city"],
            "suburb": t["suburb"],
            "category": t["category"],
            "niche": offer["niche_label"],
            "price_aud": offer["price_aud"],
            "audit_score": t["audit_score"],
            "load_ms": t["load_ms"],
            "reviews_count": t["reviews_count"],
            "rating": t["rating"],
            "website": t["website"],
            "email": t["email"],
            "phone": t["phone"],
            "tech_stack": t["tech_stack"],
            "issues": issues,
        }
        exported.append(item)
        print(
            f"{idx:2d}. [{t['audit_score']:2d}/100 | {t['load_ms']/1000:.1f}s | {t['reviews_count']} rev] "
            f"{t['name']} ({t['city']}) | {t['email']} | A${offer['price_aud']:,} ({offer['niche_label']})"
        )

    no_site_leads = get_no_website_high_impact_leads(limit=20)
    if no_site_leads:
        print(f"\n=== NO-WEBSITE HIGH-IMPACT AU BUSINESSES ({len(no_site_leads)} found — Phone/SMS/WhatsApp Ready) ===")
        for idx, ns in enumerate(no_site_leads, 1):
            offer = resolve_business_offer(ns)
            print(
                f"NW-{idx:2d}. [{ns['rating']:.1f}* | {ns['reviews_count']} rev] {ns['name']} ({ns['city']}) "
                f"| Phone: {ns['phone'] or 'N/A'} | Tech: {ns['tech_stack']} | Offer: A${offer['price_aud']:,}"
            )
            print(f"       SMS/WhatsApp Pitch: {build_no_website_sms_pitch(ns)}")

    if args.json_out:
        with open(args.json_out, "w", encoding="utf-8") as fh:
            json.dump(
                {
                    "summary": acct,
                    "total_qualified": total_qualified,
                    "targets": exported,
                    "no_website_leads": [
                        {
                            "name": ns["name"],
                            "city": ns["city"],
                            "suburb": ns["suburb"],
                            "phone": ns["phone"],
                            "rating": ns["rating"],
                            "reviews_count": ns["reviews_count"],
                            "tech_stack": ns["tech_stack"],
                            "price_aud": resolve_business_offer(ns)["price_aud"],
                            "sms_pitch": build_no_website_sms_pitch(ns),
                        }
                        for ns in no_site_leads
                    ],
                },
                fh,
                indent=2,
                ensure_ascii=False,
            )

    if args.preview > 0 and targets:
        # Pick diverse verticals for preview
        seen_niches: set[str] = set()
        previews: list[dict[str, Any]] = []
        for t in targets:
            n = resolve_business_offer(t)["niche_label"]
            if n not in seen_niches:
                seen_niches.add(n)
                previews.append(t)
            if len(previews) >= args.preview:
                break
        print("\n=== SAMPLE EMAIL PREVIEWS (DRY-RUN — 0 SENT) ===")
        for i, t in enumerate(previews, 1):
            subj, _, body = build_au_audit_pitch(t, step=1)
            print(f"\n--- PREVIEW #{i}: {t['name']} <{t['email']}> ---")
            print(f"Subject: {subj}\n")
            print(body)

    if args.send_telegram:
        top20 = targets[:20]
        pipeline_top20 = sum(resolve_business_offer(t)["price_aud"] for t in top20)
        lines = [
            f"DIGITAL WORLD AU — TOP {len(top20)} QUALIFIED TARGETS (<{max_score} SCORE)",
            f"Scanned AU Businesses: {acct['total_leads']} | Qualified (<{max_score} + Email): {total_qualified}",
            f"API Calls Today: {acct['api_calls_today']}/20 | API Cost: A${acct['total_cost_aud']:.2f}",
            f"Top-{len(top20)} Offer Pipeline: A${pipeline_top20:,} | Sent: {acct['emails_sent_total']} (DRY-RUN)",
            "",
        ]
        for idx, t in enumerate(top20[:15], 1):
            offer = resolve_business_offer(t)
            lines.append(
                f"{idx}. {t['name']} ({t['city']}) — {t['audit_score']}/100 ({t['load_ms']/1000:.1f}s, {t['reviews_count']} rev) | A${offer['price_aud']:,} | {t['email']}"
            )
        if len(top20) > 15:
            lines.append(f"... +{len(top20) - 15} more ready in DB (awaiting approval before live send).")
        if no_site_leads:
            lines.append("")
            lines.append(f"NO-WEBSITE HIGH-IMPACT PROSPECTS ({len(no_site_leads)} phone/SMS ready):")
            for ns in no_site_leads[:5]:
                lines.append(
                    f"- {ns['name']} ({ns['city']}) | {ns['rating']:.1f}* ({ns['reviews_count']} rev) | {ns['phone'] or 'N/A'} | A${resolve_business_offer(ns)['price_aud']:,}"
                )
        await send_telegram_alert("\n".join(lines))
        print("\nTELEGRAM: Report dispatched to @Digitalworldaubot.")


if __name__ == "__main__":
    asyncio.run(_cli_main())
