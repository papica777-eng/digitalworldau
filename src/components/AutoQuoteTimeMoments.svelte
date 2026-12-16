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
      shortTab: 'Photo → First Draft',
      title: 'Snap 1 Yard Photo. Get an 88-Sec First Draft & Hidden-Damage Prompts.',
      dreamLine: 'No more starting from a blank screen — AI drafts visible panels while your estimator keeps final sign-off.',
      oldMinutes: 12,
      newSeconds: 18,
      oldPain: '12 min sorting 20 phone photos, keying visible panels one by one & risking missed ADAS or sensor checks.',
      newMagic: '18 sec — AI erases yard clutter & glare, drafts visible panels with 3-zone confidence, and prompts behind-the-bumper strip-down checks.',
      visualKind: 'vision',
      livePreviewTitle: '2020 Ford Ranger · First-Draft Triage (Estimator Stays in Control)',
      screenshot: '/media/flagships/autoquote-desktop-hero.webp',
      screenshotAlt: 'AutoQuote AU 3-Zone AI Vision drafting visible front-guard damage on a 2020 Ford Ranger with strip-down verification prompts',
      liveRows: [
        { label: 'Background Yard Car & Shed', value: 'Erased (0.0% Leakage)', tone: 'cyan' },
        { label: '#1 Crushed Front Guard (FR-GUARD)', value: '86% Confirmed · Draft Replace', tone: 'emerald' },
        { label: 'Behind-the-Bumper Check', value: 'Strip-Down & ADAS Prompt Flagged', tone: 'amber' },
      ],
      impactQuote: 'Builds the visible-panel first draft before the customer leaves — while your estimator verifies hidden rail damage.',
    },
    {
      id: 'instant-au-parts',
      stepNum: '02',
      shortTab: 'Live AU Parts Feed',
      title: 'Stop Calling 5 Wreckers & Opening 14 eBay Tabs for Every Job.',
      dreamLine: 'Live AU wrecker & eBay AU market pricing, 163-make local catalog, plus dealer & PartsCheck-compatible CSV imports.',
      oldMinutes: 18,
      newSeconds: 24,
      oldPain: '18 min sitting on hold with dealerships & wreckers, hunting MPNs across tabs & risking wrong-make mistakes.',
      newMagic: '24 sec — Pulls live AU wrecker & eBay AU listings, same-make OEM/aftermarket seed parts (163 makes), and custom dealer or PartsCheck-format CSVs.',
      visualKind: 'parts',
      livePreviewTitle: 'Live AU Wrecker & eBay AU Feed · Dealer / PartsCheck CSV Ready',
      liveRows: [
        { label: 'Ford Ranger FR-GUARD (OEM MPN)', value: 'A$485.00 · Exact Make Match', tone: 'emerald' },
        { label: 'Live AU Wrecker & eBay AU Feed', value: '12 Verified AU Listings Checked', tone: 'cyan' },
        { label: 'Dealer & PartsCheck-Format CSV', value: 'Custom Pricebooks & REST Ready', tone: 'emerald' },
        { label: 'NTAR / LTAR-Aligned AU Labour', value: '42 Standard Times @ A$110/hr', tone: 'amber' },
      ],
      impactQuote: 'Built for independent shops & assessors — cuts parts-sourcing phone tag by up to 80% alongside your existing suppliers.',
    },
    {
      id: 'pdf-overquote-audit',
      stepNum: '03',
      shortTab: '1-Click PDF Audit',
      title: 'Drop a Capricorn or Pentana PDF. Spot Inflated Lines Instantly.',
      dreamLine: 'Built for independent motor assessors & quote auditors: automated line-by-line checks with real AUD recovery.',
      oldMinutes: 35,
      newSeconds: 14,
      oldPain: '35 min printing 4-page supplier PDFs, highlighting lines & manually checking every RRP with a calculator.',
      newMagic: '14 sec — Drag & drop any Capricorn/Pentana PDF to benchmark every part & flag exact AUD overquotes for your assessor sign-off.',
      visualKind: 'pdf',
      livePreviewTitle: 'PDF Quote Auditor · Capricorn / Pentana DMS Parser',
      liveRows: [
        { label: 'Parsed Quote Lines', value: '19 Parts + 7 Labour Ops (1.4s)', tone: 'cyan' },
        { label: 'Flagged Overquote: LH Headlamp', value: '+A$340 above AU market median', tone: 'rose' },
        { label: 'Flagged Duplicate R&R Labour', value: '+2.4 hrs (A$264.00) overlapping', tone: 'rose' },
        { label: 'Verified Recoverable Savings', value: 'A$604.00 Found on 1 Claim', tone: 'emerald' },
      ],
      impactQuote: 'Catching just ONE inflated claim pays for your entire PRO assessor subscription for the month.',
    },
    {
      id: 'insurer-writeoff-guard',
      stepNum: '04',
      shortTab: 'Insurer Pre-Audit',
      title: 'Pre-Audit 65% Write-Offs & NTAR/LTAR Drafts Before Strip-Down.',
      dreamLine: 'Avoid wasting workshop hours stripping down a car the insurer will total anyway — works alongside iBodyshop, IAG ORM, EstImage & AudaNet.',
      oldMinutes: 10,
      newSeconds: 12,
      oldPain: '10+ min checking write-off ratios by hand — or stripping a vehicle before discovering it clears the 65% total-loss threshold.',
      newMagic: '12 sec — Pre-audits IAG/NRMA 65% write-off, Suncorp & Allianz thresholds and prepares NTAR/LTAR-aligned drafts for your portal submission.',
      visualKind: 'insurer',
      livePreviewTitle: 'Write-Off Pre-Audit · Companion to iBodyshop / ORM / EstImage',
      liveRows: [
        { label: 'IAG / NRMA 65% Total-Loss Check', value: '31.4% of PAV · Repairable Draft', tone: 'emerald' },
        { label: 'Suncorp / Allianz Pre-Audit', value: 'Adjacent Blend Rules Checked', tone: 'emerald' },
        { label: 'BMS & Portal Compatibility', value: 'Alongside iBodyshop / ORM / AudaNet', tone: 'cyan' },
        { label: 'Integer-Cent 10% GST Check', value: 'Ex A$7,990.62 + GST A$799.06', tone: 'emerald' },
      ],
      impactQuote: 'Flags borderline economic write-offs early — saving bays, strip-down hours, and back-and-forth rework.',
    },
    {
      id: 'one-click-xero-merkle',
      stepNum: '05',
      shortTab: 'A4 PDF + Xero',
      title: '1-Click A4 Tax Invoice, Audit Stamp & Xero AU CSV.',
      dreamLine: 'Clean white-label paperwork for private & fleet jobs — zero late-night spreadsheet re-typing.',
      oldMinutes: 15,
      newSeconds: 20,
      oldPain: '15 min re-typing approved lines into Xero, fixing GST rounding & emailing plain PDFs with no tamper protection.',
      newMagic: '20 sec — Prints white-label A4 ATO Tax Invoice with a Tamper-Proof Audit Stamp + 1-click Xero Australia Sales Invoice CSV.',
      visualKind: 'xero',
      livePreviewTitle: 'A4 Tamper-Proof Audit Stamp + 1-Click Xero AU Invoice CSV',
      screenshot: '/media/flagships/autoquote-merkle-preview.webp',
      screenshotAlt: 'A4 Australian collision estimate with Tamper-Proof Audit Stamp for 2020 Ford Ranger totalling A$8,789.68 Inc-GST',
      liveRows: [
        { label: 'Grand Total (Exact AUD Cents)', value: 'A$8,789.68 Inc-GST', tone: 'emerald' },
        { label: 'Tamper-Proof Audit Stamp', value: 'Verified A4 Proof Attached', tone: 'cyan' },
        { label: 'Xero Australia Export', value: '1-Click Invoice CSV · REST Ready', tone: 'emerald' },
      ],
      impactQuote: 'Ready-to-send paperwork for private clients, fleets & insurers — finish your day on time.',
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
        <span class="eyebrow">88-Second First Draft &amp; Pre-Audit · Estimator Stays in Control</span>
        <h2 id="aq-moments-heading" class="section-title">
          90 Minutes of Quoting Grunt Work → 88-Second First Draft &amp; Pre-Audit.
        </h2>
        <p class="section-lead">
          AI clears the repetitive 80% — panel drafting, wrecker price checks, Capricorn/Pentana PDF audits, and 65% write-off checks — while your estimator keeps final sign-off alongside iBodyshop, IAG ORM, EstImage &amp; AudaNet.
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
                <span class="vs-tag vs-tag--new">Now · AutoQuote AU Draft</span>
                <strong>{activeMoment.newSeconds} sec draft</strong>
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
