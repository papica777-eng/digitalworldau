<script lang="ts">
  interface TimeMoment {
    id: string;
    stepNum: string;
    shortTab: string;
    title: string;
    dreamLine: string;
    oldMinutes: number;
    newSeconds: number;
    oldPain: string;
    newMagic: string;
    visualKind: 'vision' | 'parts' | 'pdf' | 'insurer' | 'xero';
    livePreviewTitle: string;
    liveRows: Array<{ label: string; value: string; tone?: 'emerald' | 'amber' | 'rose' | 'cyan' }>;
    screenshot?: string;
    screenshotAlt?: string;
    impactQuote: string;
  }

  const MOMENTS: TimeMoment[] = [
    {
      id: 'photo-to-panels',
      stepNum: '01',
      shortTab: 'Photo → Panels',
      title: 'Snap 1 Yard Photo. Get the Full Panel & Hidden-Damage List.',
      dreamLine: 'No more squinting at sun glare or manually ticking 21 body panels after closing time.',
      oldMinutes: 12,
      newSeconds: 18,
      oldPain: '12 min manually reviewing 20 phone photos, typing panels one by one & hoping you didn’t miss an ADAS sensor.',
      newMagic: '18 sec — AI erases background yard cars & paint glare, locks onto crushed panels, and flags ADAS/jig checks.',
      visualKind: 'vision',
      livePreviewTitle: '2020 Ford Ranger · Blind Yard Isolation (0.0% Glare FP)',
      screenshot: '/media/flagships/autoquote-desktop-hero.webp',
      screenshotAlt: 'AutoQuote AU 3-Zone AI Vision isolating crushed front guard on a 2020 Ford Ranger',
      liveRows: [
        { label: 'Background Yard Car & Shed', value: 'Erased (0.0% Leakage)', tone: 'cyan' },
        { label: '#1 Crushed Front Guard (FR-GUARD)', value: '86% Confirmed · Replace', tone: 'emerald' },
        { label: 'Auto-Matched Front Cluster', value: '5 Panels + ADAS Check Flagged', tone: 'amber' },
      ],
      impactQuote: 'Saves 11+ mins on every walk-in quote — before the customer even leaves the driveway.',
    },
    {
      id: 'instant-au-parts',
      stepNum: '02',
      shortTab: 'Zero Wrecker Calls',
      title: 'Stop Calling 5 Wreckers & Opening 14 eBay Tabs for Every Job.',
      dreamLine: 'Instant same-make Australian OEM pricing & live eBay AU benchmarks in one screen.',
      oldMinutes: 18,
      newSeconds: 24,
      oldPain: '18 min sitting on hold with dealerships, hunting MPNs across tabs & risking wrong-make part mistakes.',
      newMagic: '24 sec — Pulls from 7,358+ pre-indexed AU crash parts (163 makes) + live eBay Australia pricing automatically.',
      visualKind: 'parts',
      livePreviewTitle: 'Strict Same-Make AU Catalog + Live eBay AU Benchmark',
      liveRows: [
        { label: 'Ford Ranger FR-GUARD (OEM MPN)', value: 'A$485.00 · Exact Make Match', tone: 'emerald' },
        { label: 'Ford Ranger FR-BONNET + Grille', value: 'A$1,420.00 · In Stock AU', tone: 'emerald' },
        { label: 'Live eBay AU Market Delta', value: '12 Verified AU Listings Checked', tone: 'cyan' },
        { label: '42 Standard AU Labour Times', value: 'Auto-Applied @ A$110/hr', tone: 'amber' },
      ],
      impactQuote: 'Cuts parts-sourcing phone tag by up to 80% across Melbourne, Sydney & Brisbane suppliers.',
    },
    {
      id: 'pdf-overquote-audit',
      stepNum: '03',
      shortTab: '1-Click PDF Audit',
      title: 'Drop a Capricorn or Pentana PDF. Spot Inflated Lines Instantly.',
      dreamLine: 'What every independent motor assessor has dreamed of: automated line-by-line quote auditing.',
      oldMinutes: 35,
      newSeconds: 14,
      oldPain: '35 min printing 4-page supplier PDFs, highlighting lines & manually checking every RRP with a calculator.',
      newMagic: '14 sec — Drag & drop any Capricorn/Pentana PDF to benchmark every part & highlight exact AUD overquotes.',
      visualKind: 'pdf',
      livePreviewTitle: 'PDF Quote Auditor · Capricorn / Pentana DMS Parser',
      liveRows: [
        { label: 'Parsed Quote Lines', value: '19 Parts + 7 Labour Ops (1.4s)', tone: 'cyan' },
        { label: 'Flagged Overquote: LH Headlamp', value: '+A$340 above AU market median', tone: 'rose' },
        { label: 'Flagged Duplicate R&R Labour', value: '+2.4 hrs (A$264.00) overlapping', tone: 'rose' },
        { label: 'Verified Recoverable Savings', value: 'A$604.00 Saved on 1 Claim', tone: 'emerald' },
      ],
      impactQuote: 'Catching just ONE inflated claim pays for your entire PRO subscription for the month.',
    },
    {
      id: 'insurer-writeoff-guard',
      stepNum: '04',
      shortTab: 'Insurer Guard',
      title: 'Pass IAG/NRMA, Suncorp & Allianz Rules on the First Submission.',
      dreamLine: 'Zero bounced quotes, zero 5-day insurer ping-pong waiting for re-approval.',
      oldMinutes: 10,
      newSeconds: 12,
      oldPain: '10+ min double-checking write-off thresholds manually — then losing days when an insurer kicks it back.',
      newMagic: '12 sec — Deterministic AU insurer rules check 65% IAG/NRMA write-off, Suncorp & Allianz compliance live.',
      visualKind: 'insurer',
      livePreviewTitle: 'Deterministic Australian Insurer Compliance Engine',
      liveRows: [
        { label: 'IAG / NRMA 65% Total-Loss Rule', value: '31.4% of PAV · Repair Approved', tone: 'emerald' },
        { label: 'Suncorp / Allianz Blend & R&R', value: 'Adjacent Panel Blend Verified', tone: 'emerald' },
        { label: 'Integer-Cent 10% GST Audit', value: 'Ex A$7,990.62 + GST A$799.06', tone: 'cyan' },
        { label: 'Submission Risk Status', value: 'Zero Missing Mandatory Items', tone: 'emerald' },
      ],
      impactQuote: 'Faster insurer green-lights mean cars hit the spray booth days sooner — improving cashflow.',
    },
    {
      id: 'one-click-xero-merkle',
      stepNum: '05',
      shortTab: 'A4 PDF + Xero',
      title: '1-Click Court-Ready A4 Tax Invoice & Xero Australia CSV.',
      dreamLine: 'Never re-type an approved quote into Xero at 8 PM ever again.',
      oldMinutes: 15,
      newSeconds: 20,
      oldPain: '15 min re-typing line items into Xero, fixing GST rounding errors & exporting plain unverified PDFs.',
      newMagic: '20 sec — Prints white-label A4 ATO Tax Invoice with Merkle integrity stamp + ready-to-import Xero CSV.',
      visualKind: 'xero',
      livePreviewTitle: 'A4 Merkle Proof Pack + 1-Click Xero Australia CSV',
      screenshot: '/media/flagships/autoquote-merkle-preview.webp',
      screenshotAlt: 'A4 Australian collision estimate with Merkle integrity hash for 2020 Ford Ranger totalling A$8,789.68 Inc-GST',
      liveRows: [
        { label: 'Grand Total (Exact AUD Cents)', value: 'A$8,789.68 Inc-GST', tone: 'emerald' },
        { label: 'Tamper-Evident Merkle Stamp', value: 'FNV-1a Proof Embedded on A4', tone: 'cyan' },
        { label: 'Accounting Export', value: 'Xero AU CSV Ready (0 Re-Keying)', tone: 'emerald' },
      ],
      impactQuote: 'Finish every quote while the car is still warm — and actually go home on time.',
    },
  ];

  const TOTAL_OLD_MINS = MOMENTS.reduce((acc, m) => acc + m.oldMinutes, 0); // 90 min
  const TOTAL_NEW_SECS = MOMENTS.reduce((acc, m) => acc + m.newSeconds, 0); // 88 sec

  let activeIdx = $state(0);
  let autoPlay = $state(false);

  let activeMoment = $derived(MOMENTS[activeIdx]);
  let cumulativeNewSecs = $derived(
    MOMENTS.slice(0, activeIdx + 1).reduce((acc, m) => acc + m.newSeconds, 0)
  );
  let cumulativeOldMins = $derived(
    MOMENTS.slice(0, activeIdx + 1).reduce((acc, m) => acc + m.oldMinutes, 0)
  );
  let progressPct = $derived(Math.round(((activeIdx + 1) / MOMENTS.length) * 100));

  $effect(() => {
    if (!autoPlay || typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const intervalMs = reduced ? 5500 : 3800;
    const timer = window.setInterval(() => {
      activeIdx = (activeIdx + 1) % MOMENTS.length;
    }, intervalMs);
    return () => window.clearInterval(timer);
  });

  function selectStep(idx: number) {
    activeIdx = idx;
    autoPlay = false;
  }

  function formatStopwatch(totalSec: number): string {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
</script>

<section class="section moments-section" id="time-saved" aria-labelledby="aq-moments-heading">
  <div class="container">
    <div class="moments-head">
      <div class="moments-head__copy">
        <span class="eyebrow">The 5 Moments Workshops &amp; Assessors Dreamed Of</span>
        <h2 id="aq-moments-heading" class="section-title">
          90 Minutes of After-Hours Quoting Admin. Compressed Into 88 Seconds.
        </h2>
        <p class="section-lead">
          Click any step below to see the exact moments where AutoQuote AU eliminates phone tag, manual PDF checking, and late-night Xero data entry.
        </p>
      </div>

      <div class="stopwatch-summary" aria-label="Total time saved per collision quote">
        <div class="sw-col sw-col--old">
          <span>Old Manual Way</span>
          <strong>{TOTAL_OLD_MINS} min</strong>
        </div>
        <div class="sw-arrow" aria-hidden="true">→</div>
        <div class="sw-col sw-col--new">
          <span>AutoQuote AU</span>
          <strong>{TOTAL_NEW_SECS} sec</strong>
        </div>
        <button
          type="button"
          class="sw-play-btn"
          class:playing={autoPlay}
          aria-pressed={autoPlay}
          onclick={() => (autoPlay = !autoPlay)}
        >
          {autoPlay ? '❚❚ Pause Tour' : '▶ Auto-Play 5 Moments'}
        </button>
      </div>
    </div>

    <!-- Stepper Tabs -->
    <div class="moments-tabs" role="tablist" aria-label="5 time-saving AutoQuote AU workflow moments">
      {#each MOMENTS as m, idx (m.id)}
        <button
          type="button"
          role="tab"
          id={`tab-${m.id}`}
          aria-selected={activeIdx === idx}
          aria-controls={`panel-${m.id}`}
          class="moment-tab"
          class:active={activeIdx === idx}
          class:done={idx < activeIdx}
          onclick={() => selectStep(idx)}
        >
          <span class="moment-tab__top">
            <span class="moment-tab__num">{m.stepNum}</span>
            <span class="moment-tab__time">{m.oldMinutes}m → {m.newSeconds}s</span>
          </span>
          <strong>{m.shortTab}</strong>
        </button>
      {/each}
    </div>

    <!-- Active Moment Stage -->
    <div
      id={`panel-${activeMoment.id}`}
      role="tabpanel"
      aria-labelledby={`tab-${activeMoment.id}`}
      class="moment-stage"
      data-glow-card
    >
      <div class="stage-progress-bar" aria-hidden="true">
        <div class="stage-progress-fill" style={`--pct: ${progressPct}%;`}></div>
      </div>

      <div class="moment-grid">
        <!-- Left: Pain vs Dream Comparison -->
        <div class="moment-narrative">
          <div class="moment-meta-row">
            <span class="meta-badge">Moment {activeMoment.stepNum} of 05</span>
            <span class="meta-clock">
              Running Stopwatch: <strong>{formatStopwatch(cumulativeNewSecs)}</strong> vs {cumulativeOldMins} min manual
            </span>
          </div>

          <h3>{activeMoment.title}</h3>
          <p class="moment-dream">{activeMoment.dreamLine}</p>

          <div class="vs-cards">
            <div class="vs-box vs-box--old">
              <div class="vs-box__head">
                <span class="vs-tag vs-tag--old">Before · Manual Way</span>
                <strong>{activeMoment.oldMinutes} min wasted</strong>
              </div>
              <p>{activeMoment.oldPain}</p>
            </div>

            <div class="vs-box vs-box--new">
              <div class="vs-box__head">
                <span class="vs-tag vs-tag--new">Now · 1-Click AutoQuote AU</span>
                <strong>{activeMoment.newSeconds} sec done</strong>
              </div>
              <p>{activeMoment.newMagic}</p>
            </div>
          </div>

          <p class="moment-impact">
            <strong>Real Workshop Impact:</strong> {activeMoment.impactQuote}
          </p>

          <div class="moment-nav-row">
            <button
              type="button"
              class="btn btn-ghost moment-step-btn"
              onclick={() => selectStep((activeIdx - 1 + MOMENTS.length) % MOMENTS.length)}
            >
              ← Previous Moment
            </button>
            <button
              type="button"
              class="btn btn-primary moment-step-btn"
              onclick={() => selectStep((activeIdx + 1) % MOMENTS.length)}
            >
              {activeIdx === MOMENTS.length - 1 ? 'Replay Moment 01 ↻' : `Next: ${MOMENTS[activeIdx + 1].shortTab} →`}
            </button>
          </div>
        </div>

        <!-- Right: Live Realistic Australian Preview Card -->
        <div class="moment-visual">
          <div class="preview-shell">
            <div class="preview-header">
              <span class="preview-dot" aria-hidden="true"></span>
              <strong>{activeMoment.livePreviewTitle}</strong>
            </div>

            {#if activeMoment.screenshot}
              <div class="preview-shot">
                <img
                  src={activeMoment.screenshot}
                  alt={activeMoment.screenshotAlt ?? activeMoment.title}
                  width="1100"
                  height="688"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            {/if}

            <ul class="preview-rows" aria-label="Live automated output breakdown">
              {#each activeMoment.liveRows as row}
                <li class="preview-row">
                  <span class="row-label">{row.label}</span>
                  <strong class={`row-val row-val--${row.tone ?? 'emerald'}`}>{row.value}</strong>
                </li>
              {/each}
            </ul>

            <div class="preview-foot">
              <span>Live on Web + Windows Desktop</span>
              <a
                href="https://autoquote.digitalworldau.com/?ref=DIGITALWORLD"
                target="_blank"
                rel="noopener"
              >
                Try This Step Free (2h Trial) ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style lang="scss">
  @use '../styles/tokens' as *;
  @use '../styles/mixins' as *;

  .moments-section {
    position: relative;
  }

  .moments-head {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    margin-bottom: 1.75rem;

    @include respond-up(lg) {
      flex-direction: row;
      align-items: flex-end;
      justify-content: space-between;
    }

    &__copy {
      max-width: 720px;
    }
  }

  .stopwatch-summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem 1.1rem;
    padding: 0.95rem 1.2rem;
    border-radius: $radius-lg;
    background: rgba(13, 18, 30, 0.84);
    border: 1px solid rgba(0, 245, 160, 0.32);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
    flex-shrink: 0;
  }

  .sw-col {
    display: flex;
    flex-direction: column;

    span {
      font-family: $font-mono;
      font-size: 0.66rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: $text-muted;
    }

    strong {
      font-family: $font-display;
      font-size: 1.25rem;
      line-height: 1.2;
    }

    &--old strong {
      color: $accent-rose;
      text-decoration: line-through;
      text-decoration-thickness: 2px;
    }

    &--new strong {
      color: $accent-emerald;
    }
  }

  .sw-arrow {
    font-family: $font-mono;
    font-size: 1.1rem;
    color: rgba(255, 255, 255, 0.45);
  }

  .sw-play-btn {
    padding: 0.52rem 0.95rem;
    border-radius: $radius-pill;
    border: 1px solid rgba(56, 189, 248, 0.45);
    background: rgba(1, 106, 212, 0.22);
    color: #ffffff;
    font-family: $font-mono;
    font-size: 0.74rem;
    font-weight: 700;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      background: rgba(1, 106, 212, 0.4);
      border-color: rgba(56, 189, 248, 0.8);
    }

    &.playing {
      background: rgba(0, 245, 160, 0.16);
      border-color: rgba(0, 245, 160, 0.65);
      color: $accent-emerald;
    }
  }

  /* 5-MOMENT TABS */
  .moments-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
    margin-bottom: 1.1rem;

    @include respond-up(md) {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }

  .moment-tab {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    text-align: left;
    padding: 0.82rem 0.95rem;
    border-radius: $radius-md;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.09);
    cursor: pointer;
    transition: all $transition-fast;

    &__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.4rem;
    }

    &__num {
      font-family: $font-mono;
      font-size: 0.68rem;
      font-weight: 700;
      padding: 0.12rem 0.42rem;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.78);
    }

    &__time {
      font-family: $font-mono;
      font-size: 0.66rem;
      color: $accent-emerald;
      white-space: nowrap;
    }

    strong {
      font-family: $font-display;
      font-size: 0.8rem;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.82);
    }

    &:hover {
      background: rgba(255, 255, 255, 0.065);
      border-color: rgba(132, 181, 230, 0.35);
      transform: translateY(-2px);
    }

    &.done {
      border-color: rgba(0, 245, 160, 0.25);
    }

    &.active {
      background: linear-gradient(145deg, rgba(1, 106, 212, 0.28), rgba(0, 245, 160, 0.1));
      border-color: rgba(0, 245, 160, 0.65);
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.42);

      .moment-tab__num {
        background: $accent-emerald;
        color: #041019;
      }

      strong {
        color: #ffffff;
      }
    }
  }

  /* ACTIVE STAGE */
  .moment-stage {
    position: relative;
    border-radius: $radius-xl;
    overflow: hidden;
    background: rgba(11, 15, 25, 0.84);
    border: 1px solid rgba(132, 181, 230, 0.24);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
  }

  .stage-progress-bar {
    height: 4px;
    width: 100%;
    background: rgba(255, 255, 255, 0.07);
  }

  .stage-progress-fill {
    height: 100%;
    width: var(--pct, 20%);
    background: linear-gradient(90deg, $accent-cobalt, $accent-cyan, $accent-emerald);
    transition: width 320ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .moment-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: clamp(1.5rem, 3.2vw, 2.5rem);
    padding: clamp(1.35rem, 3vw, 2.25rem);

    @include respond-up(lg) {
      grid-template-columns: 1.08fr 1fr;
      align-items: center;
    }
  }

  .moment-meta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    margin-bottom: 0.85rem;
  }

  .meta-badge {
    font-family: $font-mono;
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: $accent-cyan;
  }

  .meta-clock {
    font-family: $font-mono;
    font-size: 0.74rem;
    color: $text-muted;

    strong {
      color: $accent-emerald;
    }
  }

  .moment-narrative {
    h3 {
      font-family: $font-display;
      font-size: clamp(1.25rem, 2.2vw, 1.65rem);
      line-height: 1.22;
      color: #ffffff;
      margin: 0 0 0.65rem;
    }
  }

  .moment-dream {
    margin: 0 0 1.25rem;
    font-size: 0.95rem;
    line-height: 1.55;
    color: $text-secondary;
  }

  .vs-cards {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.85rem;
    margin-bottom: 1.25rem;

    @include respond-up(sm) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .vs-box {
    padding: 1rem 1.1rem;
    border-radius: $radius-md;
    border: 1px solid rgba(255, 255, 255, 0.08);

    &__head {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      margin-bottom: 0.55rem;

      strong {
        font-family: $font-display;
        font-size: 0.96rem;
      }
    }

    p {
      margin: 0;
      font-size: 0.82rem;
      line-height: 1.5;
      color: $text-secondary;
    }

    &--old {
      background: rgba(251, 113, 133, 0.06);
      border-color: rgba(251, 113, 133, 0.24);

      strong {
        color: $accent-rose;
      }
    }

    &--new {
      background: rgba(0, 245, 160, 0.075);
      border-color: rgba(0, 245, 160, 0.34);

      strong {
        color: $accent-emerald;
      }
    }
  }

  .vs-tag {
    font-family: $font-mono;
    font-size: 0.66rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;

    &--old { color: #fda4af; }
    &--new { color: #6ee7b7; }
  }

  .moment-impact {
    margin: 0 0 1.35rem;
    padding: 0.78rem 1rem;
    border-left: 3px solid $accent-emerald;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 0 $radius-sm $radius-sm 0;
    font-size: 0.86rem;
    line-height: 1.5;
    color: rgba(255, 255, 255, 0.88);

    strong {
      color: $accent-emerald;
    }
  }

  .moment-nav-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem;
  }

  .moment-step-btn {
    font-size: 0.84rem;
    padding: 0.68rem 1.15rem;
  }

  /* RIGHT PREVIEW SHELL */
  .preview-shell {
    border-radius: $radius-lg;
    overflow: hidden;
    background: rgba(6, 9, 18, 0.92);
    border: 1px solid rgba(132, 181, 230, 0.22);
    box-shadow: 0 22px 52px rgba(0, 0, 0, 0.55);
  }

  .preview-header {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.8rem 1.05rem;
    background: rgba(255, 255, 255, 0.04);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);

    strong {
      font-family: $font-mono;
      font-size: 0.74rem;
      color: rgba(255, 255, 255, 0.88);
    }
  }

  .preview-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: $accent-emerald;
    box-shadow: 0 0 10px rgba(0, 245, 160, 0.85);
    flex-shrink: 0;
  }

  .preview-shot {
    overflow: hidden;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    background: #040710;

    img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 16 / 9;
      object-fit: cover;
      object-position: top center;
    }
  }

  .preview-rows {
    list-style: none;
    padding: 0.9rem 1.05rem;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .preview-row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.35rem 0.75rem;
    padding: 0.68rem 0.82rem;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.06);
  }

  .row-label {
    font-size: 0.82rem;
    color: $text-secondary;
  }

  .row-val {
    font-family: $font-mono;
    font-size: 0.78rem;
    font-weight: 700;

    &--emerald { color: $accent-emerald; }
    &--cyan { color: $accent-cyan; }
    &--amber { color: $accent-amber; }
    &--rose { color: $accent-rose; }
  }

  .preview-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.8rem 1.05rem;
    background: rgba(1, 106, 212, 0.12);
    border-top: 1px solid rgba(132, 181, 230, 0.2);
    font-size: 0.76rem;

    span {
      color: $text-muted;
    }

    a {
      color: $accent-emerald;
      font-weight: 700;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }
</style>
