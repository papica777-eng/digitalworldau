import { EmailMessage } from 'cloudflare:email';

export interface Env {
  LEADS_KV: KVNamespace;
  INQUIRY_MAILER: {
    send(message: EmailMessage): Promise<void>;
  };
  INQUIRY_MAILER_CPT?: {
    send(message: EmailMessage): Promise<void>;
  };
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  RESEND_API_KEY?: string;
}

const FROM_EMAIL = 'hello@digitalworldau.com';
const TO_EMAIL = 'papica777@gmail.com';
const TO_EMAIL_CPT = 'sotirkichukov@cptmma.com';
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_SCAN_HTML_BYTES = 400_000;

const ALLOWED_ORIGINS = new Set([
  'https://digitalworldau.com',
  'https://www.digitalworldau.com',
  'http://localhost:4321',
  'http://127.0.0.1:4321',
]);

function isAllowedOrigin(origin: string): boolean {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.digitalworldau\.pages\.dev$/i.test(origin)) return true;
  return false;
}

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('origin') || '';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  };
  if (isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return headers;
}

function jsonResponse(request: Request, body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders(request),
  });
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function bytesToBase64Lines(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const b64 = btoa(binary);
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 76) {
    lines.push(b64.slice(i, i + 76));
  }
  return lines.join('\r\n');
}

function hasAllowedMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return true; // PDF
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true; // PNG
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true; // JPEG
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) return true; // DOC
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) return true; // DOCX/ZIP
  return false;
}

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!h || !h.includes('.')) return true;
  if (
    h === 'localhost' ||
    h.endsWith('.local') ||
    h.endsWith('.internal') ||
    h.endsWith('.localhost') ||
    h === 'metadata.google.internal'
  ) {
    return true;
  }
  // Block raw IPv4 private/loopback/link-local/unspecified ranges & IPv6 literals
  if (h.includes(':')) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) {
    const parts = h.split('.').map(Number);
    const [a, b] = parts;
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }
  return false;
}

function detectPlatform(html: string, headers: Headers): string {
  const lower = html.toLowerCase();
  const poweredBy = (headers.get('x-powered-by') || '').toLowerCase();
  const server = (headers.get('server') || '').toLowerCase();

  if (lower.includes('wp-content/plugins/elementor') || lower.includes('elementor-widget')) return 'WordPress + Elementor';
  if (lower.includes('wp-content/themes/divi') || lower.includes('et-boc')) return 'WordPress + Divi';
  if (lower.includes('wp-content/') || lower.includes('wp-includes/')) return 'WordPress';
  if (lower.includes('cdn.shopify.com') || lower.includes('shopify.theme')) return 'Shopify';
  if (lower.includes('wixstatic.com') || lower.includes('x-wix-')) return 'Wix';
  if (lower.includes('static1.squarespace.com') || server.includes('squarespace')) return 'Squarespace';
  if (lower.includes('website-files.com') || lower.includes('w-mod-js')) return 'Webflow';
  if (lower.includes('astro-island') || lower.includes('/_astro/')) return 'Astro Edge Static';
  if (lower.includes('__next_data__') || poweredBy.includes('next.js')) return 'Next.js';
  return 'Custom Web Stack';
}

