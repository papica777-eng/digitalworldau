"""Live Website Performance, Mobile & Tech-Stack Auditor + Public Email Enricher for AU Businesses."""

from __future__ import annotations

import ipaddress
import logging
import re
import time
from typing import Any
from urllib.parse import urlparse

import httpx

logger = logging.getLogger("digitalworld.auditor")

EMAIL_REGEX = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
MAILTO_REGEX = re.compile(r"mailto:([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})", re.IGNORECASE)
IGNORED_EMAIL_DOMAINS = (
    "sentry.io",
    "wixpress.com",
    "example.com",
    "example.org",
    "example.net",
    "mail.com",
    "email.com",
    "emailaddress.com",
    "emailaddress.com.au",
    "yourcompany.com",
    "yourdomain.com",
    "test.com",
    "domain.com",
    "your.com",
    "mysite.com",
    "placeholder.com",
    "schema.org",
    "w3.org",
    "wordpress.org",
    "gravatar.com",
    "jquery.com",
    "googleusercontent.com",
    "squarespace.com",
    "godaddy.com",
    "cloudflare.com",
    "wix.com",
    "shopify.com",
)
SOCIAL_ONLY_HOSTS = (
    "facebook.com",
    "fb.com",
    "instagram.com",
    "linkedin.com",
    "linktr.ee",
    "youtube.com",
    "tiktok.com",
)


def is_safe_public_url(url: str) -> bool:
    """SSRF guard: allow only public http/https URLs (block localhost, loopback, RFC1918, link-local)."""
    try:
        parsed = urlparse((url or "").strip())
        if parsed.scheme not in ("http", "https"):
            return False
        host = (parsed.hostname or "").lower().strip("[]")
        if not host or "." not in host:
            return False
        if host in ("localhost", "metadata.google.internal") or host.endswith((".local", ".internal", ".localhost")):
            return False
        try:
            ip = ipaddress.ip_address(host)
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
                return False
        except ValueError:
            pass
        return True
    except Exception:
        return False


