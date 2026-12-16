<script lang="ts">
  import { onMount } from "svelte";
  import { FLAGSHIP_PROJECTS, type FlagshipProject } from "../data/agencyData";

  let activeIdx = $state(0);
  let paused = $state(false);
  let tiltX = $state(0);
  let tiltY = $state(0);
  let isDesktopMotion = $state(false);
  let videoEl: HTMLVideoElement | undefined = $state();

  let activeProject = $derived<FlagshipProject>(FLAGSHIP_PROJECTS[activeIdx]);

  function selectProject(idx: number) {
    activeIdx = idx;
  }

  function inspectInShowroom(projectId: FlagshipProject["id"]) {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent("dw:focus-flagship", { detail: { id: projectId } }),
    );
    const el = document.getElementById("projects");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handlePointerMove(e: PointerEvent) {
    if (!isDesktopMotion || e.pointerType !== "mouse") return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltX = Number((-ny * 5.5).toFixed(2));
    tiltY = Number((nx * 6.5).toFixed(2));
  }

  function handlePointerLeave() {
    paused = false;
    tiltX = 0;
    tiltY = 0;
  }

  onMount(() => {
    const mq = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
    );
    isDesktopMotion = mq.matches;

    const timer = setInterval(() => {
      if (!paused) {
        activeIdx = (activeIdx + 1) % FLAGSHIP_PROJECTS.length;
      }
    }, 6800);

    return () => clearInterval(timer);
  });

  $effect(() => {
    // Trigger clean playback whenever the active flagship changes
    const _id = activeProject.id;
    if (videoEl) {
      videoEl.currentTime = 0;
      videoEl.play().catch(() => {});
    }
  });
</script>

<div
  class="living-stage"
  style={`--stage-accent: ${activeProject.accentHex}; --stage-glow: ${activeProject.accentGlow};`}
  onmouseenter={() => (paused = true)}
  onmouseleave={handlePointerLeave}
  onpointermove={handlePointerMove}
  role="region"
  aria-label="Interactive live showcase of our 4 flagship Australian and global production websites"
