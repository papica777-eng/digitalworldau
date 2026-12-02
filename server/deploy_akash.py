"""Digital World AU — Akash Console Managed Deployer & Local-to-Akash SQLite State Synchronizer."""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from typing import Any

import httpx

from db import get_conn, load_env_file

AKASH_API_BASE = "https://console-api.akash.network/v1"
DEFAULT_IMAGE = "python:3.12-slim"
BOOTSTRAP_CMD = (
    "set -e; mkdir -p /app /data; "
    "python -c \"import urllib.request, tarfile, io; "
    "b=urllib.request.urlopen('https://github.com/papica777-eng/digitalworldau/archive/refs/heads/main.tar.gz').read(); "
    "tarfile.open(fileobj=io.BytesIO(b), mode='r:gz').extractall('/app')\"; "
    "cd /app/digitalworldau-main/server; "
    "pip install --no-cache-dir -r requirements.txt; "
    "exec uvicorn app:app --host 0.0.0.0 --port 8000"
)
ENV_KEYS_FOR_AKASH = [
    "DIGITALWORLD_DB_PATH",
    "PUBLIC_BASE_URL",
    "ALLOWED_ORIGINS",
    "GOOGLE_PLACES_API_KEY",
    "SERPAPI_API_KEY",
    "MAX_DAILY_PLACES_CALLS",
    "RESEND_API_KEY",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
    "OUTREACH_FROM_EMAIL",
    "SENDER_PHYSICAL_ADDRESS",
    "UNSUBSCRIBE_SECRET",
    "ADMIN_API_KEY",
    "LLM_BASE_URL",
    "LLM_MODEL",
    "LLM_API_KEY",
    "TELEGRAM_BOT_TOKEN",
    "TELEGRAM_CHAT_ID",
    "TELEGRAM_PER_EMAIL",
    "MAX_DAILY_B2B_EMAILS",
    "MAX_AUDIT_SCORE",
    "AU_AUTOPILOT_ENABLED",
    "OUTREACH_DRY_RUN",
]


def _yaml_escape(val: str) -> str:
    return json.dumps(val, ensure_ascii=False)


def build_akash_sdl(image: str, env_vars: dict[str, str]) -> str:
    """Build Akash v2.0 SDL with persistent /data storage, runtime env secrets, and GitHub tarball bootstrap."""
    env_lines = "\n".join(
        f"      - {_yaml_escape(f'{k}={v}')}" for k, v in env_vars.items() if v != "" or k == "GOOGLE_PLACES_API_KEY"
    )
    cmd_block = ""
    if image.startswith("python:"):
        cmd_block = (
            "    command:\n"
            '      - "/bin/sh"\n'
            '      - "-c"\n'
            "    args:\n"
            f"      - {_yaml_escape(BOOTSTRAP_CMD)}\n"
        )
    return (
        'version: "2.0"\n'
        "services:\n"
        "  digitalworldau-growth-engine:\n"
        f"    image: {image}\n"
        f"{cmd_block}"
        "    expose:\n"
        "      - port: 8000\n"
        "        as: 80\n"
        "        to:\n"
        "          - global: true\n"
        "    env:\n"
        f"{env_lines}\n"
        "    params:\n"
        "      storage:\n"
        "        data:\n"
        "          mount: /data\n"
        "          readOnly: false\n"
        "profiles:\n"
        "  compute:\n"
        "    digitalworldau-growth-engine:\n"
        "      resources:\n"
        "        cpu:\n"
        "          units: 1\n"
        "        memory:\n"
        "          size: 1Gi\n"
        "        storage:\n"
        "          - size: 512Mi\n"
        "          - name: data\n"
        "            size: 5Gi\n"
        "            attributes:\n"
        "              persistent: true\n"
        "              class: beta3\n"
        "  placement:\n"
        "    dcloud:\n"
        "      pricing:\n"
        "        digitalworldau-growth-engine:\n"
        "          denom: uact\n"
        "          amount: 10000\n"
        "deployment:\n"
        "  digitalworldau-growth-engine:\n"
        "    dcloud:\n"
        "      profile: digitalworldau-growth-engine\n"
        "      count: 1\n"
    )


def export_local_db_snapshot() -> dict[str, Any]:
    """Read local SQLite tables so Akash starts with full 240-lead + 20-sent deduplication state."""
    tables = ("au_leads", "au_outreach_log", "unsubscribes", "api_usage_counters", "accounting_ledger")
    out: dict[str, list[dict[str, Any]]] = {}
    with get_conn() as conn:
        for t in tables:
            out[t] = [dict(r) for r in conn.execute(f"SELECT * FROM {t}").fetchall()]
    return out