def _clean_valid_email(candidate: str) -> str:
    lower = re.sub(r"^(%[0-9a-f]{2})+", "", (candidate or "").lower()).strip().strip(".")
    if not lower or "@" not in lower or lower.startswith("%"):
        return ""
    if any(bad in lower for bad in IGNORED_EMAIL_DOMAINS):
        return ""
    if lower.endswith((".edu.au", ".gov.au")):
        return ""
    if lower.startswith(
        (
            "webmaster@",
            "noreply@",
            "no-reply@",
            "donotreply@",
            "example@",
            "test@",
            "user@",
            "name@",
            "email@",
            "anonymous_user_",
        )
    ):
        return ""
    if lower.endswith((".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".css", ".js", ".woff", ".woff2")):
        return ""
    return lower


def _extract_email_from_html(text: str) -> str:
    raw = text or ""
    # Prefer explicit mailto: links first (most reliable real business inbox)
    for match in MAILTO_REGEX.findall(raw):
        cleaned = _clean_valid_email(match)
        if cleaned:
            return cleaned
    for match in EMAIL_REGEX.findall(raw):
        cleaned = _clean_valid_email(match)
        if cleaned:
            return cleaned
    return ""


def _detect_tech_stack(html_lower: str) -> str:
    if "wp-content" in html_lower or "wp-includes" in html_lower:
        return "WordPress"
    if "wix.com" in html_lower or "wixstatic.com" in html_lower:
        return "Wix"
    if "squarespace.com" in html_lower or "sqsp" in html_lower:
        return "Squarespace"
    if "weebly.com" in html_lower:
        return "Weebly"
    if "godaddy" in html_lower or "wsimg.com" in html_lower:
        return "GoDaddy Builder"
    if "cdn.shopify.com" in html_lower:
        return "Shopify"
    if "joomla" in html_lower:
        return "Joomla"
    return "Custom/HTML"


def evaluate_html_telemetry(
    *,
    final_url: str,
    status_code: int,
    ttfb_ms: int,
    load_ms: int,
    body_bytes: int,
    html_text: str,
) -> dict[str, Any]:
    """Score a fetched business website on speed, SSL, mobile readiness, and tech modernity."""
    issues: list[str] = []
    penalty = 0
    low = (html_text or "").lower()

    has_ssl = final_url.startswith("https://")
    has_viewport = bool(re.search(r'<meta[^>]+name=["\']viewport["\']', low))
    has_title = bool(re.search(r"<title>\s*[^<]{3,}", low))
    has_meta_desc = bool(re.search(r'<meta[^>]+name=["\']description["\']', low))
    tech_stack = _detect_tech_stack(low)
    page_kb = max(1, round(body_bytes / 1024))

    if status_code >= 400 or status_code == 0:
        issues.append(f"Website returned HTTP error {status_code} (broken/unreachable)")
        penalty += 45

    if not has_ssl:
        issues.append("No HTTPS SSL certificate (browsers show 'Not Secure' warning)")
        penalty += 28

    if not has_viewport:
        issues.append("Missing mobile viewport tag (broken/tiny layout on smartphones)")
        penalty += 24

    if ttfb_ms >= 2500:
        issues.append(f"Very slow server response ({ttfb_ms / 1000:.1f}s TTFB)")
        penalty += 28
    elif ttfb_ms >= 1500:
        issues.append(f"Very slow server response ({ttfb_ms / 1000:.1f}s TTFB)")
        penalty += 22
    elif ttfb_ms >= 800:
        issues.append(f"Sluggish server response ({ttfb_ms}ms TTFB)")
        penalty += 12

    if load_ms >= 4500:
        issues.append(f"Very slow page load ({load_ms / 1000:.1f}s initial load)")
        penalty += 28
    elif load_ms >= 2800:
        issues.append(f"Heavy page load ({load_ms / 1000:.1f}s initial load)")
        penalty += 18
    elif load_ms >= 1800:
        issues.append(f"Above-target load time ({load_ms / 1000:.1f}s)")
        penalty += 10

    if page_kb >= 1800:
        issues.append(f"Bloated HTML/inline payload ({page_kb} KB)")
        penalty += 12

    script_count = low.count("<script")
    if script_count >= 28:
        issues.append(f"Heavy script bloat ({script_count} scripts slowing mobile rendering)")
        penalty += 10

    if tech_stack in ("Wix", "Weebly", "GoDaddy Builder", "Joomla"):
        issues.append(f"Legacy template builder ({tech_stack})")
        penalty += 12
    elif tech_stack == "WordPress" and ("jquery-1." in low or "jquery/1." in low):
        issues.append("Outdated WordPress / legacy jQuery 1.x stack")
        penalty += 14

    if not has_title or not has_meta_desc:
        issues.append("Missing core Google SEO title or meta description")
        penalty += 8

    # Per-site conversion UX signals (for genuinely individualized outreach)
    has_click_to_call = "tel:" in low
    has_booking_or_form = any(
        tok in low
        for tok in ("<form", "book online", "book now", "calendly", "hotdoc", "healthengine", "cliniko", "fresha", "timely", "servicem8")
    )
    has_h1 = bool(re.search(r"<h1\b[^>]*>.*?</h1>", low, re.DOTALL))

    if status_code == 200 and not has_click_to_call:
        issues.append("No mobile tap-to-call button (tel: link) found on homepage")
        penalty += 4

    if status_code == 200 and not has_booking_or_form:
        issues.append("No quick online quote or booking form on the homepage")
        penalty += 4

    if status_code == 200 and not has_h1 and penalty >= 10:
        issues.append("Missing main H1 service headline for local Google search")
        penalty += 4

    # Outdated copyright year check (e.g. Copyright 2018)
    years = [int(y) for y in re.findall(r"(?:©|copyright|\(c\))\s*(20[0-2][0-9])", low)]
    if years and max(years) <= 2022:
        issues.append(f"Outdated site footer (last updated {max(years)})")
        penalty += 10

    score = max(0, 100 - penalty)
    if status_code >= 400 or score < 50:
        grade = "critical"
    elif score < 82:
        grade = "slow_outdated"
    else:
        grade = "healthy"

    return {
        "audit_grade": grade,
        "audit_score": score,
        "ttfb_ms": ttfb_ms,
        "load_ms": load_ms,
        "page_kb": page_kb,
        "has_ssl": 1 if has_ssl else 0,
        "has_viewport": 1 if has_viewport else 0,
        "tech_stack": tech_stack,
        "audit_issues": issues,
    }


BROWSER_UA = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) "
    "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
)


