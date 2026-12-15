<script lang="ts">
  import { onMount } from 'svelte';
  import {
    FLAGSHIP_PROJECTS,
    AGENCY_VS_LEGACY_ROWS,
    WEBSITE_TEMPLATES,
    type FlagshipIndustry,
    type FlagshipProject,
    type TemplateBlueprint,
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
  let showBlueprints = $state(false);
  let lightboxTemplate = $state<TemplateBlueprint | null>(null);

  // Interactive Rust/Wasm 3-Year Savings Estimator (Legacy WP + App Tax vs Digital World AU)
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

  function selectTemplateForQuote(tpl: TemplateBlueprint) {
    lightboxTemplate = null;
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent<TemplateBlueprint>('dw:select-template', { detail: tpl }));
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
        { threshold: 0.15 }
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
      lightboxTemplate = null;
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
    <!-- Section Header + Australian Results-First Filter Deck -->
    <div class="showroom-header" data-reveal>
      <span class="eyebrow">Verified Live Production Portfolio · Australia &amp; EU</span>
      <h2 class="showroom-title" id="projects-heading">
        Four Real Flagships. Alive Right Inside Your Browser.
      </h2>
      <p class="showroom-sub">
        Don’t judge an agency by static mockups. Switch between Desktop &amp; Mobile hardware frames, scroll through every live site top-to-bottom, inspect architectural X-Ray callouts, or open the real production URLs yourself.
      </p>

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
            {f === 'All' ? `All Flagships (${FLAGSHIP_PROJECTS.length})` : f}
          </button>
        {/each}
      </div>
    </div>

    <!-- 4-Flagship Command Selector Strip -->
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

    <!-- PART A: THE LIVING HARDWARE STUDIO THEATER -->
    <article
      class="studio-theater"
      style={`--proj-accent: ${activeProject.accentHex}; --proj-glow: ${activeProject.accentGlow};`}
      data-reveal
    >
      <!-- Left: Interactive Multi-Viewport Hardware Stage -->
      <div class="theater-stage">
        <div class="stage-toolbar">
          <!-- Device Switcher -->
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

          <!-- Experience Mode Switcher -->
          <div class="tool-group" role="group" aria-label="Switch interaction mode">
            <button
              type="button"
              class="tool-btn"
              class:active={stageMode === 'motion'}
              onclick={() => (stageMode = 'motion')}
            >
              ▶ Motion Tour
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
                ⚡ Live Site
              </button>
            {/if}
          </div>

          <!-- X-Ray + Fullscreen -->
          <div class="tool-group">
            <button
              type="button"
              class="tool-btn tool-btn--xray"
              class:active={xrayOpen}
              onclick={() => (xrayOpen = !xrayOpen)}
              title="Toggle engineering X-Ray annotations"
            >
              {xrayOpen ? '● X-Ray On' : '○ X-Ray'}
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
            <!-- Realistic Titanium Desktop Browser Frame -->
            <div class="desktop-rig">
              <div class="rig-chrome">
                <div class="rig-dots" aria-hidden="true">
                  <span class="r"></span><span class="y"></span><span class="g"></span>
                </div>
                <a href={activeProject.liveUrl} target="_blank" rel="noopener" class="rig-url">
                  <span class="ssl-lock" aria-hidden="true">🔒</span>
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
                  <!-- Interactive Full-Page Scrollable Webpage -->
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
                    <span>↕ Scroll inside screen to explore the real page</span>
                    <span class="scroll-pct">{scrollDepthPct}%</span>
                  </div>
                {/if}

                <!-- Engineering X-Ray Overlay Pins -->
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
            <!-- Realistic Titanium iPhone 16 Pro Frame -->
            <div class="mobile-rig" class:is-solo={deviceMode === 'mobile'}>
              <div class="mobile-island" aria-hidden="true"></div>
              <div class="mobile-status">
                <span>9:41</span>
                <span>5G · AU</span>
              </div>
              <div class="mobile-viewport" bind:this={mobileScrollEl}>
                {#if stageMode === 'sandbox' && activeProject.allowIframeSandbox && deviceMode === 'mobile'}
                  <iframe
                    src={activeProject.liveUrl}
                    title={`${activeProject.name} live mobile website`}
                    class="live-iframe-mobile"
                    loading="lazy"
                  ></iframe>
                {:else}
                  {#key activeProject.id}
                    <img
                      src={activeProject.media.mobileFull}
                      alt={`${activeProject.name} live responsive mobile website`}
                      class="mobile-full-img"
                      class:auto-glide={stageMode === 'motion'}
                      loading="eager"
                      decoding="async"
                    />
                  {/key}
                {/if}
              </div>
              <div class="mobile-url-pill">
                <span>🔒 {activeProject.domain}</span>
              </div>
              <div class="mobile-homebar" aria-hidden="true"></div>
            </div>
          {/if}
        </div>

        <!-- Chapter / Sub-Page Switcher Bar -->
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

      <!-- Right: Australian CRO Case Study Dossier -->
      <div class="theater-dossier">
        <div class="dossier-top">
          <span class="live-status-pill">
            <span class="live-dot" aria-hidden="true"></span>
            LIVE IN PRODUCTION · {activeProject.location}
          </span>
          <span class="dossier-num">{activeProject.num} / 0{FLAGSHIP_PROJECTS.length}</span>
        </div>

        <h3>{activeProject.name}</h3>
        <p class="dossier-headline">{activeProject.headline}</p>

        <div class="narrative-stack">
          <div class="narrative-box">
            <span class="narrative-lbl">The Commercial Challenge</span>
            <p>{activeProject.challenge}</p>
          </div>
          <div class="narrative-box narrative-box--solution">
            <span class="narrative-lbl">What We Engineered</span>
            <p>{activeProject.solution}</p>
          </div>
        </div>

        <!-- 2x2 Verified Performance & ROI Metrics -->
        <div class="dossier-metrics">
          {#each activeProject.metrics as m}
            <div class="metric-tile">
              <strong>{m.value}</strong>
              <span>{m.label}</span>
            </div>
          {/each}
        </div>

        <!-- Architecture Stack Chips -->
        <div class="stack-chips">
          {#each activeProject.stack as tech}
            <span>{tech}</span>
          {/each}
        </div>

        <blockquote class="dossier-quote">
          “{activeProject.proofQuote}”
          <footer>— <strong>{activeProject.author}</strong>, {activeProject.authorRole}</footer>
        </blockquote>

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

    <!-- PART B: ALL 4 FLAGSHIPS SIMULTANEOUS LIVING BENTO GALLERY -->
    <div class="bento-head" data-reveal>
      <div>
        <span class="eyebrow">Side-by-Side Live Proof</span>
        <h3 class="bento-title">Every Flagship — Desktop &amp; Mobile in Motion</h3>
      </div>
      <p class="bento-hint">Hover any screen to glide through the live production layout, or click to launch the interactive studio inspector.</p>
    </div>

    <div class="flagship-bento-grid" data-reveal>
      {#each FLAGSHIP_PROJECTS as proj (proj.id)}
        <article
          class="bento-proj-card"
          class:is-selected={activeId === proj.id}
          style={`--card-accent: ${proj.accentHex}; --card-glow: ${proj.accentGlow};`}
          data-glow-card
        >
          <div class="bento-browser-bar">
            <div class="rig-dots" aria-hidden="true">
              <span class="r"></span><span class="y"></span><span class="g"></span>
            </div>
            <a href={proj.liveUrl} target="_blank" rel="noopener" class="bento-url">
              <span>🔒 {proj.domain}</span>
            </a>
            <span class="bento-speed">{proj.loadSpeed}</span>
          </div>

          <button
            type="button"
            class="bento-stage-btn"
            onclick={() => selectFlagship(proj.id, true)}
            aria-label={`Load ${proj.name} in interactive hardware theater`}
          >
            <div class="bento-desktop-screen">
              <img
                src={proj.media.desktopFull}
                alt={`${proj.name} full production desktop website`}
                class="bento-glide-img"
                width="1280"
                height="2400"
                loading="lazy"
                decoding="async"
              />
            </div>

            <!-- Corner Floating Real Mobile Screen -->
            <div class="bento-mini-phone" aria-hidden="true">
              <img
                src={proj.media.mobileHero}
                alt=""
                width="390"
                height="844"
                loading="lazy"
                decoding="async"
              />
            </div>

            <span class="bento-hover-pill">Inspect Interactive ↑</span>
          </button>

          <div class="bento-card-body">
            <div class="bento-meta-row">
              <span class="bento-cat">{proj.num} · {proj.category}</span>
              <span class="bento-kpi">{proj.badgeMetric}</span>
            </div>
            <h4>{proj.name}</h4>
            <p>{proj.headline}</p>

            <div class="bento-card-foot">
              <div class="bento-tags">
                {#each proj.stack.slice(0, 3) as s}
                  <span>{s}</span>
                {/each}
              </div>
              <div class="bento-card-actions">
                <button
                  type="button"
                  class="mini-action-btn"
                  onclick={() => (fullscreenProject = proj)}
                >
                  ⤢ Inspect
                </button>
                <a href={proj.liveUrl} target="_blank" rel="noopener" class="mini-action-btn mini-action-btn--live">
                  Live ↗
                </a>
              </div>
            </div>
          </div>
        </article>
      {/each}
    </div>

    <!-- PART C: AUSTRALIAN AGENCY ADVANTAGE MATRIX + RUST/WASM 3-YEAR SAVINGS -->
    <div class="au-advantage-frame" data-reveal>
      <div class="au-adv-head">
        <div>
          <span class="eyebrow">Australian Market Benchmark</span>
          <h3 class="au-adv-title">Why Melbourne &amp; Sydney Founders Switch From Traditional WordPress Agencies</h3>
        </div>
        <p class="au-adv-lead">
          Typical Australian agencies bill A$4,000–A$12,000 for slow 12-week Elementor templates that still redirect customers to third-party checkout. Here is the engineering difference you get with Digital World AU.
        </p>
      </div>

      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Commercial Dimension</th>
              <th>Typical AU WordPress / Template Agency</th>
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

      <!-- Atomic Rust/WebAssembly 3-Year Platform Savings Calculator -->
      <div class="wasm-savings-bar">
        <div class="wasm-savings-controls">
          <span class="wasm-badge">🦀 Rust / WebAssembly 36-Month TCO Estimator</span>
          <div class="wasm-sliders">
            <label>
              <span>Monthly Online Orders: <strong>A${monthlyDigitalOrdersAud.toLocaleString('en-AU')}</strong></span>
              <input type="range" min="2000" max="40000" step="1000" bind:value={monthlyDigitalOrdersAud} />
            </label>
            <label>
              <span>Legacy App / Platform Drag: <strong>{legacyAppCommissionPct}%</strong></span>
              <input type="range" min="0" max="35" step="1" bind:value={legacyAppCommissionPct} />
            </label>
          </div>
        </div>
        <div class="wasm-savings-output">
          <span>Estimated 3-Year Savings vs Legacy Apps &amp; WP Upkeep</span>
          <strong>{formatAudFromCents(threeYearSavingsCents)}</strong>
          <a href="#contact" data-preset-quote class="wasm-savings-cta">Lock In Fixed AUD Scope →</a>
        </div>
      </div>
    </div>

    <!-- PART D: OPTIONAL STARTING INDUSTRY BLUEPRINTS (Secondary Drawer) -->
    <div class="blueprints-drawer-wrap" data-reveal>
      <div class="blueprints-bar">
        <div>
          <span class="bp-kicker">Need a Fast Starting Direction for Your Industry?</span>
          <strong>Browse 8 Pre-Engineered Australian Industry Blueprints</strong>
        </div>
        <button
          type="button"
          class="btn btn-ghost"
          aria-expanded={showBlueprints}
          onclick={() => (showBlueprints = !showBlueprints)}
        >
          {showBlueprints ? 'Hide Industry Blueprints −' : 'Explore 8 Industry Blueprints +'}
        </button>
      </div>

      {#if showBlueprints}
        <div class="blueprints-grid">
          {#each WEBSITE_TEMPLATES as tpl (tpl.id)}
            <article class="tpl-card">
              <button
                type="button"
                class="tpl-card__preview"
                onclick={() => (lightboxTemplate = tpl)}
                aria-label={`Preview ${tpl.name} blueprint`}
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
                <button type="button" class="tpl-use-btn" onclick={() => selectTemplateForQuote(tpl)}>
                  Use Style →
                </button>
              </div>
            </article>
          {/each}
        </div>
      {/if}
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

  <!-- TEMPLATE BLUEPRINT LIGHTBOX -->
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
              <span class="tag">{lightboxTemplate.industry} • {lightboxTemplate.styleLabel}</span>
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

  @keyframes bentoHoverGlide {
    0% { transform: translate3d(0, 0, 0); }
    100% { transform: translate3d(0, calc(-100% + 260px), 0); }
  }

  @keyframes mobileAutoCruise {
    0%, 10% { transform: translate3d(0, 0, 0); }
    55%, 65% { transform: translate3d(0, calc(-100% + 360px), 0); }
    100% { transform: translate3d(0, 0, 0); }
  }

  .showroom-header {
    text-align: center;
    max-width: 820px;
    margin: 0 auto 2.25rem;
  }

  .showroom-title {
    @include heading-display;
    font-size: clamp(1.95rem, 4vw, 3.25rem);
    margin: 0 0 0.85rem;
  }

  .showroom-sub {
    margin: 0 auto 1.5rem;
    font-size: clamp(0.96rem, 1.3vw, 1.1rem);
    color: $text-secondary;
    line-height: 1.65;
    max-width: 68ch;
  }

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.55rem;
  }

  .filter-pill {
    padding: 0.48rem 1.05rem;
    border-radius: $radius-pill;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.04);
    color: $text-secondary;
    font-family: $font-mono;
    font-size: 0.74rem;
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
      box-shadow: 0 8px 22px rgba(1, 106, 212, 0.42);
    }
  }

  /* 4-Flagship Command Selector Strip */
  .command-strip {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.9rem;
    margin-bottom: 1.75rem;

    @include respond-up(sm) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @include respond-up(lg) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .command-card {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 0.65rem;
    border-radius: 18px;
    background: rgba(12, 16, 28, 0.74);
    border: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    text-align: left;
    cursor: pointer;
    transition: transform $transition-fast, border-color $transition-fast, box-shadow $transition-fast, background $transition-fast;

    &:hover {
      transform: translateY(-2px);
      border-color: rgba(255, 255, 255, 0.25);
      background: rgba(18, 24, 42, 0.88);
    }

    &.active {
      border-color: var(--card-accent);
      background: rgba(15, 22, 40, 0.96);
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.55), 0 0 24px var(--card-glow);

      .command-card__num {
        background: var(--card-accent);
        color: #050810;
      }
    }

    &__thumb {
      position: relative;
      width: 78px;
      height: 54px;
      border-radius: 10px;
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
      top: 4px;
      left: 4px;
      padding: 1px 5px;
      border-radius: 5px;
      background: rgba(5, 8, 16, 0.86);
      color: #ffffff;
      font-family: $font-mono;
      font-size: 0.58rem;
      font-weight: 700;
    }

    &__body {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 2px;

      strong {
        font-family: $font-display;
        font-size: 0.8rem;
        font-weight: 500;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    &__industry {
      font-family: $font-mono;
      font-size: 0.6rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--card-accent);
    }

    &__metric {
      font-family: $font-mono;
      font-size: 0.64rem;
      color: rgba(255, 255, 255, 0.62);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  /* PART A: MAIN LIVING STUDIO THEATER */
  .studio-theater {
    @include agma-border(34px, 1);
    border-radius: 34px;
    background: linear-gradient(160deg, rgba(13, 18, 32, 0.92), rgba(6, 9, 18, 0.97));
    border: 1px solid rgba(255, 255, 255, 0.12);
    box-shadow: 0 34px 86px rgba(0, 0, 0, 0.72), 0 0 60px var(--proj-glow);
    overflow: hidden;
    display: grid;
    grid-template-columns: 1fr;
    margin-bottom: clamp(3.5rem, 6.5vw, 5.5rem);

    @include respond-up(lg) {
      grid-template-columns: 1.24fr 0.86fr;
      align-items: stretch;
    }
  }

  .theater-stage {
    padding: clamp(1rem, 2.2vw, 1.6rem);
    background: radial-gradient(ellipse 80% 65% at 50% 20%, var(--proj-glow), rgba(4, 6, 13, 0.96) 72%);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    flex-direction: column;
    gap: 0.95rem;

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
    gap: 0.55rem;
  }

  .tool-group {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.24rem;
    border-radius: $radius-pill;
    background: rgba(5, 8, 16, 0.75);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .tool-btn {
    padding: 0.34rem 0.72rem;
    border-radius: $radius-pill;
    border: none;
    background: transparent;
    color: rgba(255, 255, 255, 0.7);
    font-family: $font-mono;
    font-size: 0.68rem;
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
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 360px;

    @include respond-up(md) {
      min-height: 460px;
    }

    &.is-split {
      padding-right: clamp(1rem, 4vw, 3.25rem);
      padding-bottom: 1.5rem;
    }
  }

  .desktop-rig {
    width: 100%;
    border-radius: 16px;
    overflow: hidden;
    background: #070a12;
    border: 1.5px solid rgba(148, 163, 184, 0.28);
    box-shadow: 0 24px 56px rgba(0, 0, 0, 0.72);
  }

  .rig-chrome {
    height: 34px;
    padding-inline: 0.75rem;
    background: rgba(11, 15, 26, 0.98);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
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
    padding: 0.16rem 0.75rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.055);
    border: 1px solid rgba(255, 255, 255, 0.1);
    font-family: $font-mono;
    font-size: 0.68rem;
    color: #e2e8f0;
    max-width: 280px;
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
    font-size: 0.64rem;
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

  .stage-video {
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
    inset-inline: 0.65rem;
    bottom: 0.55rem;
    padding: 0.28rem 0.72rem;
    border-radius: $radius-pill;
    background: rgba(4, 7, 15, 0.86);
    border: 1px solid rgba(255, 255, 255, 0.14);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: $font-mono;
    font-size: 0.64rem;
    color: rgba(255, 255, 255, 0.85);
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
    transform: scale(0.52);

    @include respond-up(md) {
      transform: scale(0.5);
    }

    @include respond-up(xl) {
      transform: scale(0.52);
    }
  }

  /* X-Ray Engineering Pins */
  .xray-layer {
    position: absolute;
    inset: 0;
    background: rgba(3, 6, 14, 0.34);
    z-index: 6;
  }

  .xray-pin {
    position: absolute;
    transform: translate(-50%, -50%);
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 2px solid #ffffff;
    background: var(--proj-accent);
    color: #050810;
    font-family: $font-mono;
    font-size: 0.66rem;
    font-weight: 800;
    display: grid;
    place-items: center;
    cursor: pointer;
    box-shadow: 0 0 0 6px rgba(255, 255, 255, 0.16), 0 6px 18px rgba(0, 0, 0, 0.65);
    transition: transform $transition-fast;

    &:hover,
    &.active {
      transform: translate(-50%, -50%) scale(1.18);
    }
  }

  .xray-readout {
    position: absolute;
    left: 0.85rem;
    right: 0.85rem;
    bottom: 0.85rem;
    padding: 0.85rem 1rem;
    border-radius: 14px;
    background: rgba(5, 8, 18, 0.94);
    border: 1px solid var(--proj-accent);
    backdrop-filter: blur(14px);
    box-shadow: 0 18px 42px rgba(0, 0, 0, 0.72);

    .xray-kicker {
      display: block;
      font-family: $font-mono;
      font-size: 0.62rem;
      color: var(--proj-accent);
      font-weight: 700;
      margin-bottom: 0.2rem;
    }

    strong {
      display: block;
      font-size: 0.88rem;
      color: #ffffff;
      margin-bottom: 0.25rem;
    }

    p {
      margin: 0;
      font-size: 0.78rem;
      color: rgba(255, 255, 255, 0.82);
      line-height: 1.45;
    }
  }

  /* Titanium iPhone 16 Pro Mobile Rig */
  .mobile-rig {
    position: absolute;
    right: 0.35rem;
    bottom: 0.25rem;
    width: clamp(135px, 28%, 185px);
    aspect-ratio: 9 / 19.3;
    background: linear-gradient(155deg, #3c4a5f 0%, #0d1322 48%, #03050b 100%);
    border: 2px solid rgba(203, 213, 225, 0.4);
    border-radius: 28px;
    padding: 0.4rem;
    box-shadow: 0 26px 56px rgba(0, 0, 0, 0.88), 0 0 28px var(--proj-glow);
    display: flex;
    flex-direction: column;
    z-index: 4;

    &.is-solo {
      position: relative;
      right: auto;
      bottom: auto;
      width: min(260px, 76vw);
    }
  }

  .mobile-island {
    position: absolute;
    top: 0.7rem;
    left: 50%;
    transform: translateX(-50%);
    width: 34%;
    height: 10px;
    border-radius: $radius-pill;
    background: #020308;
    z-index: 5;
  }

  .mobile-status {
    display: flex;
    justify-content: space-between;
    padding: 0.32rem 0.7rem 0.2rem;
    font-family: $font-mono;
    font-size: 0.56rem;
    color: rgba(255, 255, 255, 0.78);
    background: #050810;
    border-radius: 20px 20px 0 0;
  }

  .mobile-viewport {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    background: #04060d;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .mobile-full-img {
    width: 100%;
    height: auto;
    display: block;

    &.auto-glide {
      animation: mobileAutoCruise 16s ease-in-out infinite;

      &:hover {
        animation-play-state: paused;
      }

      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    }
  }

  .live-iframe-mobile {
    width: 100%;
    height: 100%;
    border: none;
  }

  .mobile-url-pill {
    padding: 0.25rem 0.5rem;
    background: #080c17;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 0 0 20px 20px;
    text-align: center;
    font-family: $font-mono;
    font-size: 0.54rem;
    color: rgba(255, 255, 255, 0.72);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-homebar {
    position: absolute;
    bottom: 0.58rem;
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
    gap: 0.45rem;
  }

  .chapter-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.42rem;
  }

  .chapter-btn {
    padding: 0.34rem 0.75rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.045);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.76);
    font-family: $font-mono;
    font-size: 0.67rem;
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
    font-size: 0.76rem;
    color: rgba(255, 255, 255, 0.64);
  }

  /* Right Case Study Dossier */
  .theater-dossier {
    padding: clamp(1.35rem, 2.8vw, 2.25rem);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1rem;

    h3 {
      margin: 0;
      font-family: $font-display;
      font-size: clamp(1.45rem, 2.4vw, 1.95rem);
      font-weight: 500;
      letter-spacing: -0.025em;
      color: #ffffff;
    }
  }

  .dossier-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    flex-wrap: wrap;
  }

  .live-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.3rem 0.74rem;
    border-radius: $radius-pill;
    background: rgba(0, 245, 160, 0.11);
    border: 1px solid rgba(0, 245, 160, 0.36);
    font-family: $font-mono;
    font-size: 0.64rem;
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
    font-size: 0.72rem;
    color: rgba(255, 255, 255, 0.45);
  }

  .dossier-headline {
    margin: -0.35rem 0 0;
    font-size: 0.94rem;
    font-weight: 600;
    color: var(--proj-accent);
    line-height: 1.45;
  }

  .narrative-stack {
    display: grid;
    gap: 0.65rem;
  }

  .narrative-box {
    padding: 0.75rem 0.9rem;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);

    &--solution {
      border-color: color-mix(in srgb, var(--proj-accent) 34%, transparent);
      background: color-mix(in srgb, var(--proj-accent) 7%, rgba(255, 255, 255, 0.02));
    }

    p {
      margin: 0.25rem 0 0;
      font-size: 0.83rem;
      line-height: 1.52;
      color: rgba(255, 255, 255, 0.8);
    }
  }

  .narrative-lbl {
    font-family: $font-mono;
    font-size: 0.63rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.56);
  }

  .dossier-metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.6rem;
  }

  .metric-tile {
    padding: 0.7rem 0.8rem;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.09);

    strong {
      display: block;
      font-family: $font-display;
      font-size: 1rem;
      font-weight: 500;
      color: #ffffff;
    }

    span {
      font-family: $font-mono;
      font-size: 0.66rem;
      color: rgba(255, 255, 255, 0.56);
    }
  }

  .stack-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;

    span {
      padding: 0.24rem 0.6rem;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.055);
      border: 1px solid rgba(255, 255, 255, 0.1);
      font-family: $font-mono;
      font-size: 0.68rem;
      color: #cbd5e1;
    }
  }

  .dossier-quote {
    margin: 0;
    padding: 0.75rem 0.95rem;
    border-left: 2px solid var(--proj-accent);
    background: rgba(255, 255, 255, 0.025);
    border-radius: 0 12px 12px 0;
    font-size: 0.82rem;
    line-height: 1.55;
    color: rgba(255, 255, 255, 0.78);

    footer {
      margin-top: 0.4rem;
      font-size: 0.72rem;
      color: rgba(255, 255, 255, 0.56);

      strong {
        color: #ffffff;
      }
    }
  }

  .dossier-actions {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .dossier-cta-main {
    width: 100%;
  }

  .dossier-sub-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .sub-link-btn {
    flex: 1;
    min-width: 140px;
    text-align: center;
    padding: 0.56rem 0.85rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.14);
    font-family: $font-mono;
    font-size: 0.71rem;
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

  /* PART B: ALL 4 FLAGSHIPS SIMULTANEOUS LIVING BENTO GALLERY */
  .bento-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .bento-title {
    margin: 0;
    font-family: $font-display;
    font-size: clamp(1.4rem, 2.6vw, 2.05rem);
    font-weight: 500;
    color: #ffffff;
  }

  .bento-hint {
    margin: 0;
    font-size: 0.86rem;
    color: $text-secondary;
    max-width: 44ch;
  }

  .flagship-bento-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
    margin-bottom: clamp(3.5rem, 6.5vw, 5.5rem);

    @include respond-up(lg) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .bento-proj-card {
    @include interactive-card;
    border-radius: 26px;
    display: flex;
    flex-direction: column;
    background: rgba(10, 14, 24, 0.88);

    &.is-selected {
      border-color: var(--card-accent);
    }

    &:hover {
      border-color: var(--card-accent);
      box-shadow: 0 28px 66px rgba(0, 0, 0, 0.78), 0 0 36px var(--card-glow);

      .bento-glide-img {
        animation: bentoHoverGlide 9s ease-in-out alternate infinite;
      }

      .bento-hover-pill {
        opacity: 1;
        transform: translateY(0);
      }
    }
  }

  .bento-browser-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.55rem 0.9rem;
    background: rgba(6, 9, 18, 0.96);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .bento-url {
    font-family: $font-mono;
    font-size: 0.68rem;
    color: rgba(255, 255, 255, 0.8);
    padding: 0.16rem 0.65rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.08);

    &:hover {
      color: var(--card-accent);
      border-color: var(--card-accent);
    }
  }

  .bento-speed {
    font-family: $font-mono;
    font-size: 0.64rem;
    font-weight: 700;
    color: $accent-emerald;
  }

  .bento-stage-btn {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    margin: 0;
    border: none;
    background: #04060d;
    cursor: pointer;
    overflow: hidden;
  }

  .bento-desktop-screen {
    width: 100%;
    aspect-ratio: 16 / 10;
    overflow: hidden;
  }

  .bento-glide-img {
    width: 100%;
    height: auto;
    display: block;
    will-change: transform;

    @media (prefers-reduced-motion: reduce) {
      animation: none !important;
    }
  }

  .bento-mini-phone {
    position: absolute;
    right: 0.85rem;
    bottom: 0.85rem;
    width: 82px;
    aspect-ratio: 9 / 19;
    border-radius: 14px;
    overflow: hidden;
    background: #050810;
    border: 2px solid rgba(203, 213, 225, 0.45);
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.85);
    pointer-events: none;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
    }
  }

  .bento-hover-pill {
    position: absolute;
    left: 0.85rem;
    bottom: 0.85rem;
    padding: 0.36rem 0.8rem;
    border-radius: $radius-pill;
    background: var(--card-accent);
    color: #050810;
    font-family: $font-mono;
    font-size: 0.68rem;
    font-weight: 700;
    opacity: 0.92;
    transform: translateY(2px);
    transition: opacity $transition-fast, transform $transition-fast;
  }

  .bento-card-body {
    padding: 1.2rem 1.35rem 1.35rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    flex: 1;

    h4 {
      margin: 0;
      font-family: $font-display;
      font-size: 1.15rem;
      font-weight: 500;
      color: #ffffff;
    }

    p {
      margin: 0;
      font-size: 0.86rem;
      color: $text-secondary;
      line-height: 1.5;
      flex: 1;
    }
  }

  .bento-meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .bento-cat {
    font-family: $font-mono;
    font-size: 0.66rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--card-accent);
  }

  .bento-kpi {
    padding: 0.2rem 0.6rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    font-family: $font-mono;
    font-size: 0.65rem;
    color: #e2e8f0;
  }

  .bento-card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.65rem;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    margin-top: 0.25rem;
  }

  .bento-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;

    span {
      font-family: $font-mono;
      font-size: 0.64rem;
      padding: 0.2rem 0.52rem;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.72);
    }
  }

  .bento-card-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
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
      transform: translateY(-1px);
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

  /* PART C: AUSTRALIAN AGENCY ADVANTAGE MATRIX */
  .au-advantage-frame {
    @include agma-border(34px, 2);
    border-radius: 34px;
    background: rgba(11, 15, 26, 0.84);
    border: 1px solid rgba(255, 255, 255, 0.1);
    padding: clamp(1.5rem, 3.5vw, 2.75rem);
    margin-bottom: 2.25rem;
  }

  .au-adv-head {
    display: grid;
    gap: 1rem;
    margin-bottom: 1.65rem;

    @include respond-up(lg) {
      grid-template-columns: 1.1fr 0.9fr;
      align-items: end;
      gap: 2rem;
    }
  }

  .au-adv-title {
    margin: 0;
    font-family: $font-display;
    font-size: clamp(1.45rem, 2.8vw, 2.15rem);
    font-weight: 500;
    line-height: 1.15;
    color: #ffffff;
  }

  .au-adv-lead {
    margin: 0;
    font-size: 0.92rem;
    line-height: 1.6;
    color: $text-secondary;
  }

  .compare-table-wrap {
    width: 100%;
    overflow-x: auto;
    border-radius: 18px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 1.5rem;
  }

  .compare-table {
    width: 100%;
    min-width: 640px;
    border-collapse: collapse;
    font-size: 0.86rem;

    th {
      text-align: left;
      padding: 0.9rem 1.1rem;
      background: rgba(255, 255, 255, 0.04);
      font-family: $font-mono;
      font-size: 0.7rem;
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
      padding: 0.88rem 1.1rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      vertical-align: top;
      line-height: 1.48;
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
    gap: 1.25rem;
    padding: 1.25rem 1.4rem;
    border-radius: 20px;
    background: linear-gradient(135deg, rgba(1, 106, 212, 0.16), rgba(0, 245, 160, 0.08));
    border: 1px solid rgba(0, 245, 160, 0.34);

    @include respond-up(lg) {
      grid-template-columns: 1.35fr 0.85fr;
      align-items: center;
    }
  }

  .wasm-badge {
    display: inline-block;
    font-family: $font-mono;
    font-size: 0.68rem;
    font-weight: 700;
    color: $accent-emerald;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 0.7rem;
  }

  .wasm-sliders {
    display: grid;
    gap: 0.9rem;

    @include respond-up(sm) {
      grid-template-columns: 1fr 1fr;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-size: 0.8rem;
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
    gap: 0.35rem;
    padding-top: 0.8rem;
    border-top: 1px solid rgba(255, 255, 255, 0.12);

    @include respond-up(lg) {
      padding-top: 0;
      padding-left: 1.35rem;
      border-top: none;
      border-left: 1px solid rgba(255, 255, 255, 0.14);
    }

    span {
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.72);
    }

    strong {
      font-family: $font-display;
      font-size: clamp(1.65rem, 3vw, 2.3rem);
      font-weight: 600;
      color: $accent-emerald;
      letter-spacing: -0.025em;
    }
  }

  .wasm-savings-cta {
    align-self: flex-start;
    margin-top: 0.2rem;
    font-family: $font-mono;
    font-size: 0.75rem;
    font-weight: 700;
    color: $accent-blue-light;
    border-bottom: 1px solid rgba(132, 181, 230, 0.5);

    &:hover {
      color: #ffffff;
    }
  }

  /* PART D: SECONDARY INDUSTRY BLUEPRINTS DRAWER */
  .blueprints-drawer-wrap {
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.025);
    border: 1px solid rgba(255, 255, 255, 0.09);
    padding: 1.25rem 1.45rem;
  }

  .blueprints-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;

    strong {
      display: block;
      font-family: $font-display;
      font-size: 1.05rem;
      font-weight: 500;
      color: #ffffff;
    }
  }

  .bp-kicker {
    display: block;
    font-family: $font-mono;
    font-size: 0.68rem;
    color: $accent-blue-light;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    margin-bottom: 0.2rem;
  }

  .blueprints-grid {
    margin-top: 1.35rem;
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.15rem;

    @include respond-up(sm) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @include respond-up(lg) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .tpl-card {
    border-radius: 18px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: #080b12;
    display: flex;
    flex-direction: column;
    transition: transform $transition-fast, border-color $transition-fast;

    &:hover {
      transform: translateY(-3px);
      border-color: rgba(0, 245, 160, 0.5);
    }

    &__preview {
      position: relative;
      display: block;
      width: 100%;
      padding: 0;
      border: none;
      background: #05070c;
      cursor: pointer;
    }

    &__topmeta {
      position: absolute;
      top: 0.55rem;
      left: 0.55rem;
      right: 0.55rem;
      z-index: 2;
      display: flex;
      justify-content: space-between;
      gap: 0.35rem;
    }

    &__media {
      aspect-ratio: 16 / 9;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    &__footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.72rem 0.85rem;
    }

    &__titles {
      min-width: 0;

      strong {
        display: block;
        font-size: 0.8rem;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      small {
        display: block;
        font-size: 0.68rem;
        color: rgba(255, 255, 255, 0.58);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }

  .tpl-ind-badge,
  .tpl-price-tag {
    padding: 0.18rem 0.5rem;
    border-radius: $radius-pill;
    font-family: $font-mono;
    font-size: 0.58rem;
    font-weight: 700;
    backdrop-filter: blur(8px);
  }

  .tpl-ind-badge {
    background: rgba(0, 0, 0, 0.72);
    color: #e2e8f0;
  }

  .tpl-price-tag {
    background: rgba(0, 245, 160, 0.16);
    border: 1px solid rgba(0, 245, 160, 0.4);
    color: $accent-emerald;
  }

  .tpl-use-btn {
    padding: 0.34rem 0.65rem;
    border-radius: $radius-pill;
    background: rgba(1, 106, 212, 0.25);
    border: 1px solid rgba(132, 181, 230, 0.45);
    color: #ffffff;
    font-family: $font-mono;
    font-size: 0.66rem;
    font-weight: 700;
    cursor: pointer;
    flex-shrink: 0;

    &:hover {
      background: $accent-cobalt;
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

  /* Lightbox */
  .lightbox {
    position: fixed;
    inset: 0;
    z-index: 120;
    background: rgba(0, 0, 0, 0.88);
    backdrop-filter: blur(16px);
    display: grid;
    place-items: center;
    padding: 1.25rem;

    &__card {
      @include glass-surface(true);
      @include agma-border($radius-lg, 1);
      border-radius: $radius-lg;
      max-width: 840px;
      width: 100%;
      overflow: hidden;
      position: relative;
    }

    &__media {
      background: #0a0d14;

      img {
        width: 100%;
        max-height: 440px;
        object-fit: cover;
        display: block;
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
      padding: 1.5rem 1.75rem;

      p {
        color: $text-secondary;
        margin: 0.7rem 0 1.2rem;
      }
    }

    &__head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.85rem;

      h3 {
        margin: 0.45rem 0 0;
        font-family: $font-display;
        font-size: 1.32rem;
        font-weight: 500;
      }
    }

    &__metric {
      font-family: $font-mono;
      font-size: 0.9rem;
      color: $accent-emerald;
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
      gap: 0.65rem;
    }
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;

    span {
      font-family: $font-mono;
      font-size: 0.74rem;
      padding: 0.25rem 0.6rem;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
    }
  }
</style>