>
  <div class="living-stage__aura" aria-hidden="true"></div>

  <!-- Hardware Stage with Subtle 3D Studio Perspective -->
  <div
    class="hardware-rig"
    style={`transform: perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg);`}
  >
    <!-- Space-Black MacBook Pro Frame -->
    <div class="macbook-shell">
      <div class="macbook-lid">
        <div class="browser-chrome">
          <div class="chrome-dots" aria-hidden="true">
            <span class="dot-r"></span>
            <span class="dot-y"></span>
            <span class="dot-g"></span>
          </div>

          <a
            href={activeProject.liveUrl}
            target="_blank"
            rel="noopener"
            class="chrome-url"
            title={`Open live production site ${activeProject.domain}`}
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.6"
              aria-hidden="true"
            >
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <span>{activeProject.domain}</span>
            <span class="ext-arrow" aria-hidden="true">↗</span>
          </a>

          <span class="chrome-telemetry">
            <span class="pulse-dot" aria-hidden="true"></span>
            {activeProject.loadSpeed}
          </span>
        </div>

        <button
          type="button"
          class="macbook-viewport"
          onclick={() => inspectInShowroom(activeProject.id)}
          aria-label={`Inspect ${activeProject.name} interactive case study`}
        >
          <img
            src={activeProject.media.desktopHero}
            alt=""
            aria-hidden="true"
            class="viewport-poster-underlay"
            width="1280"
            height="800"
            loading="eager"
            decoding="async"
          />
          {#key activeProject.id}
            <video
              bind:this={videoEl}
              class="viewport-video"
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

          <div class="viewport-glass-sheen" aria-hidden="true"></div>

          <div class="viewport-hud">
            <div class="viewport-hud__meta">
              <span class="hud-kicker">
                {activeProject.num} · {activeProject.location}
              </span>
              <strong>{activeProject.name}</strong>
            </div>
            <span class="hud-inspect-pill">Interactive View ↓</span>
          </div>
        </button>
      </div>

      <div class="macbook-chin" aria-hidden="true">
        <div class="macbook-notch"></div>
      </div>
    </div>

    <!-- Overlapping Titanium iPhone 16 Pro Frame (Zero-Blank Crossfade + Exact-Bounds Scroll) -->
    <button
      type="button"
      class="iphone-shell"
      onclick={() => inspectInShowroom(activeProject.id)}
      aria-label={`Inspect ${activeProject.name} mobile experience`}
    >
      <div class="iphone-island" aria-hidden="true"></div>
      <div class="iphone-screen">
        {#each FLAGSHIP_PROJECTS as proj, idx (proj.id)}
          <img
            src={proj.media.mobileFull}
            alt={`${proj.name} live responsive mobile view`}
            class="iphone-glide-img"
            class:is-active={activeIdx === idx}
            loading="eager"
            decoding="async"
          />
        {/each}
        <div class="iphone-tag">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span>Mobile {activeProject.lighthouseScore}</span>
        </div>
      </div>
      <div class="iphone-homebar" aria-hidden="true"></div>
    </button>
  </div>

  <!-- 4 Flagship Instant Switcher Dock -->
  <div
    class="flagship-dock"
    role="tablist"
    aria-label="Switch live flagship website preview"
  >
    {#each FLAGSHIP_PROJECTS as proj, idx (proj.id)}
      <button
        type="button"
        role="tab"
        aria-selected={activeIdx === idx}
        class="dock-pill"
        class:active={activeIdx === idx}
        style={`--pill-accent: ${proj.accentHex};`}
        onclick={() => selectProject(idx)}
      >
        <span class="dock-pill__num">{proj.num}</span>
        <span class="dock-pill__text">
          <strong>{proj.shortName}</strong>
          <small>{proj.domain}</small>
        </span>
      </button>
    {/each}
  </div>
</div>

<style lang="scss">
  @use "../styles/tokens" as *;
  @use "../styles/mixins" as *;

  @keyframes mobileSmoothGlide {
    0%,
    10% {
      object-position: 50% 0%;
    }
    52%,
    62% {
      object-position: 50% 100%;
    }
    100% {
      object-position: 50% 0%;
    }
  }

  .living-stage {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.1rem;
  }

  .living-stage__aura {
    position: absolute;
    inset: -8% -4% 12%;
    border-radius: 50%;
    background: radial-gradient(
      ellipse 68% 60% at 54% 48%,
      var(--stage-glow, rgba(1, 106, 212, 0.3)),
      rgba(1, 106, 212, 0.14) 48%,
      transparent 76%
    );
    filter: blur(52px);
    pointer-events: none;
    transition: background 500ms ease;
    z-index: 0;
  }

  .hardware-rig {
    position: relative;
    z-index: 1;
    width: 100%;
    padding-bottom: 1.5rem;
    padding-right: clamp(0.6rem, 2.8vw, 2.3rem);
    transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    will-change: transform;
  }

  .macbook-shell {
    width: 100%;
    filter: drop-shadow(0 30px 64px rgba(0, 0, 0, 0.78));
  }

  .macbook-lid {
    background: linear-gradient(155deg, #273244 0%, #0d1320 42%, #060911 100%);
    border: 1.5px solid rgba(148, 163, 184, 0.32);
    border-bottom: none;
    border-radius: 18px 18px 4px 4px;
    padding: 0.48rem 0.48rem 0.44rem;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }

  .browser-chrome {
    height: 32px;
    padding-inline: 0.7rem;
    background: rgba(7, 10, 18, 0.96);
    border-radius: 10px 10px 0 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }

  .chrome-dots {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;

    span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .dot-r {
      background: #ff5f56;
    }
    .dot-y {
      background: #ffbd2e;
    }
    .dot-g {
      background: #27c93f;
    }
  }

  .chrome-url {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    margin-inline: auto;
    padding: 0.18rem 0.75rem;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.055);
    border: 1px solid rgba(255, 255, 255, 0.11);
    font-family: $font-mono;
    font-size: 0.68rem;
    font-weight: 600;
    color: #e2e8f0;
    max-width: 240px;
    transition:
      border-color $transition-fast,
      color $transition-fast,
      background $transition-fast;

    svg {
      color: $accent-emerald;
      flex-shrink: 0;
    }

    span:not(.ext-arrow) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &:hover {
      border-color: var(--stage-accent);
      color: #ffffff;
      background: rgba(255, 255, 255, 0.1);
    }
  }

  .chrome-telemetry {
    display: none;
    align-items: center;
    gap: 0.38rem;
    font-family: $font-mono;
    font-size: 0.64rem;
    font-weight: 700;
    color: $accent-emerald;
    flex-shrink: 0;

    @include respond-up(sm) {
      display: inline-flex;
    }
  }

  .pulse-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: $accent-emerald;
    box-shadow: 0 0 8px $accent-emerald;
    flex-shrink: 0;
  }

  .macbook-viewport {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    margin: 0;
    border: none;
    overflow: hidden;
    border-radius: 0 0 8px 8px;
    background: #04060d;
    aspect-ratio: 16 / 10;
    cursor: pointer;
    text-align: left;

    &:hover .viewport-hud {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .viewport-poster-underlay {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
    z-index: 0;
  }

  .viewport-video {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }

  .viewport-glass-sheen {
    position: absolute;
    inset: 0;
    z-index: 2;
    background: linear-gradient(
      125deg,
      rgba(255, 255, 255, 0.08) 0%,
      transparent 38%
    );
    pointer-events: none;
  }

  .viewport-hud {
    position: absolute;
    z-index: 3;
    left: 0.7rem;
    right: clamp(7.4rem, 26%, 11rem);
    bottom: 0.7rem;
    padding: 0.56rem 0.78rem;
    border-radius: 12px;
    background: rgba(5, 8, 16, 0.88);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(255, 255, 255, 0.14);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    transition:
      opacity $transition-fast,
      transform $transition-fast;

    &__meta {
      min-width: 0;

      strong {
        display: block;
        font-family: $font-display;
        font-size: 0.82rem;
        font-weight: 500;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }

  .hud-kicker {
    display: block;
    font-family: $font-mono;
    font-size: 0.62rem;
    color: var(--stage-accent);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .hud-inspect-pill {
    padding: 0.34rem 0.72rem;
    border-radius: $radius-pill;
    background: var(--stage-accent);
    color: #050810;
    font-family: $font-mono;
    font-size: 0.66rem;
    font-weight: 700;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .macbook-chin {
    width: 104%;
    margin-left: -2%;
    height: 13px;
    background: linear-gradient(180deg, #526075 0%, #1e293b 52%, #0b1120 100%);
    border-radius: 2px 2px 14px 14px;
    display: flex;
    justify-content: center;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.78);
  }

  .macbook-notch {
    width: 78px;
    height: 5px;
    background: #090e1a;
    border-radius: 0 0 6px 6px;
  }

  .iphone-shell {
    position: absolute;
    right: 0;
    bottom: 0;
    width: clamp(108px, 24%, 158px);
    aspect-ratio: 9 / 19.3;
    background: linear-gradient(155deg, #3b495e 0%, #0d1322 45%, #03050b 100%);
    border: 2px solid rgba(203, 213, 225, 0.38);
    border-radius: 24px;
    padding: 0.34rem;
    box-shadow:
      0 26px 52px rgba(0, 0, 0, 0.88),
      0 0 32px var(--stage-glow);
    display: flex;
    flex-direction: column;
    cursor: pointer;
    transition:
      transform $transition-smooth,
      border-color $transition-fast,
      box-shadow $transition-smooth;

    &:hover {
      transform: translateY(-6px) scale(1.03);
      border-color: var(--stage-accent);

      .iphone-glide-img {
        animation-play-state: paused;
      }
    }
  }

  .iphone-island {
    position: absolute;
    top: 0.62rem;
    left: 50%;
    transform: translateX(-50%);
    width: 34%;
    height: 8px;
    border-radius: $radius-pill;
    background: #020308;
    z-index: 4;
  }

  .iphone-screen {
    position: relative;
    flex: 1;
    border-radius: 18px;
    overflow: hidden;
    background: #050810;
  }

  .iphone-glide-img {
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
      animation: mobileSmoothGlide 16s ease-in-out infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      animation: none !important;
    }
  }

  .iphone-tag {
    position: absolute;
    inset-inline: 0.32rem;
    bottom: 0.62rem;
    padding: 0.24rem 0.42rem;
    border-radius: $radius-pill;
    background: rgba(4, 7, 14, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.16);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    font-family: $font-mono;
    font-size: 0.54rem;
    font-weight: 700;
    color: #ffffff;
    z-index: 3;
  }

  .iphone-homebar {
    position: absolute;
    bottom: 0.52rem;
    left: 50%;
    transform: translateX(-50%);
    width: 36%;
    height: 3px;
    border-radius: $radius-pill;
    background: rgba(255, 255, 255, 0.58);
    z-index: 4;
  }

  .flagship-dock {
    position: relative;
    z-index: 2;
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;

    @include respond-up(sm) {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }

  .dock-pill {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.52rem 0.68rem;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    text-align: left;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.24);
      transform: translateY(-2px);
    }

    &.active {
      background: rgba(12, 18, 34, 0.92);
      border-color: var(--pill-accent);
      box-shadow:
        0 8px 24px rgba(0, 0, 0, 0.45),
        0 0 18px color-mix(in srgb, var(--pill-accent) 28%, transparent);

      .dock-pill__num {
        background: var(--pill-accent);
        color: #050810;
      }

      strong {
        color: #ffffff;
      }
    }

    &__num {
      width: 22px;
      height: 22px;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.74);
      font-family: $font-mono;
      font-size: 0.64rem;
      font-weight: 700;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: all $transition-fast;
    }

    &__text {
      display: flex;
      flex-direction: column;
      min-width: 0;

      strong {
        font-family: $font-display;
        font-size: 0.68rem;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.82);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      small {
        font-family: $font-mono;
        font-size: 0.56rem;
        color: rgba(255, 255, 255, 0.48);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
</style>
