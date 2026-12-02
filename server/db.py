"""SQLite persistence layer for Digital World AU — Google Maps Lead Audit, Outreach & Accounting Ledger."""

from contextlib import contextmanager
from datetime import datetime
import os
import sqlite3
import time
from typing import Any, Iterator
from zoneinfo import ZoneInfo

MELBOURNE_TZ = ZoneInfo("Australia/Melbourne")


def load_env_file(env_path: str | None = None) -> None:
    """Load key=value pairs from local .env file without overriding existing OS env vars."""
    path = env_path or os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if not os.path.isfile(path):
        return
    with open(path, encoding="utf-8") as fh:
        for raw in fh:
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            if k and k not in os.environ:
                os.environ[k] = v.strip().strip('"').strip("'")


def resolve_db_path(explicit_path: str | None = None) -> str:
    """Resolve SQLite database path and ensure parent directory exists."""
    path = explicit_path or os.environ.get("DIGITALWORLD_DB_PATH") or os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "data", "digitalworld.db"
    )
    parent = os.path.dirname(os.path.abspath(path))
    if parent:
        os.makedirs(parent, exist_ok=True)
    return path


@contextmanager
def get_conn(db_path: str | None = None) -> Iterator[sqlite3.Connection]:
    """Yield a WAL-mode SQLite connection with Row factory and safe commit/close."""
    resolved = resolve_db_path(db_path)
    conn = sqlite3.connect(resolved, timeout=15.0)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA foreign_keys=ON;")
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db(db_path: str | None = None) -> str:
    """Initialize schema tables for AU leads, website audits, outreach logs, opt-outs, and accounting ledger."""
    resolved = resolve_db_path(db_path)
    with get_conn(resolved) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS au_leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                place_id TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                city TEXT NOT NULL DEFAULT 'Melbourne',
                suburb TEXT NOT NULL DEFAULT '',
                address TEXT NOT NULL DEFAULT '',
                phone TEXT NOT NULL DEFAULT '',
                website TEXT NOT NULL DEFAULT '',
                email TEXT NOT NULL DEFAULT '',
                rating REAL NOT NULL DEFAULT 0.0,
                reviews_count INTEGER NOT NULL DEFAULT 0,
                audit_grade TEXT NOT NULL DEFAULT 'pending',
                audit_score INTEGER NOT NULL DEFAULT 0,
                ttfb_ms INTEGER NOT NULL DEFAULT 0,
                load_ms INTEGER NOT NULL DEFAULT 0,
                page_kb INTEGER NOT NULL DEFAULT 0,
                has_ssl INTEGER NOT NULL DEFAULT 0,
                has_viewport INTEGER NOT NULL DEFAULT 0,
                tech_stack TEXT NOT NULL DEFAULT '',
                audit_issues_json TEXT NOT NULL DEFAULT '[]',
                lead_score INTEGER NOT NULL DEFAULT 50,
                status TEXT NOT NULL DEFAULT 'new',
                created_at INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS au_outreach_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lead_id INTEGER NOT NULL,
                step INTEGER NOT NULL,
                recipient_email TEXT NOT NULL,
                subject TEXT NOT NULL,
                body TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'sent',
                sent_at INTEGER NOT NULL,
                FOREIGN KEY(lead_id) REFERENCES au_leads(id) ON DELETE CASCADE,
                UNIQUE(lead_id, step)
            );

            CREATE INDEX IF NOT EXISTS idx_outreach_recipient
            ON au_outreach_log (recipient_email);

            CREATE TABLE IF NOT EXISTS unsubscribes (
                email TEXT PRIMARY KEY,
                reason TEXT NOT NULL DEFAULT 'user_opt_out',
                created_at INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS api_usage_counters (
                usage_date TEXT NOT NULL,
                metric TEXT NOT NULL,
                count INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (usage_date, metric)
            );

            CREATE TABLE IF NOT EXISTS accounting_ledger (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ts INTEGER NOT NULL,
                date_au TEXT NOT NULL,
                event_type TEXT NOT NULL,
                lead_id INTEGER,
                business_name TEXT NOT NULL DEFAULT '',
                city TEXT NOT NULL DEFAULT '',
                recipient_email TEXT NOT NULL DEFAULT '',
                step INTEGER NOT NULL DEFAULT 0,
                transport TEXT NOT NULL DEFAULT '',
                api_calls_used INTEGER NOT NULL DEFAULT 0,
                estimated_cost_aud REAL NOT NULL DEFAULT 0.0,
                pipeline_value_aud REAL NOT NULL DEFAULT 0.0,
                status TEXT NOT NULL DEFAULT 'ok',
                notes TEXT NOT NULL DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS au_replies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lead_id INTEGER,
                business_name TEXT NOT NULL DEFAULT '',
                city TEXT NOT NULL DEFAULT '',
                sender_email TEXT NOT NULL,
                subject TEXT NOT NULL DEFAULT '',
                message_body TEXT NOT NULL DEFAULT '',
                msg_uid TEXT NOT NULL UNIQUE,
                proposal_file TEXT NOT NULL DEFAULT '',
                received_at INTEGER NOT NULL
            );
            """
        )
    return resolved


def record_accounting_event(
    conn: sqlite3.Connection,
    *,
    event_type: str,
    lead_id: int | None = None,
    business_name: str = "",
    city: str = "",
    recipient_email: str = "",
    step: int = 0,
    transport: str = "",
    api_calls_used: int = 0,
    estimated_cost_aud: float = 0.0,
    pipeline_value_aud: float = 0.0,
    status: str = "ok",
    notes: str = "",
) -> None:
    """Append an immutable accounting/telemetry entry in Melbourne AU date."""
    now = int(time.time())
    date_au = datetime.now(MELBOURNE_TZ).strftime("%Y-%m-%d")
    conn.execute(
        """
        INSERT INTO accounting_ledger (
            ts, date_au, event_type, lead_id, business_name, city, recipient_email,
            step, transport, api_calls_used, estimated_cost_aud, pipeline_value_aud, status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            now,
            date_au,
            event_type,
            lead_id,
            business_name,
            city,
            recipient_email,
            step,
            transport,
            api_calls_used,
            round(float(estimated_cost_aud), 4),
            round(float(pipeline_value_aud), 2),
            status,
            notes[:500],
        ),
    )


