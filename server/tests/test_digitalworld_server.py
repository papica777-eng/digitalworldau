"""Automated unit tests for Digital World AU Google Maps Audit & Outreach Server."""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

SERVER_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SERVER_DIR))

from app import app  # noqa: E402
from db import get_accounting_summary, get_conn, init_db  # noqa: E402
from notifications import (  # noqa: E402
    sign_unsubscribe_token,
    verify_recipient_mx_deliverable,
    verify_unsubscribe_token,
)
from proposal_generator import generate_client_proposal  # noqa: E402
from outreach_agent import (  # noqa: E402
    build_au_audit_pitch,
    build_no_website_sms_pitch,
    resolve_business_offer,
    run_daily_au_outreach,
)
from website_auditor import audit_business_website, evaluate_html_telemetry, is_safe_public_url  # noqa: E402


def test_ssrf_guard_blocks_private_ips():
    assert is_safe_public_url("https://digitalworldau.com") is True
    assert is_safe_public_url("http://127.0.0.1:8000") is False
    assert is_safe_public_url("http://169.254.169.254/latest/meta-data") is False
    assert is_safe_public_url("http://192.168.1.10/admin") is False
    assert is_safe_public_url("http://localhost/test") is False


def test_evaluate_html_telemetry_flags_slow_outdated_site():
    res = evaluate_html_telemetry(
        final_url="http://old-plumber-melbourne.com.au/",
        status_code=200,
        ttfb_ms=1900,
        load_ms=3400,
        body_bytes=2_100_000,
        html_text="<html><head></head><body><p>Copyright 2019</p><script src='wixstatic.com/a.js'></script></body></html>",
    )
    assert res["audit_grade"] == "critical"
    assert res["has_ssl"] == 0
    assert res["has_viewport"] == 0
    assert res["audit_score"] < 55
    assert len(res["audit_issues"]) >= 4


def test_evaluate_html_telemetry_passes_fast_modern_site():
    res = evaluate_html_telemetry(
        final_url="https://fast-site.com.au/",
        status_code=200,
        ttfb_ms=110,
        load_ms=260,
        body_bytes=45_000,
        html_text=(
            "<html><head><title>Fast AU Business</title>"
            "<meta name='viewport' content='width=device-width,initial-scale=1'>"
            "<meta name='description' content='Melbourne services'>"
            "</head><body><p>Copyright 2026</p></body></html>"
        ),
    )
    assert res["audit_grade"] == "healthy"
    assert res["audit_score"] >= 90
    assert res["has_ssl"] == 1
    assert res["has_viewport"] == 1


@pytest.mark.asyncio
async def test_audit_no_website_and_social_only():
    r1 = await audit_business_website("")
    assert r1["audit_grade"] == "no_website"

    r2 = await audit_business_website("https://www.facebook.com/melbourneplumbing/")
    assert r2["audit_grade"] == "no_website"
    assert "Social Profile Only" in r2["tech_stack"]


def test_build_au_audit_pitch_tailored():
    assert resolve_business_offer({"name": "Bayside Plumbing", "category": "plumber"})["price_aud"] == 790
    assert resolve_business_offer({"name": "Sparky Electrical", "category": "electrician"})["price_aud"] == 790
    assert resolve_business_offer({"name": "Sydney Homes", "category": "builder"})["price_aud"] == 1190
    assert resolve_business_offer({"name": "Apex Dental", "category": "dental"})["price_aud"] == 1290
    assert resolve_business_offer({"name": "Harbour Physio", "category": "physio"})["price_aud"] == 1290
    assert resolve_business_offer({"name": "Perth Accounting", "category": "accountant"})["price_aud"] == 1490

    no_site_lead = {
        "name": "Bayside Plumbing",
        "category": "plumber",
        "city": "Melbourne",
        "suburb": "Brighton",
        "audit_grade": "no_website",
        "audit_score": 0,
        "audit_issues_json": json.dumps(["No website listed on Google Maps"]),
    }
    subj1, _, txt1 = build_au_audit_pitch(no_site_lead, step=1)
    assert "$0 upfront" in subj1
    assert "A$790" in txt1
    assert "Realistic ROI:" in txt1
    assert "Reply 'YES'" in txt1

    slow_lead = {
        "name": "Apex Dental",
        "category": "dental",
        "city": "Sydney",
        "suburb": "Parramatta",
        "website": "http://apexdental.com.au",
        "audit_grade": "critical",
        "audit_score": 32,
        "has_ssl": 0,
        "has_viewport": 0,
        "ttfb_ms": 2600,
        "load_ms": 5100,
        "audit_issues_json": json.dumps(
            ["No HTTPS SSL certificate", "Missing mobile viewport tag", "Outdated site footer (last updated 2018)"]
        ),
    }
    subj2, _, txt2 = build_au_audit_pitch(slow_lead, step=1)
    assert "5.1s" in subj2
    assert "5.1 seconds to load on mobile" in txt2
    assert "Not Secure" in txt2
    assert "How we fix these exact issues for Apex Dental:" in txt2
    assert "Realistic ROI:" in txt2
    assert "A$1,290" in txt2
    assert "Zero upfront risk" in txt2
    assert "TTFB" not in txt2
    assert "JSON-LD" not in txt2

    # Verify two sites with different flaws produce genuinely distinct individualized fixes
    wix_lead = {
        "name": "Brighton Plumbing",
        "category": "plumber",
        "city": "Melbourne",
        "suburb": "Brighton",
        "phone": "(03) 9555 1234",
        "rating": 4.9,
        "reviews_count": 140,
        "website": "https://brightonplumbing.com.au",
        "audit_grade": "critical",
        "audit_score": 34,
        "has_ssl": 1,
        "has_viewport": 1,
        "tech_stack": "Wix",
        "load_ms": 4800,
        "audit_issues_json": json.dumps(
            [
                "Very slow page load (4.8s initial load)",
                "Legacy template builder (Wix)",
                "No mobile tap-to-call button (tel: link) found on homepage",
            ]
        ),
    }
    _, _, txt3 = build_au_audit_pitch(wix_lead, step=1)
    assert "4.9-star reputation (140 Google reviews)" in txt3
    assert "(03) 9555 1234" in txt3
    assert "Wix" in txt3
    assert "Not Secure" not in txt3

    sms = build_no_website_sms_pitch({**no_site_lead, "rating": 5.0, "reviews_count": 48})
    assert "5.0★ Google rating (48 reviews)" in sms
    assert "A$790" in sms


