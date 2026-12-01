<script lang="ts">
  import { generateInquiryRef } from '../lib/wasm';

  interface ScanResult {
    ok: boolean;
    url: string;
    host: string;
    ttfbMs: number;
    htmlKb: number;
    overallScore: number;
    speedScore: number;
    seoScore: number;
    platform: string;
    blockingAssets: number;
    issues: string[];
  }

  let siteUrl = $state('');
  let email = $state('');
  let hpTrap = $state('');
  let errorMsg = $state('');
  let submitting = $state(false);
  let submittedRef = $state('');
  let submittedHost = $state('');
  let scanData = $state<ScanResult | null>(null);
  let scanLoading = $state(false);
  let deliveredOk = $state(false);

  function normalizeUrl(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    errorMsg = '';

    const normalized = normalizeUrl(siteUrl);
    if (!normalized || !/^https?:\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(normalized)) {
      errorMsg = 'Enter a valid website address (e.g. yourbusiness.com.au).';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errorMsg = 'Enter your email address so we can send the 48-hour audit PDF.';
      return;
    }

    submitting = true;
    scanLoading = true;
    scanData = null;

    try {
      const host = normalized.replace(/^https?:\/\//i, '').split('/')[0] || 'your-site';
      submittedHost = host;
      const refCode = await generateInquiryRef(`Website Audit (${host})`, email.trim(), 1);

      const fd = new FormData();
      fd.set('refCode', refCode);
      fd.set('name', `Website Audit (${host})`);
      fd.set('email', email.trim());
      fd.set('phone', '');
      fd.set('scopes', 'Free 48-Hour Website Audit');
      fd.set('currency', 'AUD');
      fd.set('budget', 'Complimentary (A$0)');
      fd.set('auditWebsite', normalized);
      fd.set('message', `Hero Express 48-Hour Website Audit requested for: ${normalized}`);
      fd.set('dw_hp_trap', hpTrap);
      if (typeof window !== 'undefined') {
        fd.set('pageUrl', window.location.href);
      }

      const isProdDomain =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'digitalworldau.com' ||
          window.location.hostname === 'www.digitalworldau.com');
      const apiBase = isProdDomain ? '' : 'https://digitalworldau.com';
      const [inquiryOutcome, scanOutcome] = await Promise.allSettled([
        fetch(`${apiBase}/api/inquiry`, { method: 'POST', body: fd }).then((r) => r.json()),
        fetch(`${apiBase}/api/scan?url=${encodeURIComponent(normalized)}`).then((r) =>
          r.ok ? r.json() : null
        ),
      ]);

      if (inquiryOutcome.status === 'fulfilled' && inquiryOutcome.value?.ok) {
        const val = inquiryOutcome.value as { refCode?: string; delivered?: boolean; stored?: boolean };
        submittedRef = val.refCode || refCode;
        deliveredOk = Boolean(val.delivered || val.stored);
      } else {
        submittedRef = refCode;
        deliveredOk = false;
      }

      if (scanOutcome.status === 'fulfilled' && scanOutcome.value?.ok) {
        scanData = scanOutcome.value as ScanResult;
      }

      // Fire GTM / Google Ads conversion event
      const w = window as unknown as {
        gtag?: (...args: unknown[]) => void;
        dataLayer?: Record<string, unknown>[];
        __dwTracking?: { gadsId?: string; leadLabel?: string };
      };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({
        event: 'lead_form_submit',
        lead_type: 'Free 48-Hour Website Audit (Hero Express)',
        estimated_budget: 'Complimentary (A$0)',
        currency: 'AUD',
        user_data: { email: email.trim().toLowerCase() },
      });
      if (typeof w.gtag === 'function') {
        w.gtag('set', 'user_data', { email: email.trim().toLowerCase() });
        w.gtag('event', 'generate_lead', {
          currency: 'AUD',
          event_label: 'Hero Express 48h Audit',
        });
        const gadsId = w.__dwTracking?.gadsId || 'AW-18599905732';
        const leadLabel = w.__dwTracking?.leadLabel || 'TGW8CObs6sAdEMSTkKVF';
        if (gadsId && leadLabel) {
          w.gtag('event', 'conversion', {
            send_to: `${gadsId}/${leadLabel}`,
            value: 1.0,
            currency: 'AUD',
          });
        }
      }
    } finally {
      submitting = false;
      scanLoading = false;
    }
  }
</script>

