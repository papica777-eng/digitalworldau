<script lang="ts">
  type BuyerSegment = 'workshop' | 'assessor' | 'fleet';

  interface SegmentPreset {
    id: BuyerSegment;
    label: string;
    shortDesc: string;
    defaultQuotesPerWeek: number;
    defaultMinsSaved: number;
    defaultHourlyRateAud: number;
    defaultAuditedOverquoteAud: number;
    recommendedPlan: 'STARTER' | 'PRO' | 'TEAM';
    planLabel: string;
    planPriceAudCents: number;
  }

  const SEGMENTS: SegmentPreset[] = [
    {
      id: 'workshop',
      label: 'Private & Fleet Smash Workshop',
      shortDesc: 'Independent panel shops cutting photo-to-draft turnaround to 88 seconds with ATO/Xero CSV.',
      defaultQuotesPerWeek: 24,
      defaultMinsSaved: 22,
      defaultHourlyRateAud: 110,
      defaultAuditedOverquoteAud: 320,
      recommendedPlan: 'STARTER',
      planLabel: 'Solo Assessor (Starter) — A$299 / 30 days',
      planPriceAudCents: 29_900,
    },
    {
      id: 'assessor',
      label: 'Independent Motor Assessor',
      shortDesc: 'Catch inflated parts & labour in Capricorn / Pentana PDF quotes with 1-click audit.',
      defaultQuotesPerWeek: 35,
      defaultMinsSaved: 28,
      defaultHourlyRateAud: 135,
      defaultAuditedOverquoteAud: 680,
      recommendedPlan: 'PRO',
      planLabel: 'High-Volume Assessor (Pro) — A$449 / 30 days',
      planPriceAudCents: 44_900,
    },
    {
      id: 'fleet',
      label: 'Insurance-Aligned & Multi-Seat Team',
      shortDesc: 'Companion pre-audit desk alongside iBodyshop/ORM/EstImage with Tamper-Proof Audit Stamps & Xero CSV.',
      defaultQuotesPerWeek: 75,
      defaultMinsSaved: 25,
      defaultHourlyRateAud: 120,
      defaultAuditedOverquoteAud: 950,
      recommendedPlan: 'TEAM',
      planLabel: 'Workshop & Assessing Team — A$799 / 30 days',
      planPriceAudCents: 79_900,
    },
  ];

  let activeSegmentId = $state<BuyerSegment>('assessor');
  let quotesPerWeek = $state(35);
  let minsSavedPerQuote = $state(28);
  let hourlyRateAud = $state(135);
  let monthlyOverquoteRecoveryAud = $state(680);

  let activeSegment = $derived(
    SEGMENTS.find((s) => s.id === activeSegmentId) ?? SEGMENTS[1]
  );

  function selectSegment(id: BuyerSegment) {
    activeSegmentId = id;
    const preset = SEGMENTS.find((s) => s.id === id);
    if (!preset) return;
    quotesPerWeek = preset.defaultQuotesPerWeek;
    minsSavedPerQuote = preset.defaultMinsSaved;
    hourlyRateAud = preset.defaultHourlyRateAud;
    monthlyOverquoteRecoveryAud = preset.defaultAuditedOverquoteAud;
  }

  // Integer-cent AUD math (4.33 weeks/month -> 433 / 100 exact integer scaling)
  let monthlyQuotes = $derived(Math.round((quotesPerWeek * 433) / 100));
  let monthlyHoursSavedTenths = $derived(
    Math.round((monthlyQuotes * minsSavedPerQuote * 10) / 60)
  );
  let monthlyLabourValueCents = $derived(
    Math.round((monthlyQuotes * minsSavedPerQuote * hourlyRateAud * 100) / 60)
  );
  let monthlyAuditRecoveryCents = $derived(monthlyOverquoteRecoveryAud * 100);
  let totalMonthlyGainCents = $derived(
    monthlyLabourValueCents + monthlyAuditRecoveryCents
  );

  let recommendedTier = $derived.by(() => {
    if (quotesPerWeek >= 55 || activeSegmentId === 'fleet') {
      return {
        tier: 'TEAM',
        label: 'Workshop & Assessing Team',
        priceCents: 79_900,
        weeklyCap: '1,000 lookups/wk · 5 bound PCs',
      };
    }
    if (quotesPerWeek >= 28 || activeSegmentId === 'assessor') {
      return {
        tier: 'PRO',
        label: 'High-Volume Assessor (Pro)',
        priceCents: 44_900,
        weeklyCap: '400 lookups/wk · 2 bound PCs · Unlimited PDF Auditor',
      };
    }
    return {
      tier: 'STARTER',
      label: 'Solo Assessor (Starter)',
      priceCents: 29_900,
      weeklyCap: '150 lookups/wk · 1 bound PC · Unlimited Xero AU CSV',
    };
  });

  let netMonthlyProfitCents = $derived(
    Math.max(0, totalMonthlyGainCents - recommendedTier.priceCents)
  );
  let annualNetGainCents = $derived(netMonthlyProfitCents * 12);
  let roiMultipleTenths = $derived(
    recommendedTier.priceCents > 0
      ? Math.round((totalMonthlyGainCents * 10) / recommendedTier.priceCents)
      : 0
  );
  let paybackDays = $derived(
    totalMonthlyGainCents > 0
      ? Math.max(1, Math.ceil((recommendedTier.priceCents * 30) / totalMonthlyGainCents))
      : 30
  );

  function fmtAud(cents: number): string {
    return `A$${Math.round(cents / 100).toLocaleString('en-AU')}`;
  }
