<script lang="ts">
  import { onMount } from 'svelte';
  import {
    WEBSITE_TEMPLATES,
    CASE_STUDIES,
    ANCHIALO_SHOWCASE_SLIDES,
    type TemplateIndustry,
    type TemplateBlueprint,
  } from '../data/agencyData';

  const INDUSTRIES: Array<'All' | TemplateIndustry> = [
    'All',
    'E-Commerce',
    'Clinics & Beauty',
    'Trades & Construction',
    'Corporate & B2B',
    'Real Estate & Hospitality',
    'Sports & Health',
  ];

  let selectedIndustry = $state<'All' | TemplateIndustry>('All');
  let filteredTemplates = $derived(
    selectedIndustry === 'All'
      ? WEBSITE_TEMPLATES
      : WEBSITE_TEMPLATES.filter((t) => t.industry === selectedIndustry)
  );
  let marqueeTrackItems = $derived([...WEBSITE_TEMPLATES, ...WEBSITE_TEMPLATES]);

  interface LiveTourItem {
    id: string;
    domain: string;
    tag: string;
    badge: string;
    client: string;
    liveUrl: string;
    videoMp4: string;
    videoWebm: string;
    poster: string;
    headline: string;
    quote: string;
    author: string;
    role: string;
    avatar: string;
    monogram: string;
    stats: Array<{ label: string; value: string }>;
    hasPdfs?: boolean;
  }

  const LIVE_TOURS: LiveTourItem[] = [
    {
      id: 'anchialo',
      domain: 'anchialo.com',
      tag: 'Live Australian Online Store',
      badge: 'LIVE SITE TOUR • 01',
      client: 'ANCHIALO Australia (anchialo.com)',
      liveUrl: 'https://anchialo.com',
      videoMp4: '/videos/case-anchialo.mp4',
      videoWebm: '/videos/case-anchialo.webm',
      poster: '/media/showcase/poster-anchialo-store.webp',
      headline: 'Launching Australia’s Lake Pomorie Magnesium Gel & Oil recovery store with Melbourne dispatch',
      quote:
        'Engineered from scratch for speed and scientific credibility—showcasing five signature botanical formulations (253.14 g/L Magnesium Chloride & 70.36 g/L Magnesium Sulfate) dispatched directly from Melbourne for athletes and clinics.',
      author: 'ANCHIALO Australia',
      role: 'Official Australian Store — Melbourne, VIC',
      avatar: '/media/brands/anchialo-brand.webp',
      monogram: 'AN',
      stats: [
        { label: 'MgCl₂ Formula', value: '253 g/L' },
        { label: 'Product Line', value: '5 Blends' },
        { label: 'Page Speed', value: '100/100' },
      ],
      hasPdfs: true,
    },
    {
      id: 'cptmma',
      domain: 'cptmma.com',
      tag: 'Live Melbourne Sports Platform',
      badge: 'LIVE SITE TOUR • 02',
      client: 'CPT MMA Melbourne (cptmma.com)',
      liveUrl: 'https://cptmma.com',
      videoMp4: '/videos/case-cptmma.mp4',
      videoWebm: '/videos/case-cptmma.webm',
      poster: '/media/showcase/poster-cpt-combat.webp',
      headline: 'High-impact fight protocols & private application platform for ONE Championship veteran Sotir Kichukov',
      quote:
        'Every frame carries the discipline of a real fight camp. The dark video architecture, clear training protocols, and streamlined application funnel keep our Melbourne small-group and 1-on-1 coaching rosters filled with committed athletes.',
      author: 'Sotir Kichukov',
      role: 'Head Coach & ONE Championship Veteran — Melbourne',
      avatar: '/media/brands/cpt-mark.webp',
      monogram: 'CP',
      stats: [
        { label: 'Head Coach', value: 'ONE Vet' },
        { label: 'Mobile Load', value: '0.78 sec' },
        { label: 'Intake Model', value: 'Application' },
      ],
    },
    {
      id: 'aeterna',
      domain: 'aeterna.website',
      tag: 'Live Interactive Flagship',
      badge: 'LIVE SITE TOUR • 03',
      client: 'AETERNA Platform (aeterna.website)',
      liveUrl: 'https://aeterna.website',
      videoMp4: '/videos/case-aeterna.mp4',
      videoWebm: '/videos/case-aeterna.webm',
      poster: '/media/showcase/site-aeterna.webp',
      headline: 'High-impact interactive flagship built for instant worldwide speed and visual authority',
      quote:
        'Combining bold dark-mode design, smooth interactive motion, and instant mobile speed proves how a premium digital platform commands attention from the very first second.',
      author: 'AETERNA Technologies',
      role: 'Flagship Engineering — Australia & EU',
      avatar: '',
      monogram: 'AE',
      stats: [
        { label: 'Page Speed', value: '100/100' },
        { label: 'Smooth Motion', value: '60 FPS' },
        { label: 'Global Load', value: '< 0.8s' },
      ],
    },
  ];

  const clientShowcaseStudies = CASE_STUDIES.slice(1);

  let lightboxTemplate = $state<TemplateBlueprint | null>(null);
  let activeTourIdx = $state(0);
  let slidePaused = $state(false);
  let deckStageEl: HTMLDivElement | undefined = $state();
  let clientsRowsEl: HTMLDivElement | undefined = $state();
  let currentTour = $derived(LIVE_TOURS[activeTourIdx]);

  function selectTemplateForQuote(tpl: TemplateBlueprint) {
    lightboxTemplate = null;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent<TemplateBlueprint>('dw:select-template', { detail: tpl }));
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function prevTour() {
    activeTourIdx = (activeTourIdx - 1 + LIVE_TOURS.length) % LIVE_TOURS.length;
  }

  function nextTour() {
    activeTourIdx = (activeTourIdx + 1) % LIVE_TOURS.length;
  }

  onMount(() => {
    const timer = setInterval(() => {
      if (!slidePaused) {
        activeTourIdx = (activeTourIdx + 1) % LIVE_TOURS.length;
      }
    }, 7500);

    let videoObserver: IntersectionObserver | undefined;
    if (clientsRowsEl && typeof IntersectionObserver !== 'undefined') {
      videoObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const vid = entry.target as HTMLVideoElement;
            if (entry.isIntersecting) {
              vid.play().catch(() => {});
            } else {
              vid.pause();
            }
          }
        },
        { threshold: 0.2 }
      );
      clientsRowsEl.querySelectorAll('video').forEach((v) => videoObserver?.observe(v));
    }

    return () => {
      clearInterval(timer);
      videoObserver?.disconnect();
    };
  });

  $effect(() => {
    const idx = activeTourIdx;
    if (!deckStageEl) return;
    const slides = deckStageEl.querySelectorAll('.deck-slide');
    slides.forEach((slideEl, sIdx) => {
      const vid = slideEl.querySelector('video');
      if (!vid) return;
      if (sIdx === idx) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  });
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape' && lightboxTemplate) {
      lightboxTemplate = null;
    }
  }}
