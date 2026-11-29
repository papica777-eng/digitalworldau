<script lang="ts">
  import GlobeCanvas from './GlobeCanvas.svelte';
  import { GLOBAL_REGIONS, TESTIMONIALS, type ClientTestimonial } from '../data/agencyData';

  type ContinentKey = 'Asia-Pacific' | 'Europe' | 'North America' | 'Global Enterprise';

  const CONTINENT_GROUPS: Array<{
    key: ContinentKey;
    label: string;
    defaultCode: string;
  }> = [
    { key: 'Europe', label: 'Europe', defaultCode: 'BG' },
    { key: 'North America', label: 'North America', defaultCode: 'US' },
    { key: 'Asia-Pacific', label: 'Asia-Pacific', defaultCode: 'AU' },
    { key: 'Global Enterprise', label: 'Global Enterprise Pods', defaultCode: 'CH' },
  ];

  let selectedRegionCode = $state<string>('AU');
  let openContinent = $state<ContinentKey | null>('Asia-Pacific');
  let activeVideoReview = $state<ClientTestimonial | null>(null);

  function regionsFor(key: ContinentKey) {
    if (key === 'Global Enterprise') {
      return GLOBAL_REGIONS.filter((r) => r.code === 'AU' || r.code === 'BG' || r.code === 'CH');
    }
    return GLOBAL_REGIONS.filter((r) => r.regionGroup === key);
  }

  function toggleContinent(group: (typeof CONTINENT_GROUPS)[number]) {
    if (openContinent === group.key) {
      openContinent = null;
    } else {
      openContinent = group.key;
      selectedRegionCode = group.defaultCode;
    }
  }

  function handleGlobeSelect(code: string) {
    selectedRegionCode = code;
    const match = GLOBAL_REGIONS.find((r) => r.code === code);
    if (match) {
      openContinent = match.regionGroup;
    }
  }
</script>