</script>

<section class="section roi-section" id="roi-calculator" aria-labelledby="aq-roi-heading">
  <div class="container">
    <div class="roi-head">
      <span class="eyebrow">Australian Workshop &amp; Assessor ROI</span>
      <h2 id="aq-roi-heading" class="section-title">
        Calculate How Much Time &amp; Leakage AutoQuote AU Recovers Monthly.
      </h2>
      <p class="section-lead">
        Select your operation type and adjust your weekly quote volume. Even one caught overquote or 20 minutes saved per estimate pays for the entire platform within days.
      </p>
    </div>

    <div class="segment-tabs" role="tablist" aria-label="Select Australian automotive business type">
      {#each SEGMENTS as seg (seg.id)}
        <button
          type="button"
          role="tab"
          aria-selected={activeSegmentId === seg.id}
          class="seg-tab"
          class:active={activeSegmentId === seg.id}
          onclick={() => selectSegment(seg.id)}
        >
          <strong>{seg.label}</strong>
          <span>{seg.shortDesc}</span>
        </button>
      {/each}
    </div>

    <div class="roi-grid">
      <div class="roi-controls" data-glow-card>
        <div class="control-block">
          <div class="control-label-row">
            <label for="aq-quotes-week">Collision quotes or audits per week</label>
            <output for="aq-quotes-week" class="control-val">{quotesPerWeek} / wk</output>
          </div>
          <input
            id="aq-quotes-week"
            type="range"
            min="5"
            max="120"
            step="1"
            bind:value={quotesPerWeek}
          />
          <div class="range-scale" aria-hidden="true">
            <span>5 / wk</span>
            <span>60 / wk</span>
            <span>120 / wk</span>
          </div>
        </div>

        <div class="control-block">
          <div class="control-label-row">
            <label for="aq-mins-saved">Estimator admin time saved per quote</label>
            <output for="aq-mins-saved" class="control-val">{minsSavedPerQuote} min</output>
          </div>
          <input
            id="aq-mins-saved"
            type="range"
            min="10"
            max="45"
            step="1"
            bind:value={minsSavedPerQuote}
          />
          <div class="range-scale" aria-hidden="true">
            <span>10 min</span>
            <span>25 min</span>
            <span>45 min</span>
          </div>
        </div>

        <div class="control-block">
          <div class="control-label-row">
            <label for="aq-hourly-rate">Australian workshop / assessor rate (AUD/hr)</label>
            <output for="aq-hourly-rate" class="control-val">A${hourlyRateAud}/hr</output>
          </div>
          <input
            id="aq-hourly-rate"
            type="range"
            min="85"
            max="195"
            step="5"
            bind:value={hourlyRateAud}
          />
          <div class="range-scale" aria-hidden="true">
            <span>A$85/hr</span>
            <span>A$110/hr Std</span>
            <span>A$195/hr</span>
          </div>
        </div>

        <div class="control-block">
          <div class="control-label-row">
            <label for="aq-overquote-rec">Monthly parts overquotes / missed panels caught</label>
            <output for="aq-overquote-rec" class="control-val">
              A${monthlyOverquoteRecoveryAud.toLocaleString('en-AU')}/mo
            </output>
          </div>
          <input
            id="aq-overquote-rec"
            type="range"
            min="0"
            max="4500"
            step="50"
            bind:value={monthlyOverquoteRecoveryAud}
          />
          <div class="range-scale" aria-hidden="true">
            <span>A$0</span>
            <span>A$1,500/mo</span>
            <span>A$4,500/mo</span>
          </div>
        </div>
      </div>

      <div class="roi-results" aria-live="polite">
        <div class="result-badge">
          <span>Recommended Tier: <strong>{recommendedTier.tier}</strong></span>
          <span>{recommendedTier.weeklyCap}</span>
        </div>

        <div class="result-headline-card">
          <span class="result-kicker">Estimated Net Monthly Gain (After Subscription)</span>
          <strong class="result-big">{fmtAud(netMonthlyProfitCents)}<span> / month</span></strong>
          <p class="result-annual">
            ≈ <strong>{fmtAud(annualNetGainCents)} / year</strong> in recovered estimator capacity &amp; parts margin
          </p>
        </div>

        <div class="result-metrics">
          <div class="res-tile">
            <strong>{(monthlyHoursSavedTenths / 10).toFixed(1)} hrs</strong>
            <span>Estimator time freed / mo ({monthlyQuotes} quotes)</span>
          </div>
          <div class="res-tile">
            <strong>{(roiMultipleTenths / 10).toFixed(1)}× ROI</strong>
            <span>Return on {fmtAud(recommendedTier.priceCents)}/30d licence</span>
          </div>
          <div class="res-tile">
            <strong>~{paybackDays} {paybackDays === 1 ? 'day' : 'days'}</strong>
            <span>Typical monthly payback period</span>
          </div>
          <div class="res-tile">
            <strong>{fmtAud(monthlyLabourValueCents)}</strong>
            <span>Billable time value + {fmtAud(monthlyAuditRecoveryCents)} audit savings</span>
          </div>
        </div>

        <div class="result-cta-row">
          <a
            href="https://autoquote.digitalworldau.com/?ref=DIGITALWORLD"
            target="_blank"
            rel="noopener"
            class="btn btn-primary"
          >
            Start Free 2-Hour Live Trial →
          </a>
          <a
            href="#autoquote-enquiry"
            class="btn btn-ghost"
          >
            Book Melbourne Walkthrough
          </a>
        </div>
        <p class="result-note">
          2-Hour Preview Trial timer starts <strong>only on your first login</strong> — zero credit card required.
        </p>
      </div>
    </div>
  </div>
</section>

<style lang="scss">
  @use '../styles/tokens' as *;
  @use '../styles/mixins' as *;

  .roi-section {
    position: relative;
  }

  .roi-head {
    max-width: 780px;
    margin-bottom: 2rem;
  }

  .segment-tabs {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
    margin-bottom: 1.5rem;

    @include respond-up(md) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .seg-tab {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    text-align: left;
    padding: 1rem 1.15rem;
    border-radius: $radius-md;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: $text-secondary;
    cursor: pointer;
    transition: border-color $transition-fast, background $transition-fast, transform $transition-fast;

    strong {
      font-family: $font-display;
      font-size: 0.88rem;
      font-weight: 600;
      color: #ffffff;
    }

    span {
      font-size: 0.8rem;
      line-height: 1.45;
      color: $text-muted;
    }

    &:hover {
      background: rgba(255, 255, 255, 0.065);
      border-color: rgba(132, 181, 230, 0.36);
      transform: translateY(-2px);
    }

    &.active {
      background: linear-gradient(145deg, rgba(1, 106, 212, 0.22), rgba(56, 189, 248, 0.09));
      border-color: rgba(56, 189, 248, 0.65);
      box-shadow: 0 12px 32px rgba(1, 106, 212, 0.2);

      span {
        color: rgba(255, 255, 255, 0.82);
      }
    }
  }

  .roi-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;

    @include respond-up(lg) {
      grid-template-columns: 1.05fr 1fr;
      align-items: stretch;
    }
  }

  .roi-controls,
  .roi-results {
    border-radius: $radius-lg;
    padding: clamp(1.35rem, 2.8vw, 2rem);
    background: rgba(13, 16, 26, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.11);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
  }

  .roi-controls {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.35rem;
  }

  .control-block {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .control-label-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;

    label {
      font-size: 0.9rem;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.9);
    }
  }

  .control-val {
    font-family: $font-mono;
    font-size: 0.92rem;
    font-weight: 700;
    color: $accent-emerald;
    white-space: nowrap;
  }

  input[type='range'] {
    width: 100%;
    accent-color: $accent-cyan;
    cursor: pointer;
    height: 6px;
  }

  .range-scale {
    display: flex;
    justify-content: space-between;
    font-family: $font-mono;
    font-size: 0.7rem;
    color: $text-muted;
  }

  .roi-results {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
    background: linear-gradient(155deg, rgba(1, 106, 212, 0.18), rgba(10, 14, 24, 0.92) 55%);
    border-color: rgba(56, 189, 248, 0.32);
  }

  .result-badge {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem 0.8rem;
    padding: 0.55rem 0.9rem;
    border-radius: $radius-pill;
    background: rgba(0, 245, 160, 0.1);
    border: 1px solid rgba(0, 245, 160, 0.34);
    font-family: $font-mono;
    font-size: 0.74rem;
    color: #d1fae5;

    strong {
      color: $accent-emerald;
    }
  }

  .result-headline-card {
    padding: 1.15rem 1.25rem;
    border-radius: $radius-md;
    background: rgba(0, 0, 0, 0.36);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .result-kicker {
    display: block;
    font-family: $font-mono;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: $accent-blue-light;
    margin-bottom: 0.35rem;
  }

  .result-big {
    display: block;
    font-family: $font-display;
    font-size: clamp(1.9rem, 3.6vw, 2.75rem);
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.03em;

    span {
      font-size: 0.95rem;
      font-weight: 500;
      color: $text-secondary;
    }
  }

  .result-annual {
    margin: 0.4rem 0 0;
    font-size: 0.88rem;
    color: $text-secondary;

    strong {
      color: $accent-emerald;
    }
  }

  .result-metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .res-tile {
    padding: 0.85rem 0.95rem;
    border-radius: $radius-sm;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);

    strong {
      display: block;
      font-family: $font-display;
      font-size: 1.05rem;
      color: #ffffff;
      margin-bottom: 0.2rem;
    }

    span {
      display: block;
      font-size: 0.74rem;
      line-height: 1.35;
      color: $text-muted;
    }
  }

  .result-cta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 0.25rem;
  }

  .result-note {
    margin: 0;
    font-size: 0.78rem;
    color: $text-muted;

    strong {
      color: rgba(255, 255, 255, 0.88);
    }
  }
</style>
