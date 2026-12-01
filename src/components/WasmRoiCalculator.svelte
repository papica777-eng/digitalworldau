<script lang="ts">
  import { onMount } from 'svelte';
  import { estimateAuditScore, projectMonthlyRoiCents } from '../lib/wasm';

  let monthlyVisitors = $state(25000);
  let currentConvPct = $state(1.4);
  let convLiftPct = $state(1.1);
  let aovAmount = $state(400);

  interface LiveScan {
    ok: boolean;
    url: string;
    host: string;
    ttfbMs: number;
    htmlKb: number;
    platform: string;
    blockingAssets: number;
    speedScore: number;
    seoScore: number;
    overallScore: number;
    issues: string[];
  }

  let speedVideoEl: HTMLVideoElement | undefined = $state();
  let speedMuted = $state(true);
  let scanUrlInput = $state('');
  let scanBusy = $state(false);
  let scanErr = $state('');
  let liveScan = $state<LiveScan | null>(null);

  async function runLiveSiteScan(e: SubmitEvent) {
    e.preventDefault();
    scanErr = '';
    const trimmed = scanUrlInput.trim();
    if (!trimmed) {
      scanErr = 'Enter a domain like yourbusiness.com.au';
      return;
    }
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    scanBusy = true;
    try {
      const isProdDomain =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'digitalworldau.com' ||
          window.location.hostname === 'www.digitalworldau.com');
      const apiBase = isProdDomain ? '' : 'https://digitalworldau.com';
      const res = await fetch(`${apiBase}/api/scan?url=${encodeURIComponent(normalized)}`);
      const data = (await res.json()) as LiveScan & { error?: string };
      if (!res.ok || !data.ok) {
        scanErr = data.error || 'Unable to reach that website right now.';
        return;
      }
      liveScan = data;
      legacyScore = data.overallScore;
    } catch {
      scanErr = 'Live edge check unavailable — claim your free manual 48-hour audit below.';
    } finally {
      scanBusy = false;
    }
  }

  function sendScannedUrlToAudit() {
    if (!liveScan || typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('dw:preset-audit-url', { detail: { url: liveScan.url } }));
  }

  function toggleSpeedSound() {
    if (!speedVideoEl) return;
    speedMuted = !speedMuted;
    speedVideoEl.muted = speedMuted;
    if (!speedMuted) {
      speedVideoEl.play().catch(() => {});
    }
  }

  onMount(() => {
    let obs: IntersectionObserver | undefined;
    if (speedVideoEl && typeof IntersectionObserver !== 'undefined') {
      obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            speedVideoEl?.play().catch(() => {});
          } else {
            speedVideoEl?.pause();
          }
        },
        { threshold: 0.25 }
      );
      obs.observe(speedVideoEl);
    }
    return () => obs?.disconnect();
  });

  function computeRoiCentsSync(visitors: number, convBps: number, aovCents: number): number {
    if (visitors <= 0 || convBps <= 0 || aovCents <= 0) return 0;
    return Math.floor((visitors * convBps * aovCents + 5000) / 10000);
  }

  let baselineRevCents = $state(computeRoiCentsSync(25000, 140, 40000));
  let projectedRevCents = $state(computeRoiCentsSync(25000, 250, 40000));
  let legacyScore = $state(35);
  let modernScore = $state(100);

  function formatMoney(cents: number): string {
    const val = Math.round(cents / 100);
    return `A$${val.toLocaleString('en-AU')}`;
  }

  let displayAovCents = $derived(Math.round(aovAmount * 100));

  let monthlyLiftCents = $derived(Math.max(0, projectedRevCents - baselineRevCents));
  let annualLiftCents = $derived(monthlyLiftCents * 12);

  $effect(() => {
    const vis = monthlyVisitors;
    const baseBps = Math.round(currentConvPct * 100);
    const nextBps = Math.round((currentConvPct + convLiftPct) * 100);
    const aov = displayAovCents;

    baselineRevCents = computeRoiCentsSync(vis, baseBps, aov);
    projectedRevCents = computeRoiCentsSync(vis, nextBps, aov);

    let cancelled = false;
    void (async () => {
      const [bRev, pRev, lScore, mScore] = await Promise.all([
        projectMonthlyRoiCents(vis, baseBps, aov),
        projectMonthlyRoiCents(vis, nextBps, aov),
        estimateAuditScore(4200, 240, 5),
        estimateAuditScore(600, 10, 10),
      ]);
      if (cancelled) return;
      baselineRevCents = bRev;
      projectedRevCents = pRev;
      if (!liveScan) {
        legacyScore = lScore;
      }
      modernScore = mScore;
    })();

    return () => {
      cancelled = true;
    };
  });
</script>