/>

<section class="section portfolio-section" id="projects" aria-labelledby="projects-heading">
  <div class="container" data-reveal>
    <div class="marquee-header-frame">
      <span class="eyebrow">Signature Design Templates</span>
      <h2 class="marquee-title" id="projects-heading">Pick a Brutal Starting Template — Customised 100% to Your Brand</h2>
      <p class="marquee-subtitle">
        Browse our studio-crafted Australian website blueprints below. Hover to pause, inspect any design in full screen, or load it directly into your quote.
      </p>

      <div class="industry-filter-row" role="tablist" aria-label="Filter design templates by industry">
        {#each INDUSTRIES as ind}
          <button
            type="button"
            role="tab"
            aria-selected={selectedIndustry === ind}
            class="industry-pill"
            class:active={selectedIndustry === ind}
            onclick={() => (selectedIndustry = ind)}
          >
            {ind}
          </button>
        {/each}
      </div>
    </div>
  </div>

  {#if selectedIndustry === 'All'}
    <!-- Smooth GPU Moving Showcase Carousel (2x seamless loop of 8 Brutal Studio Mockups) -->
    <div class="tpl-marquee-viewport" aria-label="Interactive moving website template showcase">
      <div class="tpl-marquee-track">
        {#each marqueeTrackItems as tpl, idx (`${tpl.id}-${idx}`)}
          <article class="tpl-card tpl-card--marquee">
            <button
              type="button"
              class="tpl-card__preview"
              onclick={() => (lightboxTemplate = tpl)}
              aria-label={`Preview ${tpl.name} template`}
            >
              <div class="tpl-card__topmeta">
                <span class="tpl-ind-badge">{tpl.industry}</span>
                <span class="tpl-price-tag">{tpl.startingPriceAud}</span>
              </div>
              <div class="tpl-card__media">
                <img
                  src={tpl.image}
                  alt={`${tpl.name} — ${tpl.tagline}`}
                  loading="lazy"
                  decoding="async"
                  width="440"
                  height="248"
                />
              </div>
            </button>
            <div class="tpl-card__footer">
              <div class="tpl-card__titles">
                <strong>{tpl.name}</strong>
                <small>{tpl.styleLabel}</small>
              </div>
              <button
                type="button"
                class="tpl-use-btn"
                onclick={() => selectTemplateForQuote(tpl)}
              >
                Use Style →
              </button>
            </div>
          </article>
        {/each}
      </div>
    </div>
  {:else}
    <!-- Filtered Industry Grid -->
    <div class="container curated-grid-wrap" aria-label="Filtered website design templates">
      <div class="curated-grid">
        {#each filteredTemplates as tpl (tpl.id)}
          <article class="tpl-card">
            <button
              type="button"
              class="tpl-card__preview"
              onclick={() => (lightboxTemplate = tpl)}
              aria-label={`Preview ${tpl.name} template`}
            >
              <div class="tpl-card__topmeta">
                <span class="tpl-ind-badge">{tpl.industry}</span>
                <span class="tpl-price-tag">{tpl.startingPriceAud}</span>
              </div>
              <div class="tpl-card__media">
                <img
                  src={tpl.image}
                  alt={`${tpl.name} — ${tpl.tagline}`}
                  loading="lazy"
                  decoding="async"
                  width="440"
                  height="248"
                />
              </div>
            </button>
            <div class="tpl-card__footer">
              <div class="tpl-card__titles">
                <strong>{tpl.name}</strong>
                <small>{tpl.styleLabel}</small>
              </div>
              <button
                type="button"
                class="tpl-use-btn"
                onclick={() => selectTemplateForQuote(tpl)}
              >
                Use Style →
              </button>
            </div>
          </article>
        {/each}
      </div>
    </div>
  {/if}

  <!-- High-Contrast Editorial Case Studies -->
  <div class="container case-stack">
    <article class="case-white-card" data-reveal>
      <div class="case-white-card__copy">
        <div class="white-top-meta">
          <span class="white-kicker">{currentTour.tag}</span>
          <span class="stars" role="img" aria-label="5 out of 5 stars">
            {#each [0, 1, 2, 3, 4] as _}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.5l2.93 5.95 6.57.95-4.75 4.63 1.12 6.54L12 17.48l-5.87 3.09 1.12-6.54L2.5 9.4l6.57-.95L12 2.5z" />
              </svg>
            {/each}
          </span>
        </div>

        <h3>{currentTour.client}</h3>
        <p class="white-headline">{currentTour.headline}</p>
        <blockquote class="white-quote">“{currentTour.quote}”</blockquote>

        <div class="white-stats">
          {#each currentTour.stats as stat}
            <div>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          {/each}
        </div>

        <!-- Quick-Access Official PDF Document Strip (if available) -->
        {#if currentTour.hasPdfs}
          <div class="white-pdf-strip" aria-label="Official ANCHIALO PDF Dossiers">
            <a
              href="https://anchialo.com/assets/official_drive_assets/Quality_Certificate.docx.pdf"
              target="_blank"
              rel="noopener"
              class="pdf-pill"
            >
              Quality Certificate PDF ↗
            </a>
            <a
              href="https://anchialo.com/assets/brochures/ANCHIALO_Product_Guide_AU.pdf"
              target="_blank"
              rel="noopener"
              class="pdf-pill"
            >
              AU Product Guide PDF ↗
            </a>
            <a
              href="https://anchialo.com/assets/brochures/ANCHIALO_Partner_Wholesale_Guide_AU.pdf"
              target="_blank"
              rel="noopener"
              class="pdf-pill"
            >
              Wholesale Guide PDF ↗
            </a>
          </div>
        {/if}

        <div class="white-footer">
          <div class="white-author">
            {#if currentTour.avatar}
              <img
                src={currentTour.avatar}
                alt={`${currentTour.client} brand mark`}
                class="brand-badge-img"
                loading="lazy"
              />
            {:else}
              <span class="monogram-avatar" aria-hidden="true">{currentTour.monogram}</span>
            {/if}
            <div>
              <strong>{currentTour.author}</strong>
              <span>{currentTour.role}</span>
            </div>
          </div>

          <a href={currentTour.liveUrl} target="_blank" rel="noopener" class="white-visit-cta">
            Visit {currentTour.domain} ↗
          </a>
        </div>
      </div>

      <!-- Live Site Tour Frame (anchialo.com, cptmma.com, aeterna.website) -->
      <div
        class="case-white-card__visual"
        onmouseenter={() => (slidePaused = true)}
        onmouseleave={() => (slidePaused = false)}
        role="region"
        aria-label="Direct visual preview and video tour of live client platforms"
      >
        <div class="white-browser-bar">
          <div class="browser-dots" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>

          <div class="tour-domain-tabs" role="tablist" aria-label="Select live client platform to tour">
            {#each LIVE_TOURS as tour, idx (tour.id)}
              <button
                type="button"
                role="tab"
                class="tour-tab-btn"
                class:active={idx === activeTourIdx}
                aria-selected={idx === activeTourIdx}
                onclick={() => (activeTourIdx = idx)}
              >
                <span class="tab-dot" aria-hidden="true"></span>
                {tour.domain}
              </button>
            {/each}
          </div>

          <a href={currentTour.liveUrl} target="_blank" rel="noopener" class="bar-visit-btn">
            Open ↗
          </a>

          <span class="slide-counter">
            {String(activeTourIdx + 1).padStart(2, '0')} / {String(LIVE_TOURS.length).padStart(2, '0')}
          </span>
        </div>

        <div class="deck-stage" bind:this={deckStageEl}>
          {#each LIVE_TOURS as tour, idx (tour.id)}
            <div
              class="deck-slide"
              class:active={idx === activeTourIdx}
              aria-hidden={idx !== activeTourIdx}
            >
              <video
                src={tour.videoMp4}
                poster={tour.poster}
                loop
                muted
                playsinline
                preload="none"
              >
                <source src={tour.videoWebm} type="video/webm" />
                <source src={tour.videoMp4} type="video/mp4" />
              </video>
            </div>
          {/each}

          <button
            type="button"
            class="deck-nav deck-nav--prev"
            onclick={prevTour}
            aria-label="Previous live site tour"
          >
            ‹
          </button>
          <button
            type="button"
            class="deck-nav deck-nav--next"
            onclick={nextTour}
            aria-label="Next live site tour"
          >
            ›
          </button>

          <div class="deck-overlay">
            <div class="deck-caption">
              <span class="deck-badge">{currentTour.badge}</span>
              <strong>{currentTour.client}</strong>
            </div>

            <div class="deck-dots" role="tablist" aria-label="Select live site tour slide">
              {#each LIVE_TOURS as tour, idx (tour.id)}
                <button
                  type="button"
                  role="tab"
                  aria-selected={idx === activeTourIdx}
                  aria-label={tour.title}
                  class:active={idx === activeTourIdx}
                  onclick={() => (activeTourIdx = idx)}
                ></button>
              {/each}
            </div>
          </div>
        </div>
      </div>
    </article>

    <div class="clients-showcase-frame" data-reveal>
      <div class="clients-showcase-head">
        <div>
          <span class="eyebrow">Verified Live Case Studies</span>
          <h3 class="clients-frame-title">Clients on Digital World AU</h3>
        </div>
        <p class="clients-frame-sub">
          Because our best advertisement is our clients’ growth. Real performance metrics shared directly by founders and teams we partner with worldwide.
        </p>
      </div>

      <div class="clients-rows" bind:this={clientsRowsEl}>
        {#each clientShowcaseStudies as study, idx}
          <article class="client-row" class:reversed={idx % 2 === 1}>
            <div class="client-row__copy">
              <div class="client-row__tags">
                <span class="tag">{study.tag}</span>
                <span class="live-chip">● {study.liveDomain}</span>
              </div>
              <h4>{study.client}</h4>
              <p class="client-row__headline">{study.headline}</p>
              <blockquote class="client-row__quote">“{study.quote}”</blockquote>

              <div class="client-row__stats">
                {#each study.stats as stat}
                  <div>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                {/each}
              </div>

              <div class="client-row__bar">
                <div class="client-author">
                  {#if study.avatar}
                    <img src={study.avatar} alt={study.author} loading="lazy" />
                  {:else}
                    <span class="monogram-avatar" aria-hidden="true">{study.monogram}</span>
                  {/if}
                  <div>
                    <strong>{study.author}</strong>
                    <span>{study.role}</span>
                  </div>
                </div>

                {#if study.liveUrl}
                  <a
                    href={study.liveUrl}
                    target="_blank"
                    rel="noopener"
                    class="circle-cobalt-btn"
                    aria-label={`Visit ${study.liveDomain}`}
                    title={`Open ${study.liveDomain}`}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </a>
                {/if}
              </div>
            </div>

            <div class="client-row__visual">
              {#if study.video}
                <video
                  src={study.video}
                  poster={study.poster}
                  loop
                  muted
                  playsinline
                  preload="none"
                ></video>
              {:else}
                <img src={study.poster} alt={study.client} loading="lazy" decoding="async" width="627" height="352" />
              {/if}
            </div>
          </article>
        {/each}
      </div>
    </div>
  </div>

  {#if lightboxTemplate}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div
      class="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={lightboxTemplate.name}
      onclick={(e) => {
        if (e.target === e.currentTarget) lightboxTemplate = null;
      }}
      onkeydown={(e) => {
        if (e.key === 'Escape') lightboxTemplate = null;
      }}
    >
      <div class="lightbox__card">
        <button type="button" class="lightbox__close" onclick={() => (lightboxTemplate = null)} aria-label="Close preview">×</button>
        <div class="lightbox__media">
          <img src={lightboxTemplate.image} alt={`${lightboxTemplate.name} — ${lightboxTemplate.tagline}`} />
        </div>
        <div class="lightbox__body">
          <div class="lightbox__head">
            <div>
              <span class="tag">
                {lightboxTemplate.industry} • Design Blueprint • {lightboxTemplate.styleLabel}
              </span>
              <h3>{lightboxTemplate.name} — {lightboxTemplate.tagline}</h3>
            </div>
            <strong class="lightbox__metric">{lightboxTemplate.startingPriceAud}</strong>
          </div>
          <p>{lightboxTemplate.summary}</p>
          <div class="lightbox__footer">
            <div class="chips">
              {#each lightboxTemplate.features as feat}
                <span>✓ {feat}</span>
              {/each}
            </div>
            <div class="lightbox__actions">
              <button
                type="button"
                class="btn btn-primary"
                onclick={() => lightboxTemplate && selectTemplateForQuote(lightboxTemplate)}
              >
                Build My Site in This Style →
              </button>
              <button type="button" class="btn btn-ghost" onclick={() => (lightboxTemplate = null)}>
                Keep Browsing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  {/if}
</section>

<style lang="scss">
  @use '../styles/tokens' as *;
  @use '../styles/mixins' as *;

  .industry-filter-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.55rem;
    margin-top: 1.5rem;
  }

  .industry-pill {
    padding: 0.45rem 1rem;
    border-radius: $radius-pill;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.04);
    color: $text-secondary;
    font-family: $font-mono;
    font-size: 0.76rem;
    font-weight: 600;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      border-color: rgba(132, 181, 230, 0.55);
      color: #ffffff;
    }

    &.active {
      background: $accent-cobalt;
      border-color: rgba(132, 181, 230, 0.75);
      color: #ffffff;
      box-shadow: 0 8px 22px rgba(1, 106, 212, 0.4);
    }
  }

  .marquee-header-frame {
    @include agma-border(40px, 1);
    border-radius: 40px;
    padding: clamp(2.25rem, 4.5vw, 3.5rem) clamp(1.25rem, 3vw, 2.5rem) clamp(2.5rem, 5vw, 4rem);
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.07);
    text-align: center;
  }

  .marquee-title {
    font-family: $font-display;
    font-weight: 500;
    font-size: clamp(1.85rem, 3.9vw, 3.05rem);
    line-height: 1.14;
    letter-spacing: -0.025em;
    color: #ffffff;
    margin: 0 0 0.85rem;
  }

  .marquee-subtitle {
    margin: 0;
    font-family: $font-sans;
    font-weight: 300;
    font-size: clamp(0.98rem, 1.35vw, 1.12rem);
    color: rgba(255, 255, 255, 0.68);
  }

  @keyframes templateMarquee {
    0% {
      transform: translate3d(0, 0, 0);
    }
    100% {
      transform: translate3d(-50%, 0, 0);
    }
  }

  .tpl-marquee-viewport {
    position: relative;
    z-index: 3;
    width: 100%;
    margin-top: -1.75rem;
    margin-bottom: clamp(4rem, 7vw, 6rem);
    overflow: hidden;

    &::before,
    &::after {
      content: '';
      position: absolute;
      top: 0;
      bottom: 0;
      width: clamp(24px, 5vw, 84px);
      z-index: 4;
      pointer-events: none;
    }

    &::before {
      left: 0;
      background: linear-gradient(90deg, #000000 0%, transparent 100%);
    }

    &::after {
      right: 0;
      background: linear-gradient(270deg, #000000 0%, transparent 100%);
    }

    &:hover .tpl-marquee-track,
    &:focus-within .tpl-marquee-track {
      animation-play-state: paused;
    }
  }

  .tpl-marquee-track {
    display: flex;
    width: max-content;
    gap: 1.35rem;
    padding-inline: 1rem;
    will-change: transform;
    animation: templateMarquee 44s linear infinite;

    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }
  }

  .curated-grid-wrap {
    position: relative;
    z-index: 3;
    margin-top: -1.75rem;
    margin-bottom: clamp(4rem, 7vw, 6rem);
  }

  .curated-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.35rem;

    @include respond-up(sm) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @include respond-up(lg) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .tpl-card {
    border-radius: 20px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: #080b12;
    box-shadow: 0 20px 46px rgba(0, 0, 0, 0.72);
    display: flex;
    flex-direction: column;
    transition: transform $transition-smooth, border-color $transition-fast, box-shadow $transition-smooth;

    &--marquee {
      width: clamp(310px, 30vw, 440px);
      flex-shrink: 0;
    }

    &:hover {
      transform: translateY(-4px);
      border-color: rgba(0, 245, 160, 0.55);
      box-shadow: 0 26px 56px rgba(0, 0, 0, 0.85), 0 0 28px rgba(0, 245, 160, 0.14);

      .tpl-card__media img {
        transform: scale(1.03);
      }
    }

    &__preview {
      position: relative;
      display: block;
      width: 100%;
      padding: 0;
      margin: 0;
      border: none;
      background: #05070c;
      cursor: pointer;
      text-align: left;
    }

    &__topmeta {
      position: absolute;
      top: 0.7rem;
      left: 0.75rem;
      right: 0.75rem;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      pointer-events: none;
    }

    &__media {
      width: 100%;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background: #05070c;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform $transition-smooth;
      }
    }

    &__footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      background: rgba(11, 15, 24, 0.96);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    &__titles {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 2px;

      strong {
        font-family: $font-display;
        font-size: 0.86rem;
        font-weight: 500;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      small {
        font-size: 0.72rem;
        color: rgba(255, 255, 255, 0.62);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }

  .tpl-ind-badge {
    padding: 0.24rem 0.6rem;
    border-radius: $radius-pill;
    background: rgba(0, 0, 0, 0.68);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.16);
    font-family: $font-mono;
    font-size: 0.64rem;
    font-weight: 600;
    color: #e2e8f0;
  }

  .tpl-price-tag {
    padding: 0.24rem 0.62rem;
    border-radius: $radius-pill;
    background: rgba(0, 245, 160, 0.14);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(0, 245, 160, 0.42);
    font-family: $font-mono;
    font-size: 0.64rem;
    font-weight: 700;
    color: $accent-emerald;
  }

  .tpl-use-btn {
    padding: 0.42rem 0.78rem;
    border-radius: $radius-pill;
    background: rgba(1, 106, 212, 0.22);
    border: 1px solid rgba(132, 181, 230, 0.48);
    color: #ffffff;
    font-family: $font-mono;
    font-size: 0.7rem;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
    flex-shrink: 0;
    transition: all $transition-fast;

    &:hover {
      background: $accent-cobalt;
      border-color: #38bdf8;
      box-shadow: 0 6px 18px rgba(1, 106, 212, 0.45);
    }
  }

  .marquee-card {
    display: none;
  }

  .card-browser-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 7px 12px;
    background: rgba(16, 22, 34, 0.96);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    z-index: 2;
    flex-shrink: 0;
    font-family: $font-mono;
  }

  .browser-dots {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .b-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;

    &--red { background: #ff5f56; }
    &--yellow { background: #ffbd2e; }
    &--green { background: #27c93f; }
  }

  .browser-url-pill {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 2px 10px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.08);
    font-size: 0.66rem;
    color: rgba(255, 255, 255, 0.75);

    .lock-svg {
      width: 10px;
      height: 10px;
      stroke: #10b981;
    }

    span {
      max-width: 170px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .browser-badge {
    font-size: 0.6rem;
    color: #38bdf8;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-weight: 600;
  }

  .card-media-viewport {
    position: relative;
    flex: 1;
    width: 100%;
    overflow: hidden;
    background: #05070b;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
      transition: transform $transition-smooth;
    }

    .marquee-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.35s ease, transform $transition-smooth;
    }
  }

  .card-caption-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    background: rgba(10, 14, 22, 0.96);
    border-top: 1px solid rgba(255, 255, 255, 0.06);
    flex-shrink: 0;
    z-index: 2;
  }

  .card-titles {
    display: flex;
    flex-direction: column;
    text-align: left;
    gap: 1px;

    strong {
      font-size: 0.78rem;
      color: #ffffff;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 230px;
    }

    small {
      font-size: 0.66rem;
      color: rgba(255, 255, 255, 0.55);
      font-family: $font-mono;
    }
  }

  .marquee-pill {
    padding: 0.22rem 0.62rem;
    border-radius: $radius-pill;
    font-family: $font-mono;
    font-size: 0.62rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    flex-shrink: 0;

    &--live {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.45);
      color: #10b981;
    }
  }

  .case-stack {
    display: grid;
    gap: clamp(2.5rem, 5vw, 4rem);
  }

  .case-white-card {
    background: #ffffff;
    color: #0d0d0d;
    border-radius: 36px;
    padding: clamp(1.75rem, 4vw, 3.25rem);
    display: grid;
    gap: 2.25rem;
    align-items: center;
    box-shadow: 0 30px 72px rgba(0, 0, 0, 0.65);

    @include respond-up(lg) {
      grid-template-columns: 0.92fr 1.08fr;
      gap: 3rem;
    }

    h3 {
      margin: 0.75rem 0 0.5rem;
      font-family: $font-display;
      font-weight: 500;
      font-size: clamp(1.45rem, 2.5vw, 2.05rem);
      letter-spacing: -0.025em;
      color: #0d0d0d;
    }

    &__visual {
      border-radius: 22px;
      overflow: hidden;
      border: 1px solid rgba(13, 13, 13, 0.14);
      background: #0b0e16;
      box-shadow: 0 22px 48px rgba(13, 13, 13, 0.22);
    }
  }

  .white-top-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1rem;
  }

  .white-kicker {
    font-family: $font-mono;
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: $accent-cobalt;
  }

  .white-headline {
    margin: 0 0 1.1rem;
    font-size: 1rem;
    font-weight: 500;
    color: #202020;
  }

  .white-quote {
    margin: 0 0 1.35rem;
    padding-left: 1rem;
    border-left: 2px solid $accent-cobalt;
    color: #3f3f46;
    font-size: 0.94rem;
    line-height: 1.65;
  }

  .white-stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.85rem;
    padding: 0.95rem 1rem;
    border-radius: 16px;
    background: #f5f5f7;
    border: 1px solid rgba(13, 13, 13, 0.08);
    margin-bottom: 1.15rem;

    strong {
      display: block;
      font-family: $font-display;
      font-size: 1.12rem;
      font-weight: 500;
      color: $accent-cobalt;
    }

    span {
      font-size: 0.74rem;
      color: #52525b;
    }
  }

  .white-pdf-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-bottom: 1.35rem;
  }

  .pdf-pill {
    display: inline-flex;
    align-items: center;
    padding: 0.36rem 0.76rem;
    border-radius: $radius-pill;
    background: #eff6ff;
    border: 1px solid rgba(1, 106, 212, 0.28);
    font-family: $font-mono;
    font-size: 0.71rem;
    font-weight: 600;
    color: $accent-cobalt;
    transition: background $transition-fast, color $transition-fast, transform $transition-fast;

    &:hover {
      background: $accent-cobalt;
      color: #ffffff;
      transform: translateY(-1px);
    }
  }

  .white-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .white-author {
    display: flex;
    align-items: center;
    gap: 0.8rem;

    img {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      object-fit: contain;
      padding: 5px;
      background: #0d111a;
      border: 1px solid rgba(13, 13, 13, 0.14);
    }

    strong {
      display: block;
      font-size: 0.92rem;
      color: #0d0d0d;
    }

    span {
      font-size: 0.78rem;
      color: #52525b;
    }
  }

  .white-visit-cta {
    padding: 0.72rem 1.35rem;
    border-radius: $radius-pill;
    background: $accent-cobalt;
    color: #ffffff;
    font-family: $font-display;
    font-size: 0.78rem;
    font-weight: 500;
    transition: background $transition-fast, transform $transition-fast;

    &:hover {
      background: #0b7ae8;
      transform: translateY(-2px);
    }
  }

  .white-browser-bar {
    height: 38px;
    padding-inline: 0.9rem;
    background: #0f1420;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }

  .browser-dots {
    display: inline-flex;
    align-items: center;
    gap: 0.34rem;

    span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.24);
    }
  }

  .browser-domain {
    font-family: $font-mono;
    font-size: 0.7rem;
    font-weight: 600;
    color: $accent-blue-light;
    margin-right: auto;
  }

  .tour-domain-tabs {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    overflow-x: auto;
    scrollbar-width: none;
    margin-right: auto;
    &::-webkit-scrollbar { display: none; }
  }

  .tour-tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.25rem 0.65rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.72);
    font-family: $font-mono;
    font-size: 0.72rem;
    font-weight: 500;
    cursor: pointer;
    transition: background $transition-fast, color $transition-fast, border-color $transition-fast;

    .tab-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.35);
    }

    &:hover {
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
    }

    &.active {
      background: rgba(1, 106, 212, 0.25);
      border-color: rgba(132, 181, 230, 0.55);
      color: #ffffff;

      .tab-dot {
        background: #10b981;
        box-shadow: 0 0 6px #10b981;
      }
    }
  }

  .bar-visit-btn {
    display: inline-flex;
    align-items: center;
    padding: 0.22rem 0.6rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #ffffff;
    font-size: 0.72rem;
    font-family: $font-mono;
    font-weight: 500;
    transition: background $transition-fast, border-color $transition-fast;

    &:hover {
      background: $accent-cobalt;
      border-color: rgba(132, 181, 230, 0.6);
    }
  }

  .slide-counter {
    font-family: $font-mono;
    font-size: 0.68rem;
    color: rgba(255, 255, 255, 0.56);
  }

  .bar-pdf-btn {
    padding: 0.24rem 0.62rem;
    border-radius: $radius-pill;
    background: rgba(1, 106, 212, 0.85);
    border: 1px solid rgba(132, 181, 230, 0.55);
    font-family: $font-mono;
    font-size: 0.66rem;
    font-weight: 600;
    color: #ffffff;
    transition: background $transition-fast;

    &:hover {
      background: #0b7ae8;
    }
  }

  .deck-stage {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
    background: #0b0e16;
    overflow: hidden;
  }

  .deck-slide {
    position: absolute;
    inset: 0;
    opacity: 0;
    transform: scale(1.02);
    transition: opacity 550ms cubic-bezier(0.22, 1, 0.36, 1), transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
    pointer-events: none;

    &.active {
      opacity: 1;
      transform: scale(1);
      pointer-events: auto;
      z-index: 1;
    }

    img,
    video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    &.is-doc img {
      object-fit: contain;
      padding: 0.65rem 0.65rem 3.2rem;
    }
  }

  .deck-nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 4;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.24);
    background: rgba(8, 12, 22, 0.66);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    color: #ffffff;
    font-size: 1.25rem;
    line-height: 1;
    display: grid;
    place-items: center;
    cursor: pointer;
    transition: background $transition-fast, transform $transition-fast;

    &:hover {
      background: $accent-cobalt;
      transform: translateY(-50%) scale(1.08);
    }

    &--prev {
      left: 0.7rem;
    }

    &--next {
      right: 0.7rem;
    }
  }

  .deck-overlay {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    z-index: 4;
    padding: 0.85rem 1rem;
    background: linear-gradient(to top, rgba(6, 9, 16, 0.94) 30%, rgba(6, 9, 16, 0.62) 78%, transparent);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.55rem 0.85rem;
  }

  .deck-caption {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    min-width: 0;

    strong {
      font-size: 0.78rem;
      font-weight: 500;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .deck-badge {
    padding: 0.2rem 0.55rem;
    border-radius: $radius-pill;
    background: rgba(1, 106, 212, 0.85);
    border: 1px solid rgba(132, 181, 230, 0.5);
    font-family: $font-mono;
    font-size: 0.62rem;
    font-weight: 700;
    color: #ffffff;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .deck-dots {
    display: inline-flex;
    align-items: center;
    gap: 0.32rem;

    button {
      width: 14px;
      height: 5px;
      border-radius: $radius-pill;
      border: none;
      padding: 0;
      background: rgba(255, 255, 255, 0.28);
      cursor: pointer;
      transition: width $transition-fast, background $transition-fast;

      &.active {
        width: 24px;
        background: $accent-blue-light;
      }
    }
  }

  .clients-showcase-frame {
    @include agma-border(44px, 2);
    border-radius: 44px;
    background: rgba(14, 15, 22, 0.56);
    backdrop-filter: blur(22px) saturate(145%);
    -webkit-backdrop-filter: blur(22px) saturate(145%);
    border: 1px solid rgba(255, 255, 255, 0.09);
    padding: clamp(2rem, 4.5vw, 3.75rem);
  }

  .clients-showcase-head {
    display: grid;
    gap: 1.5rem;
    align-items: end;
    padding-bottom: clamp(2rem, 4vw, 3rem);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    margin-bottom: clamp(2rem, 4vw, 3rem);

    @include respond-up(lg) {
      grid-template-columns: 1fr 0.95fr;
      gap: 3rem;
    }
  }

  .clients-frame-title {
    margin: 0;
    font-family: $font-display;
    font-weight: 500;
    font-size: clamp(1.85rem, 3.4vw, 2.75rem);
    line-height: 1.12;
    color: #ffffff;
  }

  .clients-frame-sub {
    margin: 0;
    color: rgba(255, 255, 255, 0.72);
    font-weight: 300;
    font-size: 1rem;
    line-height: 1.6;
  }

  .clients-rows {
    display: grid;
    gap: clamp(2.5rem, 5vw, 4rem);
  }

  .client-row {
    display: grid;
    gap: 2rem;
    align-items: center;

    @include respond-up(lg) {
      grid-template-columns: 0.95fr 1.05fr;
      gap: 3rem;

      &.reversed .client-row__copy {
        order: 2;
      }

      &.reversed .client-row__visual {
        order: 1;
      }
    }

    h4 {
      margin: 0.85rem 0 0.45rem;
      font-family: $font-display;
      font-weight: 500;
      font-size: clamp(1.35rem, 2.2vw, 1.75rem);
      color: #ffffff;
    }

    &__tags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.6rem;
    }

    &__headline {
      margin: 0 0 1rem;
      color: rgba(255, 255, 255, 0.78);
      font-size: 0.96rem;
    }

    &__quote {
      margin: 0 0 1.25rem;
      padding-left: 1rem;
      border-left: 2px solid $accent-cobalt;
      color: rgba(255, 255, 255, 0.86);
      font-size: 0.92rem;
      font-style: italic;
    }

    &__stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.8rem;
      padding: 0.9rem 1rem;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.09);
      margin-bottom: 1.35rem;

      strong {
        display: block;
        font-family: $font-display;
        font-size: 1.08rem;
        font-weight: 500;
        color: #ffffff;
      }

      span {
        font-size: 0.74rem;
        color: $text-muted;
      }
    }

    &__bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    &__visual {
      border-radius: 24px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: #0d0d0d;
      box-shadow: 0 22px 54px rgba(0, 0, 0, 0.62);

      video,
      img {
        width: 100%;
        aspect-ratio: 16 / 10;
        object-fit: cover;
        display: block;
      }
    }
  }

  .live-chip {
    font-family: $font-mono;
    font-size: 0.72rem;
    color: $accent-blue-light;
  }

  .client-author {
    display: flex;
    align-items: center;
    gap: 0.85rem;

    img {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      object-fit: contain;
      padding: 5px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.18);
    }

    strong {
      display: block;
      font-size: 0.92rem;
      color: #ffffff;
    }

    span {
      font-size: 0.76rem;
      color: $text-muted;
    }
  }

  .monogram-avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-family: $font-mono;
    font-weight: 700;
    font-size: 0.82rem;
    background: rgba(1, 106, 212, 0.24);
    border: 1px solid rgba(132, 181, 230, 0.42);
    color: $accent-blue-light;
    flex-shrink: 0;
  }

  .circle-cobalt-btn {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: $accent-cobalt;
    color: #ffffff;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    box-shadow: 0 10px 28px rgba(1, 106, 212, 0.48);
    transition: transform $transition-fast, background $transition-fast, box-shadow $transition-fast;

    &:hover {
      transform: scale(1.06);
      background: #0b7ae8;
      box-shadow: 0 14px 36px rgba(1, 106, 212, 0.65);
    }
  }

  .lightbox {
    position: fixed;
    inset: 0;
    z-index: 110;
    background: rgba(0, 0, 0, 0.88);
    backdrop-filter: blur(16px);
    display: grid;
    place-items: center;
    padding: 1.25rem;

    &__card {
      @include glass-surface(true);
      @include agma-border($radius-lg, 1);
      border-radius: $radius-lg;
      max-width: 860px;
      width: 100%;
      overflow: hidden;
      position: relative;
    }

    &__media {
      background: #0a0d14;

      img,
      video {
        width: 100%;
        max-height: 480px;
        object-fit: cover;
        display: block;
      }

      &.is-doc img {
        object-fit: contain;
        padding: 1rem;
      }
    }

    &__close {
      position: absolute;
      top: 0.85rem;
      right: 0.85rem;
      z-index: 5;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(0, 0, 0, 0.78);
      color: #fff;
      font-size: 1.4rem;
      cursor: pointer;
    }

    &__body {
      padding: 1.6rem 1.8rem;

      p {
        color: $text-secondary;
        margin: 0.75rem 0 1.35rem;
      }
    }

    &__head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;

      h3 {
        margin: 0.5rem 0 0;
        font-family: $font-display;
        font-size: 1.38rem;
        font-weight: 500;
      }
    }

    &__metric {
      font-family: $font-mono;
      font-size: 0.92rem;
      color: $accent-blue-light;
    }

    &__footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    &__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;

    span {
      font-family: $font-mono;
      font-size: 0.75rem;
      padding: 0.28rem 0.65rem;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
    }
  }
</style>