async function handleLiveScan(request: Request): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'POST') {
    return jsonResponse(request, { ok: false, error: 'Method not allowed' }, 405);
  }

  let rawUrl = '';
  if (request.method === 'GET') {
    rawUrl = new URL(request.url).searchParams.get('url') || '';
  } else {
    try {
      const body = (await request.json()) as { url?: string };
      rawUrl = String(body.url || '');
    } catch {
      rawUrl = '';
    }
  }

  rawUrl = rawUrl.trim();
  if (!rawUrl) {
    return jsonResponse(request, { ok: false, error: 'Website URL is required' }, 400);
  }
  if (!/^https?:\/\//i.test(rawUrl)) {
    rawUrl = `https://${rawUrl}`;
  }

  let target: URL;
  try {
    target = new URL(rawUrl);
  } catch {
    return jsonResponse(request, { ok: false, error: 'Invalid URL format' }, 400);
  }

  if ((target.protocol !== 'https:' && target.protocol !== 'http:') || isBlockedHost(target.hostname)) {
    return jsonResponse(request, { ok: false, error: 'Public HTTP/HTTPS website domain required' }, 400);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6500);

  const startedAt = Date.now();
  let upstream: Response;
  try {
    upstream = await fetch(target.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'DigitalWorldAU-AuditBot/1.0 (+https://digitalworldau.com/free-website-audit/)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
    });
  } catch (err) {
    clearTimeout(timeoutId);
    return jsonResponse(
      request,
      {
        ok: false,
        error: err instanceof Error && err.name === 'AbortError'
          ? 'Target website took longer than 6.5 seconds to respond (severe server latency).'
          : 'Could not reach target website. Check the domain spelling and try again.',
      },
      502
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const ttfbMs = Math.max(1, Date.now() - startedAt);
  const finalUrl = upstream.url || target.toString();

  // Read bounded HTML payload
  let html = '';
  let byteLength = 0;
  try {
    const reader = upstream.body?.getReader();
    if (reader) {
      const chunks: Uint8Array[] = [];
      while (byteLength < MAX_SCAN_HTML_BYTES) {
        const { done, value } = await reader.read();
        if (done || !value) break;
        chunks.push(value);
        byteLength += value.byteLength;
      }
      void reader.cancel().catch(() => {});
      const combined = new Uint8Array(byteLength);
      let offset = 0;
      for (const c of chunks) {
        combined.set(c, offset);
        offset += c.byteLength;
      }
      html = new TextDecoder('utf-8', { fatal: false }).decode(combined);
    } else {
      html = (await upstream.text()).slice(0, MAX_SCAN_HTML_BYTES);
      byteLength = html.length;
    }
  } catch {
    html = '';
  }

  const htmlKb = Math.round((byteLength / 1024) * 10) / 10;
  const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  const headHtml = headMatch ? headMatch[1] : html.slice(0, 30000);

  const blockingScripts = (headHtml.match(/<script\b(?![^>]*(?:\basync\b|\bdefer\b|type=["']application\/ld\+json["']|type=["']module["']))[^>]*\bsrc=/gi) || []).length;
  const stylesheetsInHead = (headHtml.match(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi) || []).length;
  const blockingAssets = blockingScripts + stylesheetsInHead;

  const imgTags = html.match(/<img\b[^>]*>/gi) || [];
  const eagerImages = Math.max(
    0,
    imgTags.filter((tag) => !/loading=["']lazy["']/i.test(tag)).length - 2
  );

  const hasHttps = finalUrl.startsWith('https://');
  const hasHsts = Boolean(upstream.headers.get('strict-transport-security'));
  const hasViewport = /<meta\b[^>]*name=["']viewport["'][^>]*>/i.test(headHtml);
  const titleMatch = headHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const titleLen = titleMatch ? titleMatch[1].trim().length : 0;
  const hasMetaDesc = /<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']{25,}/i.test(headHtml);
  const hasCanonical = /<link\b[^>]*rel=["']canonical["'][^>]*>/i.test(headHtml);
  const hasH1 = /<h1\b[^>]*>/i.test(html);
  const hasSchema = /application\/ld\+json/i.test(html);
  const hasOgImage = /property=["']og:image["']/i.test(headHtml);
  const platform = detectPlatform(html, upstream.headers);

  // Speed score (0-100)
  let speedScore = 100;
  if (ttfbMs > 1800) speedScore -= 42;
  else if (ttfbMs > 1000) speedScore -= 28;
  else if (ttfbMs > 600) speedScore -= 16;
  else if (ttfbMs > 300) speedScore -= 6;

  if (blockingScripts >= 6) speedScore -= 24;
  else if (blockingScripts >= 3) speedScore -= 14;
  else if (blockingScripts >= 1) speedScore -= 6;

  if (stylesheetsInHead >= 8) speedScore -= 18;
  else if (stylesheetsInHead >= 4) speedScore -= 10;
  else if (stylesheetsInHead >= 2) speedScore -= 4;

  if (htmlKb > 220) speedScore -= 14;
  else if (htmlKb > 120) speedScore -= 7;

  if (eagerImages >= 8) speedScore -= 10;
  else if (eagerImages >= 4) speedScore -= 5;

  speedScore = Math.max(12, Math.min(100, speedScore));

  // SEO & conversion hygiene score (0-100)
  let seoScore = 0;
  if (hasHttps) seoScore += 15;
  if (hasViewport) seoScore += 15;
  if (titleLen >= 15 && titleLen <= 75) seoScore += 15;
  else if (titleLen > 0) seoScore += 8;
  if (hasMetaDesc) seoScore += 15;
  if (hasCanonical) seoScore += 10;
  if (hasH1) seoScore += 10;
  if (hasSchema) seoScore += 12;
  if (hasOgImage) seoScore += 5;
  if (hasHsts) seoScore += 3;
  seoScore = Math.max(10, Math.min(100, seoScore));

  const overallScore = Math.round(speedScore * 0.62 + seoScore * 0.38);

  const issues: string[] = [];
  if (ttfbMs > 600) {
    issues.push(`Slow server response (${ttfbMs} ms TTFB) — mobile visitors abandon before the page renders.`);
  }
  if (blockingAssets >= 4) {
    issues.push(`${blockingAssets} render-blocking scripts/stylesheets in <head> delaying First Paint.`);
  }
  if (htmlKb > 140) {
    issues.push(`Heavy initial HTML payload (${htmlKb} KB) increases Google Ads bounce rate on 4G/5G.`);
  }
  if (!hasSchema) {
    issues.push('Missing Schema.org JSON-LD structured data — weaker Google Local & AI search visibility.');
  }
  if (!hasMetaDesc) {
    issues.push('Missing or short meta description — lowers Google Search click-through rate (CTR).');
  }
  if (!hasCanonical) {
    issues.push('Missing canonical link tag — risk of duplicate URL indexation.');
  }
  if (!hasH1) {
    issues.push('No primary <h1> heading detected on the landing page.');
  }
  if (!hasHttps) {
    issues.push('Site did not resolve over HTTPS — browsers show security warnings.');
  }
  if (eagerImages >= 5) {
    issues.push(`${eagerImages} images loaded without lazy-loading — wastes mobile bandwidth.`);
  }
  if (issues.length === 0) {
    issues.push('Strong baseline hygiene — manual CRO & funnel teardown can still uncover lead-form & Ads ROI gains.');
  }

  return jsonResponse(request, {
    ok: true,
    url: finalUrl,
    host: target.hostname,
    status: upstream.status,
    ttfbMs,
    htmlKb,
    platform,
    blockingAssets,
    blockingScripts,
    stylesheetsInHead,
    eagerImages,
    speedScore,
    seoScore,
    overallScore,
    checks: {
      https: hasHttps,
      hsts: hasHsts,
      viewport: hasViewport,
      title: titleLen > 0,
      metaDesc: hasMetaDesc,
      canonical: hasCanonical,
      h1: hasH1,
      schema: hasSchema,
      ogImage: hasOgImage,
    },
    issues: issues.slice(0, 5),
  });
}

function buildMimeMessage(params: {
  refCode: string;
  toEmail: string;
  name: string;
  email: string;
  subject: string;
  bodyText: string;
  attachment?: { filename: string; contentType: string; bytes: Uint8Array } | null;
}): string {
  const boundary = `dw_bound_${params.refCode}_${Date.now()}`;
  const safeName = sanitizeHeaderValue(params.name).replace(/"/g, '');
  const safeEmail = sanitizeHeaderValue(params.email);
  const safeSubject = sanitizeHeaderValue(params.subject);

  const baseHeaders = [
    `From: Digital World AU <${FROM_EMAIL}>`,
    `To: ${params.toEmail}`,
    `Reply-To: "${safeName}" <${safeEmail}>`,
    `Subject: ${safeSubject}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${sanitizeHeaderValue(params.refCode)}.${Date.now()}@digitalworldau.com>`,
    'MIME-Version: 1.0',
  ];

  if (!params.attachment) {
    return [
      ...baseHeaders,
      'Content-Type: text/plain; charset=utf-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      params.bodyText.replace(/\r?\n/g, '\r\n'),
      '',
    ].join('\r\n');
  }

  const safeFileName = sanitizeHeaderValue(params.attachment.filename).replace(/"/g, '');
  const safeMime = sanitizeHeaderValue(params.attachment.contentType || 'application/octet-stream');
  const b64Body = bytesToBase64Lines(params.attachment.bytes);

  return [
    ...baseHeaders,
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    params.bodyText.replace(/\r?\n/g, '\r\n'),
    '',
    `--${boundary}`,
    `Content-Type: ${safeMime}; name="${safeFileName}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${safeFileName}"`,
    '',
    b64Body,
    '',
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

async function sendClientAutoResponder(
  env: Env,
  params: {
    refCode: string;
    name: string;
    email: string;
    scopes: string;
    auditWebsite?: string;
    bookedSlot?: string;
  }
): Promise<boolean> {
  if (!env.RESEND_API_KEY || !params.email) return false;
  const isAudit = params.scopes.toLowerCase().includes('audit');
  const subject = isAudit
    ? `[${params.refCode}] Your Free 48-Hour Website Audit is Queued — Digital World AU`
    : `[${params.refCode}] We Received Your Request — Digital World AU`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a; line-height: 1.6;">
      <h2 style="margin: 0 0 12px; color: #016ad4;">Digital World AU — Request Confirmed</h2>
      <p>Hi ${escapeHtml(params.name)},</p>
      <p>Thanks for reaching out. Your request (<strong>${escapeHtml(params.scopes)}</strong>) has been logged under reference <code>${escapeHtml(params.refCode)}</code>.</p>
      ${params.auditWebsite ? `<p><strong>Website under review:</strong> ${escapeHtml(params.auditWebsite)}</p>` : ''}
      ${params.bookedSlot ? `<p><strong>Requested 15-min call slot:</strong> ${escapeHtml(params.bookedSlot)}</p>` : ''}
      <p><strong>What happens next:</strong></p>
      <ul>
        <li>Our Melbourne client desk and senior engineering leads review your submission personally.</li>
        <li>${isAudit ? 'Within 48 hours, you will receive your prioritised PDF roadmap covering mobile speed, UX friction, and Google SEO/Ads leaks.' : 'Within 1 business day (often overnight AEST), you will receive a clear fixed-scope AUD proposal and timeline.'}</li>
      </ul>
      <p>
        Preview a sample 48h audit report: <a href="https://digitalworldau.com/docs/Digital-World-AU-48h-Website-Audit-Template.pdf">View Sample Audit PDF</a><br/>
        Need an urgent chat? Call our Melbourne Desk on <strong>+61 423 269 586</strong> or reply directly to this email.
      </p>
      <p style="font-size: 12px; color: #64748b; margin-top: 24px;">Digital World AU • Melbourne &amp; Sydney Client Desk + EU Engineering HQ • digitalworldau.com</p>
    </div>
  `.trim();

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `Digital World AU <${FROM_EMAIL}>`,
        to: [params.email],
        reply_to: FROM_EMAIL,
        subject,
        html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    try {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders(request) });
      }
      const pathname = new URL(request.url).pathname;
      if (pathname.startsWith('/api/scan')) {
        return await handleLiveScan(request);
      }
      return await handleInquiry(request, env, ctx);
    } catch (err) {
      return jsonResponse(
        request,
        { ok: false, error: err instanceof Error ? err.message : String(err) },
        500
      );
    }
  },
};

async function handleInquiry(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method === 'GET') {
    return jsonResponse(request, {
      ok: true,
      service: 'digitalworldau-leads',
      status: 'healthy',
      endpoints: ['/api/inquiry', '/api/scan'],
    });
  }
  if (request.method !== 'POST') {
    return jsonResponse(request, { ok: false, error: 'Method not allowed' }, 405);
  }

  const contentType = request.headers.get('content-type') || '';
  let refCode = '';
  let name = '';
  let email = '';
  let phone = '';
  let scopes = '';
  let currency = 'AUD';
  let budget = '';
  let message = '';
  let auditWebsite = '';
  let bookedSlot = '';
  let selectedTemplate = '';
  let pageUrl = '';
  let honeypot = '';
  let attachment: { filename: string; contentType: string; bytes: Uint8Array } | null = null;

  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    refCode = String(form.get('refCode') || '').trim();
    name = String(form.get('name') || '').trim();
    email = String(form.get('email') || '').trim();
    phone = String(form.get('phone') || '').trim();
    scopes = String(form.get('scopes') || '').trim();
    currency = String(form.get('currency') || 'AUD').trim();
    budget = String(form.get('budget') || '').trim();
    message = String(form.get('message') || '').trim();
    auditWebsite = String(form.get('auditWebsite') || '').trim();
    bookedSlot = String(form.get('bookedSlot') || '').trim();
    selectedTemplate = String(form.get('selectedTemplate') || '').trim();
    pageUrl = String(form.get('pageUrl') || '').trim();
    honeypot = String(form.get('dw_hp_trap') || '').trim();

    const maybeFile = form.get('attachment');
    if (maybeFile && typeof maybeFile !== 'string' && maybeFile.size > 0) {
      if (maybeFile.size > MAX_FILE_BYTES) {
        return jsonResponse(request, { ok: false, error: 'Attachment exceeds 10MB limit' }, 400);
      }
      const buf = new Uint8Array(await maybeFile.arrayBuffer());
      if (!hasAllowedMagicBytes(buf)) {
        return jsonResponse(request, { ok: false, error: 'Unsupported attachment signature' }, 400);
      }
      attachment = {
        filename: maybeFile.name || 'brief-attachment',
        contentType: maybeFile.type || 'application/octet-stream',
        bytes: buf,
      };
    }
  } else if (contentType.includes('application/json')) {
    const data = (await request.json()) as Record<string, unknown>;
    refCode = String(data.refCode || '').trim();
    name = String(data.name || '').trim();
    email = String(data.email || '').trim();
    phone = String(data.phone || '').trim();
    scopes = String(data.scopes || '').trim();
    currency = String(data.currency || 'AUD').trim();
    budget = String(data.budget || '').trim();
    message = String(data.message || '').trim();
    auditWebsite = String(data.auditWebsite || '').trim();
    bookedSlot = String(data.bookedSlot || '').trim();
    selectedTemplate = String(data.selectedTemplate || '').trim();
    pageUrl = String(data.pageUrl || '').trim();
    honeypot = String(data.dw_hp_trap || '').trim();
  } else {
    return jsonResponse(request, { ok: false, error: 'Unsupported Content-Type' }, 415);
  }

  // Silent honeypot success so bots do not retry
  if (honeypot.length > 0) {
    return jsonResponse(request, { ok: true, refCode: 'DW-BOT-FILTERED', delivered: true, stored: false });
  }

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse(request, { ok: false, error: 'Valid name and work email are required' }, 400);
  }

  if (!refCode) {
    refCode = `DW-${Date.now().toString(36).toUpperCase()}`;
  }

  const receivedAt = new Date().toISOString();
  const country = (request.cf?.country as string) || 'unknown';
  const record = {
    refCode,
    receivedAt,
    name,
    email,
    phone,
    scopes: scopes || 'Custom Scope',
    currency,
    budget,
    auditWebsite: auditWebsite || undefined,
    bookedSlot: bookedSlot || undefined,
    selectedTemplate: selectedTemplate || undefined,
    message,
    pageUrl,
    attachment: attachment ? { filename: attachment.filename, bytes: attachment.bytes.length } : null,
    country,
  };

  const kvKey = `lead:${receivedAt}:${refCode}`;
  let stored = false;
  try {
    await env.LEADS_KV.put(kvKey, JSON.stringify(record));
    stored = true;
  } catch {
    stored = false;
  }

  const bodyText = [
    `New Digital World AU Inquiry (${refCode})`,
    `==========================================`,
    `Received: ${receivedAt}`,
    `Country: ${country}`,
    `Page URL: ${pageUrl || 'https://digitalworldau.com/'}`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || 'Not provided'}`,
    `Services: ${record.scopes}`,
    `Budget (${currency}): ${budget || 'Not specified'}`,
    selectedTemplate ? `Selected Template Style: ${selectedTemplate}` : '',
    auditWebsite ? `Audit Website URL: ${auditWebsite}` : '',
    bookedSlot ? `Requested 15-Min Call Slot (Melbourne AEST/AEDT): ${bookedSlot}` : '',
    `Attachment: ${attachment ? `${attachment.filename} (${Math.round(attachment.bytes.length / 1024)} KB)` : 'None'}`,
    ``,
    `Project Overview:`,
    message || '(No additional notes)',
  ]
    .filter((line) => line !== '')
    .join('\n');

  const recipients: Array<{
    address: string;
    mailer: { send(message: EmailMessage): Promise<void> } | undefined;
  }> = [
    { address: TO_EMAIL, mailer: env.INQUIRY_MAILER },
    { address: TO_EMAIL_CPT, mailer: env.INQUIRY_MAILER_CPT },
  ];

  const subject = `[${refCode}] New Lead: ${name} — ${record.scopes}`;
  const sendResults = await Promise.allSettled(
    recipients
      .filter((r): r is { address: string; mailer: { send(message: EmailMessage): Promise<void> } } =>
        Boolean(r.mailer)
      )
      .map(async (r) => {
        const rawMime = buildMimeMessage({
          refCode,
          toEmail: r.address,
          name,
          email,
          subject,
          bodyText,
          attachment,
        });
        const msg = new EmailMessage(FROM_EMAIL, r.address, rawMime);
        await r.mailer.send(msg);
        return r.address;
      })
  );

  const deliveredTo: string[] = [];
  const emailErrors: string[] = [];
  for (const result of sendResults) {
    if (result.status === 'fulfilled') {
      deliveredTo.push(result.value);
    } else {
      emailErrors.push(result.reason instanceof Error ? result.reason.message : 'send_email error');
    }
  }
  const delivered = deliveredTo.length > 0;
  const emailError = emailErrors.join('; ');

  let autoReplied = false;
  if (env.RESEND_API_KEY) {
    autoReplied = await sendClientAutoResponder(env, {
      refCode,
      name,
      email,
      scopes: record.scopes,
      auditWebsite: auditWebsite || undefined,
      bookedSlot: bookedSlot || undefined,
    });
  }

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    const tgLines = [
      `🚀 <b>Digital World AU Lead (${escapeHtml(refCode)})</b>`,
      `<b>Country:</b> ${escapeHtml(country)}`,
      `<b>Name:</b> ${escapeHtml(name)}`,
      `<b>Email:</b> ${escapeHtml(email)}`,
      `<b>Phone:</b> ${escapeHtml(phone || '—')}`,
      `<b>Scopes:</b> ${escapeHtml(record.scopes)}`,
      `<b>Budget:</b> ${escapeHtml(budget || 'Flexible')} (${escapeHtml(currency)})`,
      auditWebsite ? `<b>Audit URL:</b> ${escapeHtml(auditWebsite)}` : '',
      bookedSlot ? `<b>Call Slot:</b> ${escapeHtml(bookedSlot)}` : '',
      selectedTemplate ? `<b>Template:</b> ${escapeHtml(selectedTemplate)}` : '',
      attachment ? `<b>File:</b> ${escapeHtml(attachment.filename)}` : '',
      message ? `\n${escapeHtml(message.slice(0, 450))}` : '',
    ].filter(Boolean);

    ctx.waitUntil(
      fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: tgLines.join('\n'),
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      }).catch(() => {})
    );
  }

  return jsonResponse(request, {
    ok: stored || delivered,
    refCode,
    stored,
    delivered,
    deliveredTo,
    autoReplied,
    emailError: emailError || undefined,
  });
}