@pytest.mark.asyncio
async def test_outreach_skips_healthy_and_unsubscribed_in_dry_run(tmp_path, monkeypatch):
    db_file = str(tmp_path / "test_dw.db")
    init_db(db_file)
    monkeypatch.setenv("OUTREACH_DRY_RUN", "true")
    monkeypatch.setenv("LLM_API_KEY", "")
    monkeypatch.setenv("TELEGRAM_PER_EMAIL", "true")

    tg_messages = []

    async def fake_tg(msg: str) -> bool:
        tg_messages.append(msg)
        return True

    monkeypatch.setattr("outreach_agent.send_telegram_alert", fake_tg)

    now = int(time.time())
    with get_conn(db_file) as conn:
        # 1. Critical lead (<50) with email -> SHOULD SEND
        conn.execute(
            """
            INSERT INTO au_leads (place_id, name, category, city, suburb, website, email, audit_grade, audit_score, load_ms, lead_score, status, created_at)
            VALUES ('p1', 'Slow Co', 'tradies', 'Melbourne', 'Richmond', 'http://slow.com.au', 'owner@slow.com.au', 'critical', 25, 3500, 99, 'new', ?)
            """,
            (now,),
        )
        # 2. Slow lead (>=50) -> SHOULD NOT SEND under strict <50 rule
        conn.execute(
            """
            INSERT INTO au_leads (place_id, name, category, city, suburb, website, email, audit_grade, audit_score, load_ms, lead_score, status, created_at)
            VALUES ('p2', 'Fast Co', 'tradies', 'Melbourne', 'CBD', 'https://fast.com.au', 'hi@fast.com.au', 'slow_outdated', 58, 3200, 70, 'new', ?)
            """,
            (now,),
        )
        # 3. Unsubscribed lead -> SHOULD NOT SEND
        conn.execute(
            """
            INSERT INTO au_leads (place_id, name, category, city, suburb, website, email, audit_grade, audit_score, load_ms, lead_score, status, created_at)
            VALUES ('p3', 'Opted Out Co', 'clinics', 'Sydney', 'Bondi', '', 'no@optout.com.au', 'no_website', 0, 0, 95, 'new', ?)
            """,
            (now,),
        )
        conn.execute("INSERT INTO unsubscribes (email, reason, created_at) VALUES ('no@optout.com.au', 'test', ?)", (now,))

    res = await run_daily_au_outreach(db_path=db_file)
    assert res["sent"] == 1
    assert len(tg_messages) == 1
    assert "Slow Co" in tg_messages[0]
    assert "A$790" in tg_messages[0]
    with get_conn(db_file) as conn:
        logs = conn.execute("SELECT recipient_email, status FROM au_outreach_log").fetchall()
        assert len(logs) == 1
        assert logs[0]["recipient_email"] == "owner@slow.com.au"
        assert logs[0]["status"] == "dry_run"
        acct = get_accounting_summary(conn)
        assert acct["emails_sent_total"] == 1
        assert acct["pipeline_value_aud"] == 790.0


