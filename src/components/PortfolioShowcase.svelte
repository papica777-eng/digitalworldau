<script lang="ts">
  import { onMount } from 'svelte';
  import {
    FLAGSHIP_PROJECTS,
    AGENCY_VS_LEGACY_ROWS,
    type FlagshipIndustry,
    type FlagshipProject,
  } from '../data/agencyData';
  import { projectThreeYearSavingsAudCents } from '../lib/wasm';

  const FLAGSHIP_FILTERS: Array<'All' | FlagshipIndustry> = [
    'All',
    'Hospitality & Food',
    'Sports & Academies',
    'Deep-Tech & Enterprise',
  ];

  type DeviceMode = 'desktop' | 'mobile' | 'split';
  type StageMode = 'motion' | 'scroll' | 'sandbox';

  let selectedFilter = $state<'All' | FlagshipIndustry>('All');
  let activeId = $state<FlagshipProject['id']>('cevapi');
  let deviceMode = $state<DeviceMode>('desktop');
  let stageMode = $state<StageMode>('motion');
  let xrayOpen = $state(false);
  let activeHotspotIdx = $state(0);
  let activeChapterId = $state('hero');
  let scrollDepthPct = $state(0);
  let fullscreenProject = $state<FlagshipProject | null>(null);

  // Atomic Rust/Wasm 36-Month TCO Estimator
  let monthlyDigitalOrdersAud = $state(8000);
  let legacyAppCommissionPct = $state(25);
  let threeYearSavingsCents = $state(7_743_600);

  let scrollViewportEl: HTMLDivElement | undefined = $state();
  let mobileScrollEl: HTMLDivElement | undefined = $state();
  let videoEl: HTMLVideoElement | undefined = $state();
  let theaterSectionEl: HTMLElement | undefined = $state();
  let theaterVisible = $state(true);

  let filteredProjects = $derived(
    selectedFilter === 'All'
      ? FLAGSHIP_PROJECTS
      : FLAGSHIP_PROJECTS.filter((p) => p.industry === selectedFilter)
  );

  let activeProject = $derived<FlagshipProject>(
    FLAGSHIP_PROJECTS.find((p) => p.id === activeId) ?? FLAGSHIP_PROJECTS[0]
  );

  let activeChapter = $derived(
    activeProject.chapters.find((c) => c.id === activeChapterId) ?? activeProject.chapters[0]
  );

  function selectFlagship(id: FlagshipProject['id'], jumpToTheater = false) {
    activeId = id;
    const proj = FLAGSHIP_PROJECTS.find((p) => p.id === id) ?? FLAGSHIP_PROJECTS[0];
    activeChapterId = proj.chapters[0]?.id ?? 'hero';
    activeHotspotIdx = 0;
    scrollDepthPct = 0;
    if (stageMode === 'sandbox' && !proj.allowIframeSandbox) {
      stageMode = 'motion';
    }
    if (scrollViewportEl) scrollViewportEl.scrollTop = 0;
    if (mobileScrollEl) mobileScrollEl.scrollTop = 0;

    if (jumpToTheater && theaterSectionEl) {
      theaterSectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function selectChapter(chapterId: string) {
    activeChapterId = chapterId;
    const ch = activeProject.chapters.find((c) => c.id === chapterId);
    if (!ch) return;
    stageMode = 'scroll';
    scrollDepthPct = ch.scrollPct;
    requestAnimationFrame(() => {
      if (scrollViewportEl && !ch.image) {
        const maxScroll = Math.max(0, scrollViewportEl.scrollHeight - scrollViewportEl.clientHeight);
        scrollViewportEl.scrollTo({
          top: Math.round((maxScroll * ch.scrollPct) / 100),
          behavior: 'smooth',
        });
      } else if (scrollViewportEl) {
        scrollViewportEl.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  function onViewportScroll() {
    if (!scrollViewportEl) return;
    const max = Math.max(1, scrollViewportEl.scrollHeight - scrollViewportEl.clientHeight);
    scrollDepthPct = Math.round((scrollViewportEl.scrollTop / max) * 100);
  }

  function requestBuildLike(proj: FlagshipProject) {
    fullscreenProject = null;
    if (typeof window === 'undefined') return;
    window.dispatchEvent(
      new CustomEvent('dw:select-flagship', {
        detail: {
          id: proj.id,
          name: proj.name,
          domain: proj.domain,
          scope: proj.quotePreset.scope,
          budgetIndex: proj.quotePreset.budgetIndex,
          label: proj.quotePreset.label,
        },
      })
    );
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function formatAudFromCents(cents: number): string {
    return `A$${Math.round(cents / 100).toLocaleString('en-AU')}`;
  }

  onMount(() => {
    const onFocusFlagship = (ev: Event) => {
      const id = (ev as CustomEvent<{ id?: FlagshipProject['id'] }>).detail?.id;
      if (id && FLAGSHIP_PROJECTS.some((p) => p.id === id)) {
        selectedFilter = 'All';
        selectFlagship(id, false);
      }
    };
    window.addEventListener('dw:focus-flagship', onFocusFlagship);

    let obs: IntersectionObserver | undefined;
    if (theaterSectionEl && typeof IntersectionObserver !== 'undefined') {
      obs = new IntersectionObserver(
        ([entry]) => {
          theaterVisible = entry.isIntersecting;
        },
        { threshold: 0.12 }
      );
      obs.observe(theaterSectionEl);
    }

    return () => {
      window.removeEventListener('dw:focus-flagship', onFocusFlagship);
      obs?.disconnect();
    };
  });

  $effect(() => {
    const ordersCents = Math.round(monthlyDigitalOrdersAud * 100);
    const commBps = Math.round(legacyAppCommissionPct * 100);
    let cancelled = false;
    void (async () => {
      const saved = await projectThreeYearSavingsAudCents(ordersCents, commBps, 35_000, 19_900);
      if (!cancelled) {
        threeYearSavingsCents = saved;
      }
    })();
    return () => {
      cancelled = true;
    };
  });

  $effect(() => {
    const _id = activeProject.id;
    const isMotion = stageMode === 'motion' && deviceMode !== 'mobile';
    if (!videoEl) return;
    if (isMotion && theaterVisible) {
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  });
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape') {
      fullscreenProject = null;
    }
  }}
/>

<section
  class="section portfolio-section"
  id="projects"
  aria-labelledby="projects-heading"
  bind:this={theaterSectionEl}
>
  <div class="container">
    <!-- Tight Header + Industry Filter Row -->
    <div class="showroom-header" data-reveal>
      <div>
        <span class="eyebrow">Verified Live Production Portfolio · Australia &amp; EU</span>
        <h2 class="showroom-title" id="projects-heading">
          Four Real Flagships. Alive in Your Browser.
        </h2>
      </div>

      <div class="filter-row" role="tablist" aria-label="Filter flagship portfolio by industry">
        {#each FLAGSHIP_FILTERS as f}
          <button
            type="button"
            role="tab"
            aria-selected={selectedFilter === f}
            class="filter-pill"
            class:active={selectedFilter === f}
            onclick={() => {
              selectedFilter = f;
              const list = f === 'All' ? FLAGSHIP_PROJECTS : FLAGSHIP_PROJECTS.filter((p) => p.industry === f);
              if (list.length > 0 && !list.some((p) => p.id === activeId)) {
                selectFlagship(list[0].id);
              }
            }}
          >
            {f === 'All' ? `All (${FLAGSHIP_PROJECTS.length})` : f}
          </button>
        {/each}
      </div>
    </div>

    <!-- 4-Flagship Instant Command Strip -->
    <div class="command-strip" role="tablist" aria-label="Choose flagship project to inspect" data-reveal>
      {#each filteredProjects as proj (proj.id)}
        <button
          type="button"
          role="tab"
          aria-selected={activeId === proj.id}
          class="command-card"
          class:active={activeId === proj.id}
          style={`--card-accent: ${proj.accentHex}; --card-glow: ${proj.accentGlow};`}
          onclick={() => selectFlagship(proj.id)}
        >
          <div class="command-card__thumb">
            <img
              src={proj.media.thumb}
              alt={`${proj.name} preview`}
              width="720"
              height="450"
              loading="lazy"
              decoding="async"
            />
            <span class="command-card__num">{proj.num}</span>
          </div>
          <div class="command-card__body">
            <span class="command-card__industry">{proj.industry}</span>
            <strong>{proj.name}</strong>
            <span class="command-card__metric">{proj.badgeMetric}</span>
          </div>
        </button>
      {/each}
    </div>

    <!-- COMPACT, ZERO-VOID LIVING HARDWARE STUDIO THEATER -->
    <article
      class="studio-theater"
      style={`--proj-accent: ${activeProject.accentHex}; --proj-glow: ${activeProject.accentGlow};`}
      data-reveal
    >
      <!-- Left: Interactive Multi-Viewport Hardware Stage -->
      <div class="theater-stage">
        <div class="stage-toolbar">
          <div class="tool-group" role="group" aria-label="Switch device viewport">
            <button
              type="button"
              class="tool-btn"
              class:active={deviceMode === 'desktop'}
              onclick={() => (deviceMode = 'desktop')}
            >
              Desktop
            </button>
            <button
              type="button"
              class="tool-btn"
              class:active={deviceMode === 'split'}
              onclick={() => (deviceMode = 'split')}
            >
              Split Sync
            </button>
            <button
              type="button"
              class="tool-btn"
              class:active={deviceMode === 'mobile'}
              onclick={() => (deviceMode = 'mobile')}
            >
              iPhone
            </button>
          </div>

          <div class="tool-group" role="group" aria-label="Switch interaction mode">
            <button
              type="button"
              class="tool-btn"
              class:active={stageMode === 'motion'}
              onclick={() => (stageMode = 'motion')}
            >
              ▶ Motion
            </button>
            <button
              type="button"
              class="tool-btn"
              class:active={stageMode === 'scroll'}
              onclick={() => {
                stageMode = 'scroll';
                activeChapterId = activeProject.chapters[0]?.id ?? 'hero';
              }}
            >
              ↕ Scroll Site
            </button>
            {#if activeProject.allowIframeSandbox}
              <button
                type="button"
                class="tool-btn tool-btn--live"
                class:active={stageMode === 'sandbox'}
                onclick={() => (stageMode = 'sandbox')}
              >
                ⚡ Live
              </button>
            {/if}
          </div>

          <div class="tool-group">
            <button
              type="button"
              class="tool-btn tool-btn--xray"
              class:active={xrayOpen}
              onclick={() => (xrayOpen = !xrayOpen)}
              title="Toggle engineering X-Ray annotations"
            >
              {xrayOpen ? '● X-Ray' : '○ X-Ray'}
            </button>
            <button
              type="button"
              class="tool-btn"
              onclick={() => (fullscreenProject = activeProject)}
              aria-label={`Open ${activeProject.name} in fullscreen inspector`}
              title="Fullscreen interactive inspector"
            >
              ⤢
            </button>
          </div>
        </div>

        <!-- Hardware Viewport Surface -->
        <div class="stage-canvas" class:is-mobile-only={deviceMode === 'mobile'} class:is-split={deviceMode === 'split'}>
          {#if deviceMode !== 'mobile'}
            <div class="desktop-rig">
              <div class="rig-chrome">
                <div class="rig-dots" aria-hidden="true">
                  <span class="r"></span><span class="y"></span><span class="g"></span>
                </div>
                <a href={activeProject.liveUrl} target="_blank" rel="noopener" class="rig-url">
                  <span aria-hidden="true">🔒</span>
                  <span>https://{activeProject.domain}</span>
                  <span>↗</span>
                </a>
                <span class="rig-speed">{activeProject.loadSpeed} · {activeProject.lighthouseScore}</span>
              </div>

              <div class="rig-screen">
                {#if stageMode === 'sandbox' && activeProject.allowIframeSandbox}
                  <div class="sandbox-frame-wrap">
                    <iframe
                      src={activeProject.liveUrl}
                      title={`${activeProject.name} live interactive website`}
                      class="live-iframe"
                      loading="lazy"
                      referrerpolicy="no-referrer-when-downgrade"
                    ></iframe>
                  </div>
                {:else if stageMode === 'motion'}
                  <img
                    src={activeProject.media.desktopHero}
                    alt=""
                    aria-hidden="true"
                    class="stage-poster-underlay"
                    width="1280"
                    height="800"
                    loading="eager"
                    decoding="async"
                  />
                  {#key activeProject.id}
                    <video
                      bind:this={videoEl}
                      class="stage-video"
                      poster={activeProject.media.desktopHero}
                      autoplay
                      muted
                      loop
                      playsinline
                      preload="metadata"
                      width="1280"
                      height="800"
                    >
                      <source src={activeProject.media.videoWebm} type="video/webm" />
                      <source src={activeProject.media.videoMp4} type="video/mp4" />
                    </video>
                  {/key}
                {:else}
                  <div
                    class="scroll-viewport"
                    bind:this={scrollViewportEl}
                    onscroll={onViewportScroll}
                    tabindex="0"
                    aria-label={`Scrollable real capture of ${activeProject.name}`}
                  >
                    {#if activeChapter.image && activeChapter.id !== 'hero' && activeChapter.scrollPct === 0}
                      <img
                        src={activeChapter.image}
                        alt={`${activeProject.name} — ${activeChapter.label}`}
                        class="fullpage-img"
                        loading="eager"
                        decoding="async"
                      />
                    {:else}
                      <img
                        src={activeProject.media.desktopFull}
                        alt={`${activeProject.name} full production desktop website`}
                        class="fullpage-img"
                        loading="eager"
                        decoding="async"
                      />
                    {/if}
                  </div>
                  <div class="scroll-hint-bar">
                    <span>↕ Scroll inside screen to inspect</span>
                    <span class="scroll-pct">{scrollDepthPct}%</span>
                  </div>
                {/if}

                {#if xrayOpen && stageMode !== 'sandbox'}
                  <div class="xray-layer" aria-label="Architectural X-Ray highlights">
                    {#each activeProject.hotspots as hs, idx}
                      <button
                        type="button"
                        class="xray-pin"
                        class:active={activeHotspotIdx === idx}
                        style={`left: ${hs.x}%; top: ${hs.y}%;`}
                        onclick={() => (activeHotspotIdx = idx)}
                        aria-label={hs.label}
                      >
                        <span>0{idx + 1}</span>
                      </button>
                    {/each}

                    {#if activeProject.hotspots[activeHotspotIdx]}
                      <div class="xray-readout" role="status">
                        <span class="xray-kicker">X-RAY · 0{activeHotspotIdx + 1} / 0{activeProject.hotspots.length}</span>
                        <strong>{activeProject.hotspots[activeHotspotIdx].label}</strong>
                        <p>{activeProject.hotspots[activeHotspotIdx].detail}</p>
                      </div>
                    {/if}
                  </div>
                {/if}
              </div>
            </div>
          {/if}

          {#if deviceMode === 'mobile' || deviceMode === 'split'}
            <div class="mobile-rig" class:is-solo={deviceMode === 'mobile'}>
              <div class="mobile-island" aria-hidden="true"></div>
              <div class="mobile-status">
                <span>9:41</span>
                <span>5G · AU</span>
              </div>
              <div class="mobile-viewport" class:is-motion={stageMode === 'motion'} bind:this={mobileScrollEl}>
                {#if stageMode === 'sandbox' && activeProject.allowIframeSandbox && deviceMode === 'mobile'}
                  <iframe
                    src={activeProject.liveUrl}
                    title={`${activeProject.name} live mobile website`}
                    class="live-iframe-mobile"
                    loading="lazy"
                  ></iframe>
                {:else if stageMode === 'motion'}
                  {#each FLAGSHIP_PROJECTS as proj (proj.id)}
                    <img
                      src={proj.media.mobileFull}
                      alt={`${proj.name} live responsive mobile website`}
                      class="mobile-cover-img"
                      class:is-active={proj.id === activeProject.id}
                      loading="eager"
                      decoding="async"
                    />
                  {/each}
                {:else}
                  <img
                    src={activeProject.media.mobileFull}
                    alt={`${activeProject.name} live responsive mobile website`}
                    class="mobile-full-img"
                    loading="eager"
                    decoding="async"
                  />
                {/if}
              </div>
              <div class="mobile-url-pill">
                <span>🔒 {activeProject.domain}</span>
              </div>
              <div class="mobile-homebar" aria-hidden="true"></div>
            </div>
          {/if}
        </div>

        <!-- Chapter / Sub-Page Switcher Strip -->
        <div class="chapter-strip">
          <div class="chapter-pills" role="tablist" aria-label="Jump to website section or sub-app">
            {#each activeProject.chapters as ch (ch.id)}
              <button
                type="button"
                role="tab"
                aria-selected={stageMode === 'scroll' && activeChapterId === ch.id}
                class="chapter-btn"
                class:active={stageMode === 'scroll' && activeChapterId === ch.id}
                onclick={() => selectChapter(ch.id)}
              >
                {ch.label}
              </button>
            {/each}
          </div>
          <p class="chapter-caption">{activeChapter.caption}</p>
        </div>
      </div>

      <!-- Right: Razor-Tight Australian CRO Dossier (Zero Bloat, Exact Height Balance) -->
      <div class="theater-dossier">
        <div class="dossier-head-block">
          <div class="dossier-top">
            <span class="live-status-pill">
              <span class="live-dot" aria-hidden="true"></span>
              LIVE · {activeProject.location}
            </span>
            <span class="dossier-num">{activeProject.num} / 0{FLAGSHIP_PROJECTS.length}</span>
          </div>

          <h3>{activeProject.name}</h3>
          <p class="dossier-headline">{activeProject.headline}</p>
          <p class="dossier-summary">{activeProject.solution}</p>
        </div>

        <!-- Compact 2x2 Verified KPI Grid -->
        <div class="dossier-metrics">
          {#each activeProject.metrics as m}
            <div class="metric-tile">
              <strong>{m.value}</strong>
              <span>{m.label}</span>
            </div>
          {/each}
        </div>

        <!-- Compact Architecture Stack Chips -->
        <div class="stack-chips">
          {#each activeProject.stack as tech}
            <span>{tech}</span>
          {/each}
        </div>

        <!-- Conversion CTAs -->
        <div class="dossier-actions">
          <button
            type="button"
            class="btn btn-primary dossier-cta-main"
            onclick={() => requestBuildLike(activeProject)}
          >
            Build a Platform Like {activeProject.shortName} →
          </button>

          <div class="dossier-sub-links">
            <a href={activeProject.liveUrl} target="_blank" rel="noopener" class="sub-link-btn sub-link-btn--live">
              Visit {activeProject.domain} ↗
            </a>
            {#if activeProject.secondaryUrl && activeProject.secondaryLabel}
              <a href={activeProject.secondaryUrl} target="_blank" rel="noopener" class="sub-link-btn">
                {activeProject.secondaryLabel}
              </a>
            {/if}
          </div>
        </div>
      </div>
    </article>

    <!-- COMPACT AUSTRALIAN MARKET BENCHMARK + RUST/WASM 3-YEAR SAVINGS -->
    <div class="au-advantage-frame" data-reveal>
      <div class="au-adv-head">
        <div>
          <span class="eyebrow">Australian Market Benchmark</span>
          <h3 class="au-adv-title">Why Melbourne &amp; Sydney Founders Leave WordPress Agencies</h3>
        </div>
        <p class="au-adv-lead">
          14-day Sovereign Edge builds vs 12-week WordPress templates — direct Square/Stripe checkout with 0% delivery-app commission and 100% source code IP.
        </p>
      </div>

      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Dimension</th>
              <th>Typical AU WordPress / Elementor Agency</th>
              <th class="col-dw">Digital World AU (Sovereign Edge)</th>
            </tr>
          </thead>
          <tbody>
            {#each AGENCY_VS_LEGACY_ROWS as row}
              <tr>
                <td class="col-dim">{row.dimension}</td>
                <td class="col-legacy">✕ {row.legacyAgency}</td>
                <td class="col-win">✓ {row.digitalWorldAu}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <div class="wasm-savings-bar">
        <div class="wasm-savings-controls">
          <span class="wasm-badge">🦀 Rust / WebAssembly 36-Month Savings Estimator</span>
          <div class="wasm-sliders">
            <label>
              <span>Monthly Online Orders: <strong>A${monthlyDigitalOrdersAud.toLocaleString('en-AU')}</strong></span>
              <input type="range" min="2000" max="40000" step="1000" bind:value={monthlyDigitalOrdersAud} />
            </label>
            <label>
              <span>Legacy App / Platform Fee: <strong>{legacyAppCommissionPct}%</strong></span>
              <input type="range" min="0" max="35" step="1" bind:value={legacyAppCommissionPct} />
            </label>
          </div>
        </div>
        <div class="wasm-savings-output">
          <span>3-Year Savings vs Legacy Apps &amp; WP Upkeep</span>
          <strong>{formatAudFromCents(threeYearSavingsCents)}</strong>
          <a href="#contact" data-preset-quote class="wasm-savings-cta">Lock In Fixed AUD Scope →</a>
        </div>
      </div>
    </div>
  </div>

  <!-- FULLSCREEN CINEMA INSPECTOR MODAL -->
  {#if fullscreenProject}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div
      class="cinema-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${fullscreenProject.name} fullscreen interactive preview`}
      onclick={(e) => {
        if (e.target === e.currentTarget) fullscreenProject = null;
      }}
      onkeydown={(e) => {
        if (e.key === 'Escape') fullscreenProject = null;
      }}
    >
      <div class="cinema-modal__panel" style={`--proj-accent: ${fullscreenProject.accentHex};`}>
        <div class="cinema-modal__bar">
          <div class="cinema-modal__title">
            <span class="live-dot" aria-hidden="true"></span>
            <strong>{fullscreenProject.name}</strong>
            <code>https://{fullscreenProject.domain}</code>
          </div>
          <div class="cinema-modal__actions">
            <button
              type="button"
              class="mini-action-btn"
              onclick={() => fullscreenProject && requestBuildLike(fullscreenProject)}
            >
              Build Like This →
            </button>
            <a
              href={fullscreenProject.liveUrl}
              target="_blank"
              rel="noopener"
              class="mini-action-btn mini-action-btn--live"
            >
              Open Live Site ↗
            </a>
            <button
              type="button"
              class="cinema-modal__close"
              onclick={() => (fullscreenProject = null)}
              aria-label="Close fullscreen inspector"
            >
              ×
            </button>
          </div>
        </div>

        <div class="cinema-modal__body">
          <div class="cinema-modal__desktop">
            <img
              src={fullscreenProject.media.desktopFull}
              alt={`${fullscreenProject.name} full desktop capture`}
            />
          </div>
          <div class="cinema-modal__mobile">
            <span class="modal-col-label">Live Responsive Mobile (390px)</span>
            <div class="modal-phone-scroll">
              <img
                src={fullscreenProject.media.mobileFull}
                alt={`${fullscreenProject.name} full mobile capture`}
              />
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

  @keyframes mobileAutoCruise {
    0%, 10% { object-position: 50% 0%; }
    52%, 62% { object-position: 50% 100%; }
    100% { object-position: 50% 0%; }
  }

  .showroom-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem 1.75rem;
    margin-bottom: 1.4rem;
  }

  .showroom-title {
    @include heading-display;
    font-size: clamp(1.75rem, 3.3vw, 2.65rem);
    margin: 0;
  }

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .filter-pill {
    padding: 0.42rem 0.9rem;
    border-radius: $radius-pill;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.04);
    color: $text-secondary;
    font-family: $font-mono;
    font-size: 0.72rem;
    font-weight: 600;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      border-color: rgba(132, 181, 230, 0.55);
      color: #ffffff;
    }

    &.active {
      background: $accent-cobalt;
      border-color: rgba(132, 181, 230, 0.8);
      color: #ffffff;
      box-shadow: 0 6px 18px rgba(1, 106, 212, 0.42);
    }
  }

  /* 4-Flagship Command Selector Strip */
  .command-strip {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
    margin-bottom: 1.25rem;

    @include respond-up(sm) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @include respond-up(lg) {
      grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
    }
  }

  .command-card {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.55rem;
    border-radius: 16px;
    background: rgba(12, 16, 28, 0.76);
    border: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    text-align: left;
    cursor: pointer;
    transition: transform $transition-fast, border-color $transition-fast, box-shadow $transition-fast, background $transition-fast;

    &:hover {
      transform: translateY(-2px);
      border-color: rgba(255, 255, 255, 0.25);
      background: rgba(18, 24, 42, 0.9);
    }

    &.active {
      border-color: var(--card-accent);
      background: rgba(15, 22, 40, 0.96);
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.52), 0 0 22px var(--card-glow);

      .command-card__num {
        background: var(--card-accent);
        color: #050810;
      }
    }

    &__thumb {
      position: relative;
      width: 72px;
      height: 48px;
      border-radius: 9px;
      overflow: hidden;
      flex-shrink: 0;
      background: #05070e;
      border: 1px solid rgba(255, 255, 255, 0.12);

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: top center;
      }
    }

    &__num {
      position: absolute;
      top: 3px;
      left: 3px;
      padding: 1px 5px;
      border-radius: 5px;
      background: rgba(5, 8, 16, 0.86);
      color: #ffffff;
      font-family: $font-mono;
      font-size: 0.56rem;
      font-weight: 700;
    }

    &__body {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 1px;

      strong {
        font-family: $font-display;
        font-size: 0.78rem;
        font-weight: 500;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    &__industry {
      font-family: $font-mono;
      font-size: 0.58rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--card-accent);
    }

    &__metric {
      font-family: $font-mono;
      font-size: 0.62rem;
      color: rgba(255, 255, 255, 0.62);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  /* COMPACT, ZERO-VOID STUDIO THEATER */
  .studio-theater {
    @include agma-border(28px, 1);
    border-radius: 28px;
    background: linear-gradient(160deg, rgba(13, 18, 32, 0.92), rgba(6, 9, 18, 0.98));
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 28px 72px rgba(0, 0, 0, 0.7), 0 0 48px var(--proj-glow);
    overflow: hidden;
    display: grid;
    grid-template-columns: 1fr;
    margin-bottom: clamp(2.25rem, 4.5vw, 3.5rem);

    @include respond-up(lg) {
      grid-template-columns: 1.28fr 0.82fr;
      align-items: stretch;
    }
  }

  .theater-stage {
    padding: clamp(0.95rem, 1.8vw, 1.35rem);
    background: radial-gradient(ellipse 80% 65% at 50% 20%, var(--proj-glow), rgba(4, 6, 13, 0.96) 72%);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.75rem;

    @include respond-up(lg) {
      border-bottom: none;
      border-right: 1px solid rgba(255, 255, 255, 0.08);
    }
  }

  .stage-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem;
  }

  .tool-group {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    padding: 0.22rem;
    border-radius: $radius-pill;
    background: rgba(5, 8, 16, 0.78);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .tool-btn {
    padding: 0.3rem 0.68rem;
    border-radius: $radius-pill;
    border: none;
    background: transparent;
    color: rgba(255, 255, 255, 0.72);
    font-family: $font-mono;
    font-size: 0.67rem;
    font-weight: 600;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.08);
    }

    &.active {
      background: #ffffff;
      color: #050810;
    }

    &--live.active {
      background: $accent-emerald;
      color: #03150e;
    }

    &--xray.active {
      background: var(--proj-accent);
      color: #050810;
    }
  }

  .stage-canvas {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;

    &.is-split {
      padding-right: clamp(0.85rem, 3.5vw, 2.75rem);
      padding-bottom: 1.15rem;
    }
  }

  .desktop-rig {
    width: 100%;
    border-radius: 15px;
    overflow: hidden;
    background: #070a12;
    border: 1.5px solid rgba(148, 163, 184, 0.28);
    box-shadow: 0 20px 48px rgba(0, 0, 0, 0.7);
  }

  .rig-chrome {
    height: 32px;
    padding-inline: 0.7rem;
    background: rgba(11, 15, 26, 0.98);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.55rem;
  }

  .rig-dots {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;

    span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .r { background: #ff5f56; }
    .y { background: #ffbd2e; }
    .g { background: #27c93f; }
  }

  .rig-url {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.14rem 0.7rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.055);
    border: 1px solid rgba(255, 255, 255, 0.1);
    font-family: $font-mono;
    font-size: 0.66rem;
    color: #e2e8f0;
    max-width: 260px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &:hover {
      border-color: var(--proj-accent);
      color: #ffffff;
    }
  }

  .rig-speed {
    display: none;
    font-family: $font-mono;
    font-size: 0.62rem;
    font-weight: 700;
    color: $accent-emerald;
    white-space: nowrap;

    @include respond-up(sm) {
      display: inline;
    }
  }

  .rig-screen {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
    background: #03050a;
    overflow: hidden;
  }

  .stage-poster-underlay {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
    z-index: 0;
  }

  .stage-video {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }

  .scroll-viewport {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: var(--proj-accent) rgba(255, 255, 255, 0.08);

    .fullpage-img {
      width: 100%;
      height: auto;
      display: block;
    }
  }

  .scroll-hint-bar {
    position: absolute;
    inset-inline: 0.6rem;
    bottom: 0.5rem;
    padding: 0.25rem 0.68rem;
    border-radius: $radius-pill;
    background: rgba(4, 7, 15, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.14);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: $font-mono;
    font-size: 0.62rem;
    color: rgba(255, 255, 255, 0.86);
    pointer-events: none;
  }

  .scroll-pct {
    color: var(--proj-accent);
    font-weight: 700;
  }

  .sandbox-frame-wrap {
    width: 100%;
    height: 100%;
    overflow: hidden;
    position: relative;
  }

  .live-iframe {
    width: 1440px;
    height: 900px;
    border: none;
    transform-origin: top left;
    transform: scale(0.51);
  }

  .xray-layer {
    position: absolute;
    inset: 0;
    background: rgba(3, 6, 14, 0.34);
    z-index: 6;
  }

  .xray-pin {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid #ffffff;
    background: var(--proj-accent);
    color: #050810;
    font-family: $font-mono;
    font-size: 0.64rem;
    font-weight: 800;
    display: grid;
    place-items: center;
    cursor: pointer;
    box-shadow: 0 0 0 5px rgba(255, 255, 255, 0.16), 0 6px 16px rgba(0, 0, 0, 0.65);
    transition: transform $transition-fast;

    &:hover,
    &.active {
      transform: translate(-50%, -50%) scale(1.16);
    }
  }

  .xray-readout {
    position: absolute;
    left: 0.75rem;
    right: 0.75rem;
    bottom: 0.75rem;
    padding: 0.72rem 0.9rem;
    border-radius: 12px;
    background: rgba(5, 8, 18, 0.94);
    border: 1px solid var(--proj-accent);
    backdrop-filter: blur(14px);

    .xray-kicker {
      display: block;
      font-family: $font-mono;
      font-size: 0.6rem;
      color: var(--proj-accent);
      font-weight: 700;
      margin-bottom: 0.16rem;
    }

    strong {
      display: block;
      font-size: 0.84rem;
      color: #ffffff;
      margin-bottom: 0.2rem;
    }

    p {
      margin: 0;
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.82);
      line-height: 1.4;
    }
  }

  /* Titanium iPhone 16 Pro Mobile Rig */
  .mobile-rig {
    position: absolute;
    right: 0.25rem;
    bottom: 0.15rem;
    width: clamp(128px, 26%, 172px);
    aspect-ratio: 9 / 19.3;
    background: linear-gradient(155deg, #3c4a5f 0%, #0d1322 48%, #03050b 100%);
    border: 2px solid rgba(203, 213, 225, 0.4);
    border-radius: 26px;
    padding: 0.36rem;
    box-shadow: 0 22px 48px rgba(0, 0, 0, 0.86), 0 0 24px var(--proj-glow);
    display: flex;
    flex-direction: column;
    z-index: 4;

    &.is-solo {
      position: relative;
      right: auto;
      bottom: auto;
      width: min(230px, 72vw);
    }
  }

  .mobile-island {
    position: absolute;
    top: 0.62rem;
    left: 50%;
    transform: translateX(-50%);
    width: 34%;
    height: 9px;
    border-radius: $radius-pill;
    background: #020308;
    z-index: 5;
  }

  .mobile-status {
    display: flex;
    justify-content: space-between;
    padding: 0.28rem 0.65rem 0.18rem;
    font-family: $font-mono;
    font-size: 0.54rem;
    color: rgba(255, 255, 255, 0.78);
    background: #050810;
    border-radius: 18px 18px 0 0;
  }

  .mobile-viewport {
    position: relative;
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    background: #04060d;
    scrollbar-width: none;

    &.is-motion {
      overflow: hidden;
    }

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .mobile-cover-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 0%;
    display: block;
    opacity: 0;
    transition: opacity 420ms ease;
    pointer-events: none;

    &.is-active {
      opacity: 1;
      z-index: 1;
      animation: mobileAutoCruise 16s ease-in-out infinite;
    }

    &:hover {
      animation-play-state: paused;
    }

    @media (prefers-reduced-motion: reduce) {
      animation: none !important;
    }
  }

  .mobile-full-img {
    width: 100%;
    height: auto;
    display: block;
  }

  .live-iframe-mobile {
    width: 100%;
    height: 100%;
    border: none;
  }

  .mobile-url-pill {
    padding: 0.22rem 0.45rem;
    background: #080c17;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 0 0 18px 18px;
    text-align: center;
    font-family: $font-mono;
    font-size: 0.52rem;
    color: rgba(255, 255, 255, 0.72);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-homebar {
    position: absolute;
    bottom: 0.52rem;
    left: 50%;
    transform: translateX(-50%);
    width: 34%;
    height: 3px;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.55);
  }

  /* Chapter Strip */
  .chapter-strip {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .chapter-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.38rem;
  }

  .chapter-btn {
    padding: 0.3rem 0.7rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.045);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.76);
    font-family: $font-mono;
    font-size: 0.65rem;
    font-weight: 600;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      border-color: var(--proj-accent);
      color: #ffffff;
    }

    &.active {
      background: var(--proj-accent);
      border-color: var(--proj-accent);
      color: #050810;
    }
  }

  .chapter-caption {
    margin: 0;
    font-size: 0.74rem;
    color: rgba(255, 255, 255, 0.62);
  }

  /* Right Case Study Dossier — Compact & Balanced */
  .theater-dossier {
    padding: clamp(1.2rem, 2.2vw, 1.75rem);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.9rem;

    h3 {
      margin: 0.55rem 0 0.35rem;
      font-family: $font-display;
      font-size: clamp(1.38rem, 2.2vw, 1.78rem);
      font-weight: 500;
      letter-spacing: -0.025em;
      color: #ffffff;
    }
  }

  .dossier-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .live-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.42rem;
    padding: 0.26rem 0.68rem;
    border-radius: $radius-pill;
    background: rgba(0, 245, 160, 0.11);
    border: 1px solid rgba(0, 245, 160, 0.36);
    font-family: $font-mono;
    font-size: 0.62rem;
    font-weight: 700;
    color: $accent-emerald;
  }

  .live-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: $accent-emerald;
    box-shadow: 0 0 8px $accent-emerald;
  }

  .dossier-num {
    font-family: $font-mono;
    font-size: 0.7rem;
    color: rgba(255, 255, 255, 0.46);
  }

  .dossier-headline {
    margin: 0 0 0.55rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--proj-accent);
    line-height: 1.42;
  }

  .dossier-summary {
    margin: 0;
    font-size: 0.84rem;
    line-height: 1.56;
    color: rgba(255, 255, 255, 0.78);
  }

  .dossier-metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.55rem;
  }

  .metric-tile {
    padding: 0.65rem 0.78rem;
    border-radius: 13px;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.09);

    strong {
      display: block;
      font-family: $font-display;
      font-size: 0.96rem;
      font-weight: 500;
      color: #ffffff;
    }

    span {
      font-family: $font-mono;
      font-size: 0.64rem;
      color: rgba(255, 255, 255, 0.56);
    }
  }

  .stack-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.36rem;

    span {
      padding: 0.22rem 0.56rem;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.055);
      border: 1px solid rgba(255, 255, 255, 0.1);
      font-family: $font-mono;
      font-size: 0.66rem;
      color: #cbd5e1;
    }
  }

  .dossier-actions {
    display: flex;
    flex-direction: column;
    gap: 0.52rem;
  }

  .dossier-cta-main {
    width: 100%;
    padding-block: 0.8rem;
  }

  .dossier-sub-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .sub-link-btn {
    flex: 1;
    min-width: 130px;
    text-align: center;
    padding: 0.5rem 0.78rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.14);
    font-family: $font-mono;
    font-size: 0.69rem;
    font-weight: 600;
    color: #e2e8f0;
    transition: all $transition-fast;

    &:hover {
      border-color: var(--proj-accent);
      color: #ffffff;
      background: rgba(255, 255, 255, 0.1);
    }

    &--live {
      border-color: rgba(0, 245, 160, 0.36);
      color: $accent-emerald;
    }
  }

  /* COMPACT AUSTRALIAN AGENCY ADVANTAGE MATRIX */
  .au-advantage-frame {
    @include agma-border(28px, 2);
    border-radius: 28px;
    background: rgba(11, 15, 26, 0.84);
    border: 1px solid rgba(255, 255, 255, 0.1);
    padding: clamp(1.35rem, 2.8vw, 2.15rem);
  }

  .au-adv-head {
    display: grid;
    gap: 0.85rem;
    margin-bottom: 1.25rem;

    @include respond-up(lg) {
      grid-template-columns: 1.15fr 0.85fr;
      align-items: end;
      gap: 1.75rem;
    }
  }

  .au-adv-title {
    margin: 0;
    font-family: $font-display;
    font-size: clamp(1.3rem, 2.3vw, 1.85rem);
    font-weight: 500;
    line-height: 1.15;
    color: #ffffff;
  }

  .au-adv-lead {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.55;
    color: $text-secondary;
  }

  .compare-table-wrap {
    width: 100%;
    overflow-x: auto;
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 1.15rem;
  }

  .compare-table {
    width: 100%;
    min-width: 620px;
    border-collapse: collapse;
    font-size: 0.83rem;

    th {
      text-align: left;
      padding: 0.72rem 0.95rem;
      background: rgba(255, 255, 255, 0.04);
      font-family: $font-mono;
      font-size: 0.67rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(255, 255, 255, 0.64);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);

      &.col-dw {
        background: rgba(1, 106, 212, 0.22);
        color: $accent-emerald;
      }
    }

    td {
      padding: 0.7rem 0.95rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      vertical-align: top;
      line-height: 1.42;
    }

    tbody tr:last-child td {
      border-bottom: none;
    }

    .col-dim {
      font-weight: 700;
      color: #ffffff;
      width: 22%;
    }

    .col-legacy {
      color: #fda4af;
      width: 37%;
    }

    .col-win {
      color: #d1fae5;
      background: rgba(1, 106, 212, 0.08);
      font-weight: 500;
      width: 41%;
    }
  }

  .wasm-savings-bar {
    display: grid;
    gap: 1rem;
    padding: 1rem 1.2rem;
    border-radius: 18px;
    background: linear-gradient(135deg, rgba(1, 106, 212, 0.16), rgba(0, 245, 160, 0.08));
    border: 1px solid rgba(0, 245, 160, 0.34);

    @include respond-up(lg) {
      grid-template-columns: 1.4fr 0.8fr;
      align-items: center;
    }
  }

  .wasm-badge {
    display: inline-block;
    font-family: $font-mono;
    font-size: 0.66rem;
    font-weight: 700;
    color: $accent-emerald;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 0.55rem;
  }

  .wasm-sliders {
    display: grid;
    gap: 0.8rem;

    @include respond-up(sm) {
      grid-template-columns: 1fr 1fr;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      font-size: 0.78rem;
      color: rgba(255, 255, 255, 0.82);

      strong {
        color: #ffffff;
        font-family: $font-mono;
      }

      input[type='range'] {
        width: 100%;
        accent-color: $accent-emerald;
        cursor: pointer;
      }
    }
  }

  .wasm-savings-output {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding-top: 0.7rem;
    border-top: 1px solid rgba(255, 255, 255, 0.12);

    @include respond-up(lg) {
      padding-top: 0;
      padding-left: 1.2rem;
      border-top: none;
      border-left: 1px solid rgba(255, 255, 255, 0.14);
    }

    span {
      font-size: 0.73rem;
      color: rgba(255, 255, 255, 0.72);
    }

    strong {
      font-family: $font-display;
      font-size: clamp(1.5rem, 2.7vw, 2.1rem);
      font-weight: 600;
      color: $accent-emerald;
      letter-spacing: -0.025em;
    }
  }

  .wasm-savings-cta {
    align-self: flex-start;
    margin-top: 0.15rem;
    font-family: $font-mono;
    font-size: 0.73rem;
    font-weight: 700;
    color: $accent-blue-light;
    border-bottom: 1px solid rgba(132, 181, 230, 0.5);

    &:hover {
      color: #ffffff;
    }
  }

  .mini-action-btn {
    padding: 0.36rem 0.72rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: #ffffff;
    font-family: $font-mono;
    font-size: 0.68rem;
    font-weight: 600;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      background: rgba(255, 255, 255, 0.14);
    }

    &--live {
      background: rgba(0, 245, 160, 0.14);
      border-color: rgba(0, 245, 160, 0.42);
      color: $accent-emerald;

      &:hover {
        background: $accent-emerald;
        color: #04150e;
      }
    }
  }

  /* FULLSCREEN CINEMA INSPECTOR MODAL */
  .cinema-modal {
    position: fixed;
    inset: 0;
    z-index: 120;
    background: rgba(2, 4, 10, 0.92);
    backdrop-filter: blur(18px);
    display: grid;
    place-items: center;
    padding: clamp(0.65rem, 2vw, 1.5rem);

    &__panel {
      width: min(1320px, 100%);
      height: min(88vh, 860px);
      border-radius: 24px;
      background: #070b14;
      border: 1px solid var(--proj-accent);
      box-shadow: 0 32px 96px rgba(0, 0, 0, 0.85);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    &__bar {
      padding: 0.75rem 1.1rem;
      background: #0b101d;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    &__title {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;

      strong {
        font-family: $font-display;
        font-size: 0.96rem;
        color: #ffffff;
      }

      code {
        font-family: $font-mono;
        font-size: 0.72rem;
        color: $accent-emerald;
        background: rgba(255, 255, 255, 0.06);
        padding: 0.16rem 0.55rem;
        border-radius: $radius-pill;
      }
    }

    &__actions {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    &__close {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      font-size: 1.25rem;
      cursor: pointer;
    }

    &__body {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
      padding: 1rem;
      overflow: hidden;

      @include respond-up(lg) {
        grid-template-columns: 1fr 290px;
      }
    }

    &__desktop {
      height: 100%;
      overflow-y: auto;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: #03050a;

      img {
        width: 100%;
        height: auto;
        display: block;
      }
    }

    &__mobile {
      display: none;
      flex-direction: column;
      gap: 0.5rem;
      min-height: 0;

      @include respond-up(lg) {
        display: flex;
      }
    }
  }

  .modal-col-label {
    font-family: $font-mono;
    font-size: 0.66rem;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.62);
    text-align: center;
  }

  .modal-phone-scroll {
    flex: 1;
    overflow-y: auto;
    border-radius: 26px;
    border: 3px solid rgba(203, 213, 225, 0.38);
    background: #04060d;

    img {
      width: 100%;
      height: auto;
      display: block;
    }
  }
</style>