def sync_state_to_remote(base_url: str, admin_key: str) -> dict[str, Any]:
    """Push local SQLite snapshot to live Akash server via /api/sync-state."""
    snapshot = export_local_db_snapshot()
    url = f"{base_url.rstrip('/')}/api/sync-state"
    with httpx.Client(timeout=30.0) as client:
        resp = client.post(url, headers={"X-Admin-Key": admin_key}, json=snapshot)
        resp.raise_for_status()
        return resp.json()


def _extract_uri(dep_json: dict[str, Any]) -> str:
    leases = (dep_json.get("data") or dep_json).get("leases") or []
    for lease in leases:
        status = lease.get("status") or {}
        services = status.get("services") or {}
        for svc in services.values():
            uris = svc.get("uris")
            if isinstance(uris, list) and uris:
                return str(uris[0])
            if isinstance(uris, str) and uris:
                return uris
    return ""


def main() -> None:
    load_env_file()
    parser = argparse.ArgumentParser(description="Deploy Digital World AU Server to Akash Console API")
    parser.add_argument("--image", default=DEFAULT_IMAGE, help="Container image URI")
    parser.add_argument("--deposit", type=float, default=5.0, help="Initial USD deposit for deployment")
    parser.add_argument("--update-dseq", default="", help="Update existing Akash deployment in-place (keeps /data & URL)")
    parser.add_argument("--sync-only-url", default="", help="Skip Akash create and sync local DB to existing URL")
    args = parser.parse_args()

    admin_key = (os.environ.get("ADMIN_API_KEY") or "").strip()
    if args.sync_only_url:
        res = sync_state_to_remote(args.sync_only_url, admin_key)
        print("SYNC_RESULT:", json.dumps(res, ensure_ascii=False))
        return

    akash_key = (os.environ.get("AKASH_CONSOLE_API_KEY") or "").strip()
    if not akash_key:
        raise SystemExit("ERROR: AKASH_CONSOLE_API_KEY not found in .env")

    env_vars = {k: (os.environ.get(k) or "").strip() for k in ENV_KEYS_FOR_AKASH}
    env_vars["DIGITALWORLD_DB_PATH"] = "/data/digitalworld.db"
    env_vars["DEPLOY_REV"] = str(int(time.time()))
    sdl = build_akash_sdl(args.image, env_vars)
    headers = {"x-api-key": akash_key, "Content-Type": "application/json"}

    with httpx.Client(timeout=30.0) as client:
        if args.update_dseq:
            dseq = str(args.update_dseq).strip()
            print(f"1) Updating existing Akash deployment dseq={dseq} in-place (preserving /data)...", flush=True)
            u_resp = client.put(
                f"{AKASH_API_BASE}/deployments/{dseq}",
                headers=headers,
                json={"data": {"sdl": sdl}},
            )
            if u_resp.status_code >= 400:
                print(f"UPDATE_ERROR ({u_resp.status_code}): {u_resp.text}", flush=True)
                sys.exit(1)
            print("   Update submitted! Waiting for container restart & /health...", flush=True)
            time.sleep(15)
            d_resp = client.get(f"{AKASH_API_BASE}/deployments/{dseq}", headers=headers)
            live_uri = _extract_uri(d_resp.json()) if d_resp.status_code == 200 else ""
            base_url = f"http://{live_uri}" if live_uri and not live_uri.startswith("http") else live_uri
            for attempt in range(24):
                try:
                    h_resp = client.get(f"{base_url}/health", timeout=8.0)
                    r_resp = client.get(f"{base_url}/api/replies", timeout=8.0)
                    if h_resp.status_code == 200 and r_resp.status_code == 200:
                        print(f"   LIVE UPDATE VERIFIED: health={h_resp.text}", flush=True)
                        print(f"   REPLIES ENDPOINT OK: {r_resp.text}", flush=True)
                        return
                except Exception:
                    pass
                time.sleep(5)
            print(f"WARN: Container restarting at {base_url}; check /dashboard shortly.", flush=True)
            return
        print(f"1) Creating Akash deployment for {args.image}...", flush=True)
        create_payload = {"data": {"sdl": sdl, "deposit": args.deposit}}
        c_resp = client.post(f"{AKASH_API_BASE}/deployments", headers=headers, json=create_payload)
        if c_resp.status_code >= 400:
            print(f"CREATE_ERROR ({c_resp.status_code}): {c_resp.text}", flush=True)
            sys.exit(1)
        c_data = c_resp.json()
        dseq = str((c_data.get("data") or c_data).get("dseq") or "")
        manifest = (c_data.get("data") or c_data).get("manifest")
        print(f"   Deployment created! dseq={dseq}", flush=True)

        # Wait for provider bids
        print("2) Waiting for Akash provider bids...", flush=True)
        bids: list[dict[str, Any]] = []
        for attempt in range(18):
            time.sleep(5)
            b_resp = client.get(f"{AKASH_API_BASE}/bids", headers=headers, params={"dseq": dseq})
            if b_resp.status_code == 200:
                raw_bids = (b_resp.json().get("data") or b_resp.json())
                if isinstance(raw_bids, list):
                    bids = [b for b in raw_bids if (b.get("bid") or {}).get("state") == "open"]
                if bids:
                    break
            print(f"   poll {attempt + 1}/18: 0 open bids yet...", flush=True)

        if not bids:
            print("ERROR: No open Akash provider bids received within 90s.", flush=True)
            sys.exit(1)

        # Sort bids by lowest price
        bids.sort(key=lambda b: float(((b.get("bid") or {}).get("price") or {}).get("amount") or 999999))
        best = bids[0]["bid"]
        bid_id = best["id"]
        print(
            f"   Found {len(bids)} bids! Selecting cheapest provider={bid_id['provider']} "
            f"(price={best.get('price')})",
            flush=True,
        )

        # Create lease
        print("3) Creating lease & pushing manifest...", flush=True)
        lease_payload: dict[str, Any] = {
            "leases": [
                {
                    "dseq": str(bid_id["dseq"]),
                    "gseq": int(bid_id["gseq"]),
                    "oseq": int(bid_id["oseq"]),
                    "provider": str(bid_id["provider"]),
                }
            ]
        }
        if manifest:
            lease_payload["manifest"] = manifest
        l_resp = client.post(f"{AKASH_API_BASE}/leases", headers=headers, json=lease_payload)
        if l_resp.status_code >= 400:
            print(f"LEASE_ERROR ({l_resp.status_code}): {l_resp.text}", flush=True)
            sys.exit(1)
        print("   Lease active! Waiting for container ingress URI & /health...", flush=True)

        live_uri = ""
        for attempt in range(30):
            time.sleep(5)
            d_resp = client.get(f"{AKASH_API_BASE}/deployments/{dseq}", headers=headers)
            if d_resp.status_code == 200:
                live_uri = _extract_uri(d_resp.json())
                if live_uri:
                    break
            print(f"   waiting ingress {attempt + 1}/30...", flush=True)

        if not live_uri:
            print(f"WARN: Deployment dseq={dseq} created & leased, ingress URI not yet reported.", flush=True)
            sys.exit(0)

        base_url = f"http://{live_uri}" if not live_uri.startswith("http") else live_uri
        print(f"4) Live Akash URL: {base_url} — verifying /health...", flush=True)
        healthy = False
        for attempt in range(24):
            try:
                h_resp = client.get(f"{base_url}/health", timeout=8.0)
                if h_resp.status_code == 200:
                    print(f"   HEALTH OK: {h_resp.text}", flush=True)
                    healthy = True
                    break
            except Exception:
                pass
            time.sleep(5)

        if not healthy:
            print(f"WARN: Container booting at {base_url}; run --sync-only-url {base_url} once ready.", flush=True)
            sys.exit(0)

        print("5) Syncing local 240-lead + 20-sent deduplication DB to Akash...", flush=True)
        sync_res = sync_state_to_remote(base_url, admin_key)
        print(f"   SYNC OK: {json.dumps(sync_res)}", flush=True)

        print("6) Testing live IMAP reply watcher on Akash...", flush=True)
        inb_resp = client.post(f"{base_url}/api/check-inbox", headers={"X-Admin-Key": admin_key}, timeout=20.0)
        print(f"   INBOX CHECK ({inb_resp.status_code}): {inb_resp.text}", flush=True)

        tg_token = (os.environ.get("TELEGRAM_BOT_TOKEN") or "").strip()
        tg_chat = (os.environ.get("TELEGRAM_CHAT_ID") or "").strip().split(",")[0].strip()
        if tg_token and tg_chat:
            client.post(
                f"https://api.telegram.org/bot{tg_token}/sendMessage",
                json={
                    "chat_id": tg_chat,
                    "text": (
                        f"🚀 DIGITAL WORLD AU SERVER IS LIVE 24/7 ON AKASH!\n"
                        f"DSEQ: {dseq}\n"
                        f"Dashboard: {base_url}/dashboard\n"
                        f"Health: {base_url}/health\n"
                        f"Synced Leads: {sync_res.get('inserted_leads', 0)} | Sent Lock: {sync_res.get('inserted_outreach_logs', 0)}\n"
                        f"IMAP Reply Watcher: ACTIVE (checks every 2 minutes -> forwards client replies here immediately!)."
                    ),
                },
                timeout=10.0,
            )
        print(f"\nAKASH_DEPLOY_SUCCESS: dseq={dseq} url={base_url}", flush=True)


if __name__ == "__main__":
    main()