<div class="hero-audit-shell">
  {#if submittedRef}
    <div class="hero-audit-result" role="status">
      <div class="result-top">
        <span class="result-badge">
          <span class="dot" aria-hidden="true"></span>
          Audit Queued • Ref {submittedRef}
        </span>
        <button
          type="button"
          class="result-reset"
          onclick={() => {
            submittedRef = '';
            scanData = null;
            siteUrl = '';
          }}
        >
          Scan another URL
        </button>
      </div>

      <p class="result-copy">
        Your full 48-hour manual speed, UX &amp; SEO roadmap for <strong>{submittedHost}</strong> will be emailed to <strong>{email}</strong>.
      </p>

      {#if scanData}
        <div class="live-snapshot">
          <div class="snap-metric">
            <span>Live Readiness</span>
            <strong class:warn={scanData.overallScore < 75} class:good={scanData.overallScore >= 75}>
              {scanData.overallScore} / 100
            </strong>
          </div>
          <div class="snap-metric">
            <span>Server TTFB</span>
            <strong>{scanData.ttfbMs} ms</strong>
          </div>
          <div class="snap-metric">
            <span>Platform</span>
            <strong>{scanData.platform}</strong>
          </div>
          <div class="snap-metric">
            <span>Blocking Assets</span>
            <strong>{scanData.blockingAssets}</strong>
          </div>
        </div>
        {#if scanData.issues.length > 0}
          <ul class="snap-issues">
            {#each scanData.issues.slice(0, 3) as issue}
              <li>⚠ {issue}</li>
            {/each}
          </ul>
        {/if}
      {:else if scanLoading}
        <p class="scan-note">Running instant edge telemetry check…</p>
      {/if}

      <div class="result-actions">
        <a
          href={`https://wa.me/61423269586?text=${encodeURIComponent(`Hi Digital World AU, I just requested a 48h audit for ${submittedHost} (Ref: ${submittedRef}).`)}`}
          target="_blank"
          rel="noopener"
          class="res-btn res-btn--primary"
        >
          Fast-Track via WhatsApp AU ↗
        </a>
        <a href="#contact" data-preset-call class="res-btn res-btn--ghost">
          Book 15-Min Review Call →
        </a>
        {#if !deliveredOk}
          <a
            href={`mailto:hello@digitalworldau.com?subject=${encodeURIComponent(`[${submittedRef}] Free 48h Audit — ${submittedHost}`)}&body=${encodeURIComponent(`Website: ${siteUrl}\nEmail: ${email}`)}`}
            class="res-btn res-btn--ghost"
          >
            Send Backup Email ↗
          </a>
        {/if}
      </div>
    </div>
  {:else}
    <form class="hero-audit-bar" onsubmit={onSubmit} novalidate aria-label="Express Free 48-Hour Website Audit">
      <input
        type="text"
        name="dw_hp_trap"
        tabindex="-1"
        autocomplete="new-password"
        aria-hidden="true"
        class="hp-hidden"
        bind:value={hpTrap}
      />

      <div class="bar-field">
        <label class="sr-only" for="hero-audit-url">Your Website URL</label>
        <input
          id="hero-audit-url"
          type="text"
          inputmode="url"
          placeholder="yourbusiness.com.au"
          bind:value={siteUrl}
          required
        />
      </div>

      <div class="bar-divider" aria-hidden="true"></div>

      <div class="bar-field">
        <label class="sr-only" for="hero-audit-email">Your Work Email</label>
        <input
          id="hero-audit-email"
          type="email"
          placeholder="you@company.com.au"
          bind:value={email}
          required
        />
      </div>

      <button type="submit" class="bar-submit" disabled={submitting}>
        {#if submitting}
          <span>Scanning…</span>
        {:else}
          <span>Get Free 48h Audit</span>
          <span class="submit-arrow" aria-hidden="true">→</span>
        {/if}
      </button>
    </form>

    {#if errorMsg}
      <p class="bar-error" role="alert">{errorMsg}</p>
    {:else}
      <p class="bar-micro">
        <span class="live-dot" aria-hidden="true"></span>
        Instant live speed check + manual 48-hour UX, SEO &amp; Google Ads leak report — <strong>A$0, zero obligation</strong>.
      </p>
    {/if}
  {/if}
</div>

<style lang="scss">
  @use '../styles/tokens' as *;
  @use '../styles/mixins' as *;

  .hero-audit-shell {
    width: 100%;
    max-width: 760px;
    margin: 0 auto 1.4rem;
  }

  .hp-hidden {
    position: absolute;
    left: -9999px;
    opacity: 0;
    pointer-events: none;
  }

  .hero-audit-bar {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.55rem;
    padding: 0.5rem;
    border-radius: 22px;
    background: rgba(12, 16, 28, 0.78);
    border: 1px solid rgba(132, 181, 230, 0.34);
    backdrop-filter: blur(18px) saturate(150%);
    -webkit-backdrop-filter: blur(18px) saturate(150%);
    box-shadow: 0 22px 54px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;

    @include respond-up(md) {
      grid-template-columns: 1.05fr 1px 1fr auto;
      align-items: center;
      gap: 0.4rem;
      border-radius: $radius-pill;
      padding: 0.42rem 0.42rem 0.42rem 1rem;
    }

    &:focus-within {
      border-color: rgba(56, 189, 248, 0.72);
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.55), 0 0 28px rgba(1, 106, 212, 0.32);
    }
  }

  .bar-divider {
    display: none;

    @include respond-up(md) {
      display: block;
      width: 1px;
      height: 26px;
      background: rgba(255, 255, 255, 0.14);
    }
  }

  .bar-field {
    input {
      width: 100%;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 0.8rem 0.95rem;
      color: #ffffff;
      font-family: $font-sans;
      font-size: 0.92rem;
      outline: none;

      &::placeholder {
        color: rgba(255, 255, 255, 0.48);
      }

      @include respond-up(md) {
        background: transparent;
        border: none;
        border-radius: 0;
        padding: 0.72rem 0.65rem;
      }
    }
  }

  .bar-submit {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    padding: 0.85rem 1.45rem;
    border-radius: 16px;
    border: none;
    background: linear-gradient(135deg, #016ad4 0%, #0ea5e9 100%);
    color: #ffffff;
    font-family: $font-display;
    font-size: 0.82rem;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    box-shadow: 0 10px 28px rgba(1, 106, 212, 0.45);
    transition: transform $transition-fast, box-shadow $transition-fast, filter $transition-fast;

    @include respond-up(md) {
      border-radius: $radius-pill;
    }

    &:hover:not(:disabled) {
      transform: translateY(-1px);
      filter: brightness(1.08);
      box-shadow: 0 14px 36px rgba(1, 106, 212, 0.62);
    }

    &:disabled {
      opacity: 0.7;
      cursor: wait;
    }
  }

  .bar-micro {
    margin: 0.72rem 0 0;
    font-size: 0.78rem;
    color: rgba(255, 255, 255, 0.68);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.45rem;

    strong {
      color: $accent-emerald;
      font-weight: 600;
    }
  }

  .live-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: $accent-emerald;
    box-shadow: 0 0 8px $accent-emerald;
    flex-shrink: 0;
  }

  .bar-error {
    margin: 0.65rem 0 0;
    font-size: 0.82rem;
    font-weight: 600;
    color: #fda4af;
  }

  .hero-audit-result {
    text-align: left;
    padding: 1.35rem 1.5rem;
    border-radius: 22px;
    background: rgba(10, 15, 28, 0.88);
    border: 1px solid rgba(0, 245, 160, 0.42);
    backdrop-filter: blur(18px);
    box-shadow: 0 22px 54px rgba(0, 0, 0, 0.6);
  }

  .result-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .result-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-family: $font-mono;
    font-size: 0.74rem;
    font-weight: 700;
    color: $accent-emerald;

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: $accent-emerald;
      box-shadow: 0 0 10px $accent-emerald;
    }
  }

  .result-reset {
    background: transparent;
    border: none;
    color: $accent-blue-light;
    font-family: $font-mono;
    font-size: 0.72rem;
    cursor: pointer;
    text-decoration: underline;
  }

  .result-copy {
    margin: 0 0 1rem;
    font-size: 0.9rem;
    color: #e2e8f0;
    line-height: 1.55;
  }

  .live-snapshot {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
    margin-bottom: 0.85rem;

    @include respond-up(sm) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .snap-metric {
    padding: 0.65rem 0.75rem;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.09);

    span {
      display: block;
      font-size: 0.68rem;
      color: $text-muted;
      font-family: $font-mono;
      margin-bottom: 0.2rem;
    }

    strong {
      font-family: $font-display;
      font-size: 0.94rem;
      color: #ffffff;

      &.warn {
        color: #fb7185;
      }

      &.good {
        color: $accent-emerald;
      }
    }
  }

  .snap-issues {
    margin: 0 0 1rem;
    padding: 0.75rem 0.9rem;
    list-style: none;
    border-radius: 12px;
    background: rgba(251, 113, 133, 0.08);
    border: 1px solid rgba(251, 113, 133, 0.24);
    display: grid;
    gap: 0.35rem;
    font-size: 0.8rem;
    color: #fecdd3;
  }

  .scan-note {
    font-family: $font-mono;
    font-size: 0.76rem;
    color: $accent-blue-light;
    margin: 0 0 0.85rem;
  }

  .result-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
  }

  .res-btn {
    padding: 0.6rem 1.05rem;
    border-radius: $radius-pill;
    font-size: 0.78rem;
    font-weight: 600;
    transition: transform $transition-fast, background $transition-fast;

    &--primary {
      background: #10b981;
      color: #031510;

      &:hover {
        background: #34d399;
        transform: translateY(-1px);
      }
    }

    &--ghost {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #ffffff;

      &:hover {
        background: rgba(255, 255, 255, 0.12);
      }
    }
  }
</style>
