"""Digital World AU — Branded Executive Website Audit & Growth Proposal Generator (for YES replies).

Adapted from the Architect's AETERNA Sovereign Commercial Proposal Engine (Painters of Geelong blueprint).
Generates a dark-luxury HTML (and optional PDF via PyMuPDF/fitz or headless Edge) proposal for any warm lead.
"""

from __future__ import annotations

from datetime import datetime
import html
import json
import os
import re
from typing import Any


def _slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", (name or "client").lower()).strip("_")[:48] or "client"


def generate_client_proposal(
    lead: dict[str, Any],
    offer: dict[str, Any],
    output_dir: str | None = None,
) -> str:
    """Generate a tailored dark-luxury HTML executive audit & build-first proposal for an interested AU business."""
    out_dir = output_dir or os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "proposals")
    os.makedirs(out_dir, exist_ok=True)

    biz_name = str(lead.get("name") or "Client Business").strip()
    city = str(lead.get("city") or "Melbourne").strip()
    website = str(lead.get("website") or "No website currently linked").strip()
    audit_score = int(lead.get("audit_score") or 0)
    load_s = round(int(lead.get("load_ms") or 0) / 1000.0, 1)
    reviews = int(lead.get("reviews_count") or 0)
    rating = float(lead.get("rating") or 0.0)
    price_aud = int(offer.get("price_aud") or 790)
    niche = str(offer.get("niche_label") or "local business")
    roi_text = str(offer.get("roi_template") or "").format(niche=niche, city=city)
    today_str = datetime.now().strftime("%d %B %Y")

    try:
        issues = json.loads(lead.get("audit_issues_json") or "[]")
    except Exception:
        issues = []
    issues_html = "".join(f"<li>{html.escape(str(i))}</li>" for i in issues[:6]) or (
        "<li>No dedicated high-speed website currently linked to Google Maps</li>"
    )

    doc_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(biz_name)} — Digital World AU Website Upgrade Proposal</title>
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{ background: #060913; color: #e2e8f0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 36px 24px; line-height: 1.6; }}
  .wrap {{ max-width: 820px; margin: 0 auto; background: #0c1222; border: 1px solid rgba(255,255,255,0.09); border-radius: 16px; padding: 40px; }}
  .top {{ display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 16px; margin-bottom: 28px; }}
  .brand {{ font-family: ui-monospace, monospace; font-size: 12px; font-weight: 700; letter-spacing: 1.6px; color: #38bdf8; text-transform: uppercase; }}
  .meta {{ font-size: 12px; color: #94a3b8; }}
  h1 {{ font-size: 28px; color: #ffffff; margin-bottom: 8px; }}
  h2 {{ font-size: 18px; color: #fbbf24; margin: 26px 0 12px; }}
  .grid {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 22px 0; }}
  .kpi {{ background: #111a2e; border: 1px solid rgba(56,189,248,0.2); border-radius: 10px; padding: 16px; text-align: center; }}
  .kpi .v {{ font-size: 24px; font-weight: 800; color: #ffffff; }}
  .kpi .l {{ font-size: 11px; text-transform: uppercase; color: #94a3b8; margin-top: 4px; }}
  .card {{ background: #111a2e; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 20px; margin-bottom: 16px; }}
  ul {{ padding-left: 20px; }}
  li {{ margin-bottom: 8px; }}
  .offer {{ background: linear-gradient(135deg, rgba(16,185,129,0.12), rgba(56,189,248,0.1)); border: 1px solid rgba(16,185,129,0.4); border-radius: 12px; padding: 22px; margin-top: 22px; }}
  .price {{ font-size: 32px; font-weight: 900; color: #10b981; }}
  .foot {{ margin-top: 28px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08); font-size: 12px; color: #94a3b8; display: flex; justify-content: space-between; }}
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div class="brand">Digital World AU · Sovereign Web Engineering</div>
    <div class="meta">Prepared {html.escape(today_str)} · {html.escape(city)}, Australia</div>
  </div>
  <h1>Website Upgrade &amp; Growth Proposal: {html.escape(biz_name)}</h1>
  <p style="color:#94a3b8;">Target URL: {html.escape(website)}</p>

  <div class="grid">
    <div class="kpi"><div class="v">{audit_score}/100</div><div class="l">Live Audit Score</div></div>
    <div class="kpi"><div class="v">{load_s}s → &lt;0.8s</div><div class="l">Mobile Speed Upgrade</div></div>
    <div class="kpi"><div class="v">{rating:.1f}★ ({reviews})</div><div class="l">Google Reputation</div></div>
  </div>

  <h2>1. Measured Website Bottlenecks</h2>
  <div class="card"><ul>{issues_html}</ul></div>

  <h2>2. What Digital World AU Builds For You</h2>
  <div class="card">
    <ul>
      <li><strong>Sub-1-Second Cloudflare Edge Architecture:</strong> Clean modern static/edge code — zero slow templates or bloated plugins.</li>
      <li><strong>Mobile-First Conversion UX:</strong> Sticky one-tap Click-to-Call and fast quote/booking form engineered for {html.escape(city)} mobile searchers.</li>
      <li><strong>Full HTTPS + Local Google SEO:</strong> Complete SSL security, clean heading hierarchy, and LocalBusiness structured SEO targeting {html.escape(city)} suburbs.</li>
    </ul>
  </div>

  <h2>3. Realistic ROI</h2>
  <div class="card"><p>{html.escape(roi_text)}</p></div>

  <div class="offer">
    <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#10b981;font-weight:700;">Zero-Risk Build-First Guarantee ($0 Deposit)</div>
    <div class="price">A${price_aud:,} flat</div>
    <p style="margin-top:8px;">We build your complete finished website on a private preview link first. You test it on your phone and only pay <strong>A${price_aud:,}</strong> once it is finished, approved, and ready to launch.</p>
  </div>

  <div class="foot">
    <span>Digital World AU · https://digitalworldau.com</span>
    <span>Melbourne VIC 3000, Australia</span>
  </div>
</div>
</body>
</html>
"""
    file_path = os.path.join(out_dir, f"Proposal_{_slugify(biz_name)}.html")
    with open(file_path, "w", encoding="utf-8") as fh:
        fh.write(doc_html)
    return file_path