async def audit_business_website(website_url: str, client: httpx.AsyncClient | None = None) -> dict[str, Any]:
    """Audit a Google Maps business website and simultaneously extract public contact email."""
    raw_url = (website_url or "").strip()
    if not raw_url:
        return {
            "audit_grade": "no_website",
            "audit_score": 0,
            "ttfb_ms": 0,
            "load_ms": 0,
            "page_kb": 0,
            "has_ssl": 0,
            "has_viewport": 0,
            "tech_stack": "None",
            "audit_issues": ["No website listed on Google Maps"],
            "email": "",
        }

    parsed = urlparse(raw_url if raw_url.startswith(("http://", "https://")) else f"https://{raw_url}")
    host = (parsed.hostname or "").lower()
    if any(soc in host for soc in SOCIAL_ONLY_HOSTS):
        return {
            "audit_grade": "no_website",
            "audit_score": 10,
            "ttfb_ms": 0,
            "load_ms": 0,
            "page_kb": 0,
            "has_ssl": 1 if raw_url.startswith("https://") else 0,
            "has_viewport": 0,
            "tech_stack": "Social Profile Only",
            "audit_issues": [f"Using only a social profile ({host}) instead of a dedicated business website"],
            "email": "",
        }

    target_url = parsed.geturl()
    if not is_safe_public_url(target_url):
        return {
            "audit_grade": "critical",
            "audit_score": 15,
            "ttfb_ms": 0,
            "load_ms": 0,
            "page_kb": 0,
            "has_ssl": 0,
            "has_viewport": 0,
            "tech_stack": "Invalid URL",
            "audit_issues": ["Invalid or non-public website URL"],
            "email": "",
        }

    owns_client = client is None
    if owns_client:
        client = httpx.AsyncClient(
            timeout=httpx.Timeout(connect=5.0, read=7.0, write=5.0, pool=5.0),
            follow_redirects=True,
            max_redirects=5,
        )

    try:
        t0 = time.perf_counter()
        site_reachable = False
        final_base = f"{parsed.scheme}://{parsed.netloc}"
        try:
            async with client.stream("GET", target_url, headers={"User-Agent": BROWSER_UA}) as resp:
                ttfb_ms = int(round((time.perf_counter() - t0) * 1000))
                chunks = bytearray()
                async for chunk in resp.aiter_bytes(chunk_size=16384):
                    chunks.extend(chunk)
                    if len(chunks) >= 350_000 or (time.perf_counter() - t0) > 8.5:
                        break
                raw_bytes = bytes(chunks)
                load_ms = int(round((time.perf_counter() - t0) * 1000))
                status_code = resp.status_code
                final_url_str = str(resp.url)
                final_parsed = urlparse(final_url_str)
                if final_parsed.scheme and final_parsed.netloc:
                    final_base = f"{final_parsed.scheme}://{final_parsed.netloc}"
                html_text = raw_bytes[:350_000].decode("utf-8", errors="ignore")
                site_reachable = 200 <= status_code < 400
            # WAF / Bot challenge check (403/429 Cloudflare/Wordfence is NOT a broken website)
            if status_code in (403, 429):
                telemetry = {
                    "audit_grade": "waf_blocked",
                    "audit_score": 65,
                    "ttfb_ms": ttfb_ms,
                    "load_ms": load_ms,
                    "page_kb": max(1, round(len(raw_bytes) / 1024)),
                    "has_ssl": 1 if final_url_str.startswith("https://") else 0,
                    "has_viewport": 1,
                    "tech_stack": "WAF/Protected",
                    "audit_issues": [f"Site firewall blocked automated audit (HTTP {status_code})"],
                }
                email = ""
            else:
                telemetry = evaluate_html_telemetry(
                    final_url=final_url_str,
                    status_code=status_code,
                    ttfb_ms=ttfb_ms,
                    load_ms=load_ms,
                    body_bytes=len(raw_bytes),
                    html_text=html_text,
                )
                email = _extract_email_from_html(html_text)
        except (httpx.HTTPError, TimeoutError, Exception) as exc:
            # Mark unreachable/network timeout distinctly so outreach never sends false SSL/mobile claims
            telemetry = {
                "audit_grade": "audit_timeout",
                "audit_score": 55,
                "ttfb_ms": 8000,
                "load_ms": 8000,
                "page_kb": 0,
                "has_ssl": 1 if target_url.startswith("https://") else 0,
                "has_viewport": 1,
                "tech_stack": "Timeout/Unreachable",
                "audit_issues": [f"Audit request timed out or blocked ({type(exc).__name__})"],
            }
            email = ""

        # Probe /contact & /contact-us in a bounded sub-budget — NEVER overwrites homepage telemetry!
        if not email and site_reachable:
            for suffix in ("/contact", "/contact-us"):
                try:
                    c_res = await client.get(
                        f"{final_base}{suffix}",
                        headers={"User-Agent": BROWSER_UA},
                        timeout=3.5,
                    )
                    if c_res.status_code == 200:
                        email = _extract_email_from_html(c_res.text[:200_000])
                        if email:
                            break
                except (httpx.HTTPError, TimeoutError, Exception):
                    continue

        telemetry["email"] = email
        return telemetry
    finally:
        if owns_client:
            await client.aclose()