def get_accounting_summary(conn: sqlite3.Connection) -> dict[str, Any]:
    """Compute live accounting KPIs across leads, API usage, emails dispatched, replies, and pipeline AUD."""
    today_au = datetime.now(MELBOURNE_TZ).strftime("%Y-%m-%d")

    lead_row = conn.execute(
        """
        SELECT
            COUNT(*) AS total_leads,
            SUM(CASE WHEN audit_grade = 'no_website' THEN 1 ELSE 0 END) AS no_website_leads,
            SUM(CASE WHEN audit_grade IN ('critical', 'slow_outdated') THEN 1 ELSE 0 END) AS weak_site_leads,
            SUM(CASE WHEN email != '' THEN 1 ELSE 0 END) AS with_email,
            SUM(CASE WHEN status = 'warm' THEN 1 ELSE 0 END) AS warm_replies
        FROM au_leads
        """
    ).fetchone()

    ledger_row = conn.execute(
        """
        SELECT
            SUM(CASE WHEN event_type = 'email_sent' THEN 1 ELSE 0 END) AS emails_sent_total,
            SUM(CASE WHEN event_type = 'email_sent' AND date_au = ? THEN 1 ELSE 0 END) AS emails_sent_today,
            SUM(CASE WHEN event_type = 'email_failed' THEN 1 ELSE 0 END) AS emails_failed_total,
            SUM(CASE WHEN event_type = 'reply_received' THEN 1 ELSE 0 END) AS replies_total,
            SUM(CASE WHEN event_type = 'unsubscribe' THEN 1 ELSE 0 END) AS unsubscribes_total,
            COALESCE(SUM(api_calls_used), 0) AS api_calls_total,
            COALESCE(SUM(CASE WHEN date_au = ? THEN api_calls_used ELSE 0 END), 0) AS api_calls_today,
            COALESCE(SUM(estimated_cost_aud), 0.0) AS total_cost_aud,
            COALESCE(SUM(pipeline_value_aud), 0.0) AS pipeline_value_aud
        FROM accounting_ledger
        """,
        (today_au, today_au),
    ).fetchone()

    sent_total = int(ledger_row["emails_sent_total"] or 0)
    replies_total = int(ledger_row["replies_total"] or 0)
    reply_rate_pct = round((replies_total / sent_total) * 100.0, 2) if sent_total > 0 else 0.0

    return {
        "date_au": today_au,
        "total_leads": int(lead_row["total_leads"] or 0),
        "no_website_leads": int(lead_row["no_website_leads"] or 0),
        "weak_site_leads": int(lead_row["weak_site_leads"] or 0),
        "with_email": int(lead_row["with_email"] or 0),
        "warm_replies": int(lead_row["warm_replies"] or 0),
        "emails_sent_today": int(ledger_row["emails_sent_today"] or 0),
        "emails_sent_total": sent_total,
        "emails_failed_total": int(ledger_row["emails_failed_total"] or 0),
        "replies_total": replies_total,
        "reply_rate_pct": reply_rate_pct,
        "unsubscribes_total": int(ledger_row["unsubscribes_total"] or 0),
        "api_calls_today": int(ledger_row["api_calls_today"] or 0),
        "api_calls_total": int(ledger_row["api_calls_total"] or 0),
        "total_cost_aud": round(float(ledger_row["total_cost_aud"] or 0.0), 4),
        "pipeline_value_aud": round(float(ledger_row["pipeline_value_aud"] or 0.0), 2),
    }