@pytest.mark.asyncio
async def test_deduplication_blocks_duplicate_email_across_branches_and_repeat_runs(tmp_path, monkeypatch):
    db_file = str(tmp_path / "dedup_dw.db")
    init_db(db_file)
    monkeypatch.setenv("OUTREACH_DRY_RUN", "true")
    monkeypatch.setenv("LLM_API_KEY", "")
    monkeypatch.setenv("TELEGRAM_PER_EMAIL", "false")

    now = int(time.time())
    with get_conn(db_file) as conn:
        # Two different Google Maps branches sharing the EXACT same inbox -> only 1 must ever be emailed!
        conn.execute(
            """
            INSERT INTO au_leads (place_id, name, category, city, suburb, website, email, reviews_count, audit_grade, audit_score, load_ms, lead_score, status, created_at)
            VALUES ('branch_1', 'Metro Plumb North', 'plumber', 'Melbourne', 'Preston', 'http://metroplumb.com.au', 'info@metroplumb.com.au', 120, 'critical', 30, 5200, 95, 'new', ?)
            """,
            (now,),
        )
        conn.execute(
            """
            INSERT INTO au_leads (place_id, name, category, city, suburb, website, email, reviews_count, audit_grade, audit_score, load_ms, lead_score, status, created_at)
            VALUES ('branch_2', 'Metro Plumb South', 'plumber', 'Melbourne', 'Frankston', 'http://metroplumb.com.au', 'INFO@metroplumb.com.au', 45, 'critical', 30, 5200, 90, 'new', ?)
            """,
            (now,),
        )

    res1 = await run_daily_au_outreach(db_path=db_file)
    assert res1["sent"] == 1
    assert res1["skipped"] == 1

    # Immediate second run must send ZERO emails (no repeat to branch_1, and branch_2 locked by email dedup!)
    res2 = await run_daily_au_outreach(db_path=db_file)
    assert res2["sent"] == 0


def test_fastapi_health_dashboard_and_unsubscribe(tmp_path, monkeypatch):
    db_file = str(tmp_path / "api_dw.db")
    monkeypatch.setenv("DIGITALWORLD_DB_PATH", db_file)
    monkeypatch.setenv("UNSUBSCRIBE_SECRET", "test-secret-123")
    init_db(db_file)

    client = TestClient(app)
    h = client.get("/health")
    assert h.status_code == 200
    assert h.json()["status"] == "ok"

    d = client.get("/dashboard")
    assert d.status_code == 200
    assert "Digital World AU" in d.text
    assert "Client Replies" in d.text
    assert "Already Sent Registry" in d.text

    # Insert a warm client reply and verify both /api/replies and /dashboard render it live
    with get_conn(db_file) as conn:
        conn.execute(
            """
            INSERT INTO au_replies (business_name, city, sender_email, subject, message_body, msg_uid, proposal_file, received_at)
            VALUES ('AutoTech WorldSquare', 'Sydney', 'owner@autotech.net.au', 'Re: Quick question', 'YES please build the preview!', 'uid-test-1', 'Proposal_autotech.html', ?)
            """,
            (int(time.time()),),
        )
    r_api = client.get("/api/replies")
    assert r_api.status_code == 200
    assert r_api.json()["total"] == 1
    assert "YES please build the preview!" in r_api.json()["replies"][0]["message_body"]

    d2 = client.get("/dashboard")
    assert "YES please build the preview!" in d2.text
    assert "owner@autotech.net.au" in d2.text
    assert "/proposals/Proposal_autotech.html" in d2.text

    a = client.get("/api/accounting")
    assert a.status_code == 200
    assert "summary" in a.json()
    assert "ledger" in a.json()

    tok = sign_unsubscribe_token("lead@example.com.au", secret="test-secret-123")
    assert verify_unsubscribe_token("lead@example.com.au", tok, secret="test-secret-123")
    u = client.get(f"/unsubscribe?email=lead@example.com.au&token={tok}")
    assert u.status_code == 200
    assert "unsubscribed" in u.text.lower()


def test_strict_email_gatekeeper_and_proposal_generator(tmp_path):
    ok1, reason1 = verify_recipient_mx_deliverable("my@emailaddress.com.au")
    assert ok1 is False
    assert "blocked_domain" in reason1

    ok2, reason2 = verify_recipient_mx_deliverable("fake@mailinator.com")
    assert ok2 is False
    assert "blocked_domain" in reason2

    ok3, reason3 = verify_recipient_mx_deliverable("noreply@realbusiness.com.au")
    assert ok3 is False
    assert "blocked_local" in reason3

    lead = {
        "name": "AutoTech WorldSquare",
        "city": "Sydney",
        "website": "http://autotech.net.au",
        "audit_score": 0,
        "load_ms": 2100,
        "rating": 4.7,
        "reviews_count": 627,
        "audit_issues_json": json.dumps(["No HTTPS SSL certificate", "Missing mobile viewport tag"]),
    }
    prop = generate_client_proposal(lead, resolve_business_offer(lead), output_dir=str(tmp_path))
    assert Path(prop).is_file()
    content = Path(prop).read_text(encoding="utf-8")
    assert "AutoTech WorldSquare" in content
    assert "A$790" in content