<section class="section roi-section" id="roi-calculator" aria-labelledby="roi-heading">
  <div class="container">
    <div class="section-header" data-reveal>
      <span class="eyebrow">Interactive Revenue Estimator</span>
      <h2 class="section-title" id="roi-heading">
        Calculate your <em class="serif-accent">conversion &amp; speed upside.</em>
      </h2>
      <p class="section-lead">
        Estimate how much additional revenue your Australian business can unlock by upgrading from a slow template website to a sub-second, conversion-focused build.
      </p>
    </div>

    <div class="roi-grid" data-reveal>
      <div class="roi-controls" data-glow-card>
        <div class="slider-group">
          <div class="slider-head">
            <label for="roi-visitors">Monthly Website Visitors</label>
            <strong class="mono-val">{monthlyVisitors.toLocaleString('en-AU')} / mo</strong>
          </div>
          <input
            id="roi-visitors"
            type="range"
            min="5000"
            max="200000"
            step="2500"
            bind:value={monthlyVisitors}
          />
          <div class="slider-scale"><span>5,000</span><span>100,000</span><span>200,000</span></div>
        </div>

        <div class="slider-group">
          <div class="slider-head">
            <label for="roi-conv">Current Conversion Rate &amp; Target Lift</label>
            <strong class="mono-val">{currentConvPct.toFixed(1)}% &rarr; {(currentConvPct + convLiftPct).toFixed(1)}%</strong>
          </div>
          <div class="dual-sliders">
            <label class="mini-field">
              <span>Current ({currentConvPct.toFixed(1)}%)</span>
              <input type="range" min="0.5" max="4.0" step="0.1" bind:value={currentConvPct} />
            </label>
            <label class="mini-field">
              <span>Projected Lift (+{convLiftPct.toFixed(1)}%)</span>
              <input type="range" min="0.4" max="2.5" step="0.1" bind:value={convLiftPct} />
            </label>
          </div>
        </div>

        <div class="slider-group">
          <div class="slider-head">
            <label for="roi-aov">Average Order / Client Value (AUD)</label>
            <strong class="mono-val">{formatMoney(displayAovCents)}</strong>
          </div>
          <input
            id="roi-aov"
            type="range"
            min="100"
            max="3000"
            step="25"
            bind:value={aovAmount}
          />
          <div class="slider-scale">
            <span>{formatMoney(10000)}</span>
            <span>{formatMoney(150000)}</span>
            <span>{formatMoney(300000)}</span>
          </div>
        </div>
      </div>

      <div class="beam-frame">
        <div class="roi-telemetry" data-glow-card>
          <div class="telemetry-top">
            <span class="tag">Live AUD Projection</span>
            <span class="live-chip">● Instant Estimate</span>
          </div>

          <div class="kpi-pair">
            <div class="kpi-box kpi-box--accent">
              <span>Projected Monthly Revenue Lift</span>
              <strong>+{formatMoney(monthlyLiftCents)}</strong>
              <small>Baseline: {formatMoney(baselineRevCents)} &rarr; {formatMoney(projectedRevCents)}</small>
            </div>
            <div class="kpi-box">
              <span>Annual Compounding Impact</span>
              <strong>+{formatMoney(annualLiftCents)}</strong>
              <small>12-month revenue upside from UX &amp; speed</small>
            </div>
          </div>

          <!-- Live Real-Time Website Diagnostic Scanner -->
          <div class="live-scan-box">
            <div class="live-scan-head">
              <strong>Test Your Real Website Speed (Live)</strong>
              <span>Instant Edge Telemetry</span>
            </div>
            <form class="live-scan-form" onsubmit={runLiveSiteScan} novalidate>
              <label class="sr-only" for="live-scan-url">Enter your website URL</label>
              <input
                id="live-scan-url"
                type="text"
                inputmode="url"
                placeholder="yourbusiness.com.au"
                bind:value={scanUrlInput}
              />
              <button type="submit" disabled={scanBusy}>
                {scanBusy ? 'Scanning…' : 'Scan Live →'}
              </button>
            </form>
            {#if scanErr}
              <p class="scan-err" role="alert">{scanErr}</p>
            {/if}
            {#if liveScan}
              <div class="scan-readout">
                <div class="scan-pills">
                  <span>TTFB: <strong>{liveScan.ttfbMs} ms</strong></span>
                  <span>HTML: <strong>{liveScan.htmlKb} KB</strong></span>
                  <span>Stack: <strong>{liveScan.platform}</strong></span>
                  <span>Blocking: <strong>{liveScan.blockingAssets}</strong></span>
                </div>
                {#if liveScan.issues.length > 0}
                  <p class="scan-leak">⚠ {liveScan.issues[0]}</p>
                {/if}
              </div>
            {/if}
          </div>

          <div class="vitals-compare" aria-label="Before and after PageSpeed comparison">
            <div class="vital-row">
              <div class="vital-meta">
                <span>
                  {liveScan
                    ? `Your Site Now (${liveScan.host} • ${liveScan.ttfbMs}ms TTFB)`
                    : 'Legacy Template Bloat (Before • 4.2s Load)'}
                </span>
                <strong class="vital-legacy">{legacyScore} / 100</strong>
              </div>
              <div class="vital-track">
                <div class="vital-fill vital-fill--legacy" style={`width: ${legacyScore}%`}></div>
              </div>
            </div>

            <div class="vital-row">
              <div class="vital-meta">
                <span>Digital World AU High-Speed Site (After • 0.6s Load)</span>
                <strong class="vital-modern">{modernScore} / 100</strong>
              </div>
              <div class="vital-track">
                <div class="vital-fill vital-fill--modern" style={`width: ${modernScore}%`}></div>
              </div>
            </div>
          </div>

          <!-- Live Speed Comparison Video Demonstration -->
          <div class="vital-video-card" data-glow-card>
            <div class="vital-video-header">
              <span class="vital-video-badge">
                <span class="live-pulse" aria-hidden="true"></span>
                Live Audit Demonstration
              </span>
              <span class="vital-video-caption">35/100 &rarr; 100/100 PageSpeed</span>
            </div>

            <div class="vital-video-wrapper">
              <video
                bind:this={speedVideoEl}
                src="/videos/ad-speed.mp4"
                poster="/media/ads/ad-speed.webp"
                autoplay
                muted={speedMuted}
                loop
                playsinline
                preload="none"
                aria-label="Before and after load speed comparison video"
              >
                <source src="/videos/ad-speed.webm" type="video/webm" />
                <source src="/videos/ad-speed.mp4" type="video/mp4" />
              </video>

              <button
                type="button"
                class="vital-sound-btn"
                onclick={toggleSpeedSound}
                aria-label={speedMuted ? 'Turn on sound' : 'Mute sound'}
                title={speedMuted ? 'Turn on sound' : 'Mute sound'}
              >
                {#if speedMuted}
                  <span>🔇 Tap for sound</span>
                {:else}
                  <span>🔊 Sound On</span>
                {/if}
              </button>
            </div>
          </div>

          {#if liveScan}
            <button type="button" class="btn btn-primary roi-cta" onclick={sendScannedUrlToAudit}>
              Fix {liveScan.host} ({liveScan.overallScore}/100 → 95+) — Free 48h Audit &rarr;
            </button>
          {:else}
            <a href="#contact" data-preset-audit class="btn btn-primary roi-cta">
              Get Free 48-Hour Speed &amp; Conversion Audit &rarr;
            </a>
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<style lang="scss">
  @use '../styles/tokens' as *;
  @use '../styles/mixins' as *;

  .roi-grid {
    display: grid;
    gap: 2rem;
    align-items: stretch;

    @include respond-up(lg) {
      grid-template-columns: 1fr 1fr;
      gap: 2.25rem;
    }
  }

  .roi-controls {
    @include interactive-card;
    padding: clamp(1.5rem, 3vw, 2.25rem);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.75rem;
  }

  .slider-group {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;

    input[type='range'] {
      width: 100%;
      accent-color: $accent-cobalt;
      cursor: pointer;
    }
  }

  .slider-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;

    label {
      font-size: 0.92rem;
      font-weight: 700;
      color: $text-primary;
    }
  }

  .mono-val {
    font-family: $font-mono;
    font-size: 0.88rem;
    color: $accent-blue-light;
  }

  .slider-scale {
    display: flex;
    justify-content: space-between;
    font-family: $font-mono;
    font-size: 0.7rem;
    color: $text-muted;
  }

  .dual-sliders {
    display: grid;
    gap: 1rem;
    grid-template-columns: 1fr;

    @include respond-up(sm) {
      grid-template-columns: 1fr 1fr;
    }
  }

  .mini-field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;

    span {
      font-size: 0.76rem;
      color: $text-secondary;
      font-family: $font-mono;
    }
  }

  .roi-telemetry {
    @include glass-surface(true);
    @include agma-border(36px, 2);
    border-radius: 36px;
    padding: clamp(1.5rem, 3vw, 2.25rem);
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.45rem;
  }

  .telemetry-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .live-chip {
    font-family: $font-mono;
    font-size: 0.74rem;
    color: $accent-blue-light;
    font-weight: 700;
  }

  .kpi-pair {
    display: grid;
    gap: 1rem;
    grid-template-columns: 1fr;

    @include respond-up(sm) {
      grid-template-columns: 1fr 1fr;
    }
  }

  .kpi-box {
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid $border-subtle;
    border-radius: $radius-md;
    padding: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;

    &--accent {
      border-color: rgba(1, 106, 212, 0.45);
      background: rgba(1, 106, 212, 0.1);
    }

    span {
      font-size: 0.76rem;
      color: $text-secondary;
    }

    strong {
      font-family: $font-display;
      font-size: clamp(1.35rem, 2.3vw, 1.8rem);
      font-weight: 500;
      letter-spacing: -0.025em;
      color: #ffffff;
    }

    small {
      font-family: $font-mono;
      font-size: 0.7rem;
      color: $text-muted;
    }
  }

  .vitals-compare {
    display: grid;
    gap: 0.9rem;
    padding: 1rem 1.1rem;
    border-radius: $radius-md;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid $border-subtle;
  }

  .vital-row {
    display: grid;
    gap: 0.45rem;
  }

  .vital-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.8rem;
    color: $text-secondary;
  }

  .vital-legacy {
    font-family: $font-mono;
    color: $accent-rose;
  }

  .vital-modern {
    font-family: $font-mono;
    color: $accent-blue-light;
  }

  .vital-track {
    height: 8px;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.08);
    overflow: hidden;
  }

  .vital-fill {
    height: 100%;
    border-radius: $radius-pill;
    transition: width 500ms cubic-bezier(0.22, 1, 0.36, 1);

    &--legacy {
      background: linear-gradient(90deg, #fb7185, #f59e0b);
    }

    &--modern {
      background: linear-gradient(90deg, #016ad4, #38bdf8, #84b5e6);
    }
  }

  .vital-video-card {
    border-radius: 14px;
    background: rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.1);
    overflow: hidden;
    padding: 0.65rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-block: 0.25rem 0.5rem;
    transition: border-color $transition-fast, box-shadow $transition-fast;

    &:hover {
      border-color: rgba(132, 181, 230, 0.35);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
    }
  }

  .vital-video-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding-inline: 0.25rem;
  }

  .vital-video-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.72rem;
    font-weight: 500;
    color: #ffffff;
    font-family: $font-mono;
  }

  .live-pulse {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 6px #10b981;
  }

  .vital-video-caption {
    font-size: 0.74rem;
    color: $accent-blue-light;
    font-family: $font-mono;
    font-weight: 600;
  }

  .vital-video-wrapper {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    max-height: 220px;
    border-radius: 10px;
    overflow: hidden;
    background: #000000;

    video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  .vital-sound-btn {
    position: absolute;
    bottom: 8px;
    right: 8px;
    z-index: 5;
    padding: 0.3rem 0.55rem;
    border-radius: $radius-pill;
    background: rgba(11, 15, 26, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: #ffffff;
    font-family: $font-mono;
    font-size: 0.68rem;
    font-weight: 500;
    cursor: pointer;
    transition: background $transition-fast, transform $transition-fast;

    &:hover {
      background: rgba(1, 106, 212, 0.8);
      transform: scale(1.04);
    }
  }

  .roi-cta {
    width: 100%;
  }

  .live-scan-box {
    padding: 0.95rem 1.05rem;
    border-radius: $radius-md;
    background: rgba(1, 106, 212, 0.1);
    border: 1px solid rgba(132, 181, 230, 0.34);
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .live-scan-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;

    strong {
      font-size: 0.84rem;
      color: #ffffff;
    }

    span {
      font-family: $font-mono;
      font-size: 0.68rem;
      color: $accent-emerald;
    }
  }

  .live-scan-form {
    display: flex;
    gap: 0.5rem;

    input {
      flex: 1;
      min-width: 0;
      padding: 0.62rem 0.85rem;
      border-radius: 10px;
      background: rgba(6, 9, 18, 0.82);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #ffffff;
      font-size: 0.84rem;
      outline: none;

      &:focus {
        border-color: $accent-blue-light;
      }
    }

    button {
      padding: 0.62rem 1rem;
      border-radius: 10px;
      border: none;
      background: $accent-cobalt;
      color: #ffffff;
      font-family: $font-mono;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: background $transition-fast;

      &:hover:not(:disabled) {
        background: #0b7ae8;
      }

      &:disabled {
        opacity: 0.65;
        cursor: wait;
      }
    }
  }

  .scan-err {
    margin: 0;
    font-size: 0.76rem;
    color: #fda4af;
  }

  .scan-readout {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .scan-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    font-family: $font-mono;
    font-size: 0.7rem;
    color: $text-secondary;

    span {
      padding: 0.22rem 0.55rem;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    strong {
      color: #ffffff;
    }
  }

  .scan-leak {
    margin: 0;
    font-size: 0.76rem;
    color: #fecdd3;
    line-height: 1.45;
  }
</style>