<section class="section global-section" aria-labelledby="global-heading">
  <div class="container">
    <div class="global-hero-grid" data-reveal>
      <div class="global-copy">
        <span class="eyebrow">Global Delivery &amp; Partnerships</span>
        <h2 class="global-title" id="global-heading">Working with clients worldwide</h2>
        <p class="section-lead">
          Beyond Australia and Bulgaria, we rapidly scale digital flagship platforms across international hubs in Germany, France, Switzerland, the USA, and Canada.
        </p>

        <div class="continent-accordion" aria-label="Filter global delivery hubs by continent">
          {#each CONTINENT_GROUPS as group}
            {@const isOpen = openContinent === group.key}
            {@const list = regionsFor(group.key)}
            <div class="acc-item" class:open={isOpen}>
              <button
                type="button"
                class="acc-trigger"
                aria-expanded={isOpen}
                onclick={() => toggleContinent(group)}
              >
                <span>{group.label}</span>
                <span class="acc-plus" aria-hidden="true">+</span>
              </button>

              {#if isOpen}
                <div class="acc-body">
                  {#each list as region}
                    <button
                      type="button"
                      class="acc-country"
                      class:active={selectedRegionCode === region.code}
                      onclick={() => (selectedRegionCode = region.code)}
                    >
                      <span class="acc-code">{region.code}</span>
                      <span class="acc-name">
                        <strong>{region.name}</strong>
                        <small>{region.hub}</small>
                      </span>
                      <span class="acc-domain">{region.projectDomain}</span>
                    </button>
                  {/each}
                </div>
              {/if}
            </div>
          {/each}
        </div>
      </div>

      <div class="global-earth-column">
        <GlobeCanvas
          selectedCode={selectedRegionCode}
          onSelectRegion={handleGlobeSelect}
        />
      </div>
    </div>

    <div class="au-trust-strip" data-reveal aria-label="Verified Australian business credentials and milestone safeguards">
      <div class="trust-pill">
        <span class="trust-dot" aria-hidden="true"></span>
        <span><strong>Overnight AU / EU Delivery</strong> — Built while Australia sleeps</span>
      </div>
      <div class="trust-pill">
        <span><strong>Fixed-Milestone Billing</strong> — Pay per approved stage • 100% IP Ownership</span>
      </div>
      <a
        href="https://www.facebook.com/1477620792106621"
        target="_blank"
        rel="noopener"
        class="trust-pill trust-pill--link"
      >
        <span>Verified Studio Profile on Facebook ↗</span>
      </a>
    </div>

    <div class="testimonials-grid" data-reveal>
      {#each TESTIMONIALS as t}
        <article class="testimonial-card" data-glow-card>
          <div class="testimonial-card__top">
            <span class="tag">{t.country}</span>
            <a href={t.liveUrl} target="_blank" rel="noopener" class="live-link">
              {t.liveDomain} ↗
            </a>
          </div>
          <p class="testimonial-card__quote">“{t.quote}”</p>
          {#if t.video}
            <button
              type="button"
              class="video-proof-btn"
              onclick={() => (activeVideoReview = t)}
            >
              ▶ Watch Live Video Tour ({t.liveDomain})
            </button>
          {/if}
          <div class="testimonial-card__author">
            {#if t.avatar}
              <img src={t.avatar} alt={t.name} loading="lazy" width="44" height="44" />
            {/if}
            <div>
              <strong>{t.name}</strong>
              <a href={t.liveUrl} target="_blank" rel="noopener" class="company-link">
                {t.role}, {t.company} ↗
              </a>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>

  {#if activeVideoReview}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div
      class="review-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${activeVideoReview.company} video walkthrough`}
      onclick={(e) => {
        if (e.target === e.currentTarget) activeVideoReview = null;
      }}
      onkeydown={(e) => {
        if (e.key === 'Escape') activeVideoReview = null;
      }}
    >
      <div class="review-modal__card">
        <button
          type="button"
          class="review-modal__close"
          onclick={() => (activeVideoReview = null)}
          aria-label="Close video tour"
        >
          ×
        </button>
        <video src={activeVideoReview.video} controls autoplay playsinline class="review-modal__video"></video>
        <div class="review-modal__meta">
          <div>
            <strong>{activeVideoReview.name} — {activeVideoReview.company}</strong>
            <small>{activeVideoReview.role}</small>
          </div>
          <a href={activeVideoReview.liveUrl} target="_blank" rel="noopener" class="btn btn-primary">
            Visit {activeVideoReview.liveDomain} ↗
          </a>
        </div>
      </div>
    </div>
  {/if}
</section>

<style lang="scss">
  @use '../styles/tokens' as *;
  @use '../styles/mixins' as *;

  .global-hero-grid {
    display: grid;
    gap: 2.25rem;
    align-items: center;
    margin-bottom: 3.25rem;

    @include respond-up(lg) {
      grid-template-columns: 0.84fr 1.16fr;
      gap: 2.75rem;
    }
  }

  .global-title {
    font-family: $font-display;
    font-weight: 500;
    font-size: clamp(2.1rem, 4.1vw, 3.25rem);
    line-height: 1.1;
    letter-spacing: -0.025em;
    color: #ffffff;
    margin: 0 0 1rem;
  }

  .continent-accordion {
    margin-top: 1.85rem;
    display: grid;
    gap: 0.72rem;
  }

  .acc-item {
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.14);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    overflow: hidden;
    transition: border-color $transition-fast, background $transition-fast;

    &.open {
      background: rgba(255, 255, 255, 0.055);
      border-color: rgba(132, 181, 230, 0.36);

      .acc-plus {
        transform: rotate(45deg);
        color: $accent-blue-light;
      }
    }
  }

  .acc-trigger {
    width: 100%;
    padding: 1.05rem 1.35rem;
    background: transparent;
    border: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    cursor: pointer;
    font-family: $font-display;
    font-size: 0.96rem;
    font-weight: 500;
    color: #ffffff;
    text-align: left;
  }

  .acc-plus {
    font-size: 1.35rem;
    font-weight: 400;
    line-height: 1;
    color: $accent-cobalt;
    transition: transform $transition-fast, color $transition-fast;
  }

  .acc-body {
    padding: 0 0.85rem 0.9rem;
    display: grid;
    gap: 0.45rem;
  }

  .acc-country {
    width: 100%;
    padding: 0.62rem 0.8rem;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.025);
    display: flex;
    align-items: center;
    gap: 0.72rem;
    text-align: left;
    cursor: pointer;
    transition: background $transition-fast, border-color $transition-fast;

    &:hover {
      background: rgba(255, 255, 255, 0.075);
    }

    &.active {
      background: rgba(1, 106, 212, 0.28);
      border-color: rgba(132, 181, 230, 0.55);

      .acc-code {
        background: $accent-cobalt;
        color: #ffffff;
      }

      .acc-domain {
        color: #ffffff;
      }
    }
  }

  .acc-code {
    font-family: $font-mono;
    font-size: 0.72rem;
    font-weight: 700;
    width: 32px;
    height: 26px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.08);
    color: $accent-blue-light;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .acc-name {
    display: flex;
    flex-direction: column;
    min-width: 0;

    strong {
      font-size: 0.84rem;
      font-weight: 600;
      color: #ffffff;
    }

    small {
      font-size: 0.72rem;
      color: $text-muted;
    }
  }

  .acc-domain {
    margin-left: auto;
    font-family: $font-mono;
    font-size: 0.72rem;
    color: $accent-blue-light;
    white-space: nowrap;
  }

  .global-earth-column {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .testimonials-grid {
    display: grid;
    gap: 1.35rem;
    grid-template-columns: 1fr;

    @include respond-up(md) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @include respond-up(lg) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .testimonial-card {
    @include interactive-card;
    padding: 1.65rem;
    display: flex;
    flex-direction: column;
    gap: 1.15rem;

    &__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    &__quote {
      margin: 0;
      color: rgba(255, 255, 255, 0.86);
      font-size: 0.94rem;
      line-height: 1.65;
      flex: 1;
    }

    &__author {
      display: flex;
      align-items: center;
      gap: 0.85rem;

      img {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        object-fit: cover;
      }

      strong {
        display: block;
        font-size: 0.92rem;
      }

      .company-link {
        font-size: 0.78rem;
        color: $accent-blue-light;
      }
    }
  }

  .live-link {
    font-family: $font-mono;
    font-size: 0.74rem;
    color: $accent-blue-light;
    font-weight: 600;
  }

  .au-trust-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-bottom: 1.75rem;
  }

  .trust-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.58rem 1rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.12);
    font-size: 0.8rem;
    color: $text-secondary;

    strong {
      color: #ffffff;
    }

    &--link {
      color: $accent-emerald;
      border-color: rgba(0, 245, 160, 0.36);

      &:hover {
        background: rgba(0, 245, 160, 0.1);
      }
    }
  }

  .trust-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: $accent-emerald;
    box-shadow: 0 0 10px $accent-emerald;
  }

  .video-proof-btn {
    align-self: flex-start;
    padding: 0.42rem 0.85rem;
    border-radius: $radius-pill;
    background: rgba(1, 106, 212, 0.16);
    border: 1px solid rgba(132, 181, 230, 0.42);
    color: $accent-blue-light;
    font-family: $font-mono;
    font-size: 0.72rem;
    font-weight: 600;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      background: rgba(1, 106, 212, 0.3);
      color: #ffffff;
    }
  }

  .review-modal {
    position: fixed;
    inset: 0;
    z-index: 120;
    background: rgba(0, 0, 0, 0.88);
    backdrop-filter: blur(14px);
    display: grid;
    place-items: center;
    padding: 1.25rem;

    &__card {
      @include glass-surface(true);
      border-radius: $radius-lg;
      max-width: 820px;
      width: 100%;
      overflow: hidden;
      position: relative;
    }

    &__close {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      z-index: 5;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(0, 0, 0, 0.78);
      color: #ffffff;
      font-size: 1.3rem;
      cursor: pointer;
    }

    &__video {
      width: 100%;
      max-height: 460px;
      display: block;
      background: #000000;
    }

    &__meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 1.25rem 1.5rem;

      strong {
        display: block;
        color: #ffffff;
        font-size: 0.98rem;
      }

      small {
        color: $text-muted;
        font-size: 0.8rem;
      }
    }
  }
</style>
