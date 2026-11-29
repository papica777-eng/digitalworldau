<script lang="ts">
  let isMuted = $state(true);
  let heroVideoEl: HTMLVideoElement | undefined = $state();

  function toggleMute() {
    if (!heroVideoEl) return;
    isMuted = !isMuted;
    heroVideoEl.muted = isMuted;
    if (!isMuted) {
      heroVideoEl.play().catch(() => {});
    }
  }
</script>

<section class="hero" id="top" aria-labelledby="hero-heading">
  <div class="hero-ambient-glow" aria-hidden="true"></div>

  <div class="container hero-stage">
    <div class="hero-grid">
      <!-- Left Column: Copy & Actions -->
      <div class="hero-content">
        <div class="hero-trust-cluster">
          <div class="trust-top-row">
            <div class="avatar-stack" aria-hidden="true">
              <span>AN</span>
              <span>CP</span>
              <span>IM</span>
              <span>PG</span>
            </div>
            <span class="stars" role="img" aria-label="5 out of 5 stars">
              {#each [0, 1, 2, 3, 4] as _}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.5l2.93 5.95 6.57.95-4.75 4.63 1.12 6.54L12 17.48l-5.87 3.09 1.12-6.54L2.5 9.4l6.57-.95L12 2.5z" />
                </svg>
              {/each}
            </span>
          </div>
          <span class="trust-caption">Australian Client Desk • Senior EU Engineering • Overnight Delivery</span>
        </div>

        <h1 class="hero-title" id="hero-heading">
          Digital solutions that move business forward.
        </h1>

        <p class="hero-sub">
          We unite luxury crystal-grade design, sub-second engineering, and conversion-focused Google Ads funnels to build websites and online stores with real commercial impact.
        </p>

        <div class="hero-action-row">
          <a href="#contact" class="hero-cobalt-cta">
            <span>Get a Quote</span>
            <span class="cta-arrow" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </span>
          </a>

          <a href="#contact" class="hero-ghost-cta" data-preset-audit>
            Free 48-Hour Website Audit →
          </a>
        </div>
      </div>

      <!-- Right Column: 10-Second Showreel Video -->
      <div class="hero-video-column">
        <div class="hero-video-card" data-glow-card>
          <div class="hero-video-wrapper">
            <video
              bind:this={heroVideoEl}
              src="/videos/hero-showreel.mp4"
              poster="/media/hero-showreel-poster.webp"
              autoplay
              muted
              loop
              playsinline
              preload="auto"
              aria-label="Digital World AU 10-second signature web design showreel"
            >
              <source src="/videos/hero-showreel.webm" type="video/webm" />
              <source src="/videos/hero-showreel.mp4" type="video/mp4" />
            </video>

            <button
              type="button"
              class="sound-btn"
              onclick={toggleMute}
              aria-label={isMuted ? 'Turn on sound' : 'Mute sound'}
              title={isMuted ? 'Turn on sound' : 'Mute sound'}
            >
              {#if isMuted}
                <span class="sound-icon">🔇</span>
                <span class="sound-txt">Sound Off</span>
              {:else}
                <span class="sound-icon">🔊</span>
                <span class="sound-txt">Sound On</span>
              {/if}
            </button>
          </div>

          <div class="hero-video-footer">
            <div class="metric-pill">
              <span class="metric-dot metric-dot--green" aria-hidden="true"></span>
              <strong>100 / 100</strong>
              <span>Google PageSpeed</span>
            </div>
            <div class="metric-separator" aria-hidden="true">·</div>
            <div class="metric-pill">
              <span class="metric-dot metric-dot--blue" aria-hidden="true"></span>
              <strong>&lt; 0.8s</strong>
              <span>Mobile Load</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Trust Bar -->
    <div class="hero-trust-bottom" aria-label="Trusted performance standards and live client platforms">
      <p class="trust-kicker">Trusted by real results</p>
      <div class="hero-trust-tiles">
        <div class="hero-tile">
          <strong>100 / 100</strong>
          <span>Google PageSpeed</span>
        </div>

        <div class="hero-tile">
          <strong>&lt; 0.8 sec</strong>
          <span>Instant Mobile Load</span>
        </div>

        <a href="https://anchialo.com" target="_blank" rel="noopener" class="hero-tile hero-tile--link">
          <strong>anchialo.com ↗</strong>
          <span>Live AU Store</span>
        </a>

        <a href="https://cptmma.com" target="_blank" rel="noopener" class="hero-tile hero-tile--link">
          <strong>cptmma.com ↗</strong>
          <span>Melbourne Academy</span>
        </a>

        <a href="https://aeterna.website" target="_blank" rel="noopener" class="hero-tile hero-tile--link">
          <strong>aeterna.website ↗</strong>
          <span>Interactive Flagship</span>
        </a>

        <a href="/free-website-audit/" class="hero-tile hero-tile--link">
          <strong>Free 48h Audit →</strong>
          <span>Speed &amp; Lead Check</span>
        </a>
      </div>
    </div>
  </div>
</section>

<style lang="scss">
  @use '../styles/tokens' as *;
  @use '../styles/mixins' as *;

  .hero {
    position: relative;
    padding-block: clamp(1.8rem, 4vw, 3.2rem) clamp(2rem, 4.5vw, 3.25rem);
    overflow: hidden;
  }

  .hero-ambient-glow {
    position: absolute;
    top: -160px;
    left: -120px;
    width: 680px;
    height: 680px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(1, 106, 212, 0.44) 0%,
      rgba(1, 106, 212, 0.12) 45%,
      transparent 72%
    );
    filter: blur(44px);
    pointer-events: none;
    z-index: 0;
  }

  .hero-stage {
    position: relative;
    z-index: 1;
    min-height: calc(100vh - 110px);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    gap: clamp(2rem, 4vw, 3.25rem);
  }

  .hero-grid {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr;
    gap: clamp(2rem, 4vw, 3.5rem);
    align-items: center;
    padding-top: clamp(0.75rem, 2vw, 2rem);

    @include respond-up(lg) {
      grid-template-columns: 1.15fr 0.85fr;
      text-align: left;
    }
  }

  .hero-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;

    @include respond-up(lg) {
      align-items: flex-start;
      text-align: left;
    }
  }

  .hero-trust-cluster {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.48rem;
    margin-bottom: 1.5rem;

    @include respond-up(lg) {
      align-items: flex-start;
    }
  }

  .trust-top-row {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
  }

  .avatar-stack {
    display: inline-flex;
    align-items: center;

    span {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-family: $font-mono;
      font-size: 0.62rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #e0f2fe;
      background: linear-gradient(135deg, rgba(1, 106, 212, 0.85), rgba(11, 15, 26, 0.96));
      border: 1.5px solid rgba(132, 181, 230, 0.55);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.65);
      margin-left: -8px;

      &:first-child {
        margin-left: 0;
      }
    }
  }

  .trust-caption {
    font-family: $font-sans;
    font-size: 0.84rem;
    font-weight: 400;
    color: rgba(255, 255, 255, 0.82);
  }

  .hero-title {
    font-family: $font-display;
    font-weight: 500;
    font-size: clamp(2.3rem, 4.4vw, 4.1rem);
    line-height: 1.08;
    letter-spacing: -0.025em;
    color: #ffffff;
    max-width: 18ch;
    margin: 0 0 1.25rem;
  }

  .hero-sub {
    font-family: $font-sans;
    font-weight: 300;
    font-size: clamp(0.95rem, 1.25vw, 1.1rem);
    line-height: 1.55;
    color: rgba(255, 255, 255, 0.72);
    max-width: 52ch;
    margin: 0 0 1.85rem;
  }

  .hero-action-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.9rem 1.25rem;

    @include respond-up(lg) {
      justify-content: flex-start;
    }
  }

  .hero-cobalt-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.68rem 0.78rem 0.68rem 1.65rem;
    border-radius: $radius-pill;
    background: $accent-cobalt;
    color: #ffffff;
    font-family: $font-display;
    font-weight: 500;
    font-size: 0.82rem;
    box-shadow: 0 12px 34px rgba(1, 106, 212, 0.45);
    transition: transform $transition-fast, background $transition-fast, box-shadow $transition-fast;

    &:hover {
      transform: translateY(-2px);
      background: #0b7ae8;
      box-shadow: 0 16px 42px rgba(1, 106, 212, 0.62);
    }

    .cta-arrow {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.22);
      color: #ffffff;
      display: grid;
      place-items: center;
    }
  }

  .hero-ghost-cta {
    @include glass-surface;
    @include agma-border(9999px, 1);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.92rem 1.6rem;
    border-radius: $radius-pill;
    font-family: $font-display;
    font-weight: 400;
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.9);
    transition: transform $transition-fast, background $transition-fast;

    &:hover {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.085);
    }
  }

  /* Right Column: 10-Second Showreel Frame */
  .hero-video-column {
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .hero-video-card {
    position: relative;
    width: 100%;
    max-width: 540px;
    border-radius: 20px;
    background: rgba(11, 15, 26, 0.75);
    border: 1px solid rgba(132, 181, 230, 0.22);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65), 0 0 40px rgba(1, 106, 212, 0.18);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    overflow: hidden;
    padding: 0.65rem;
    transition: border-color $transition-fast, box-shadow $transition-fast, transform $transition-fast;

    &:hover {
      border-color: rgba(132, 181, 230, 0.45);
      box-shadow: 0 30px 70px rgba(0, 0, 0, 0.75), 0 0 50px rgba(1, 106, 212, 0.28);
    }
  }

  .hero-video-wrapper {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 14px;
    overflow: hidden;
    background: #000000;

    video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  }

  .sound-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 5;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.35rem 0.65rem;
    border-radius: $radius-pill;
    background: rgba(11, 15, 26, 0.82);
    border: 1px solid rgba(255, 255, 255, 0.18);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: #ffffff;
    font-family: $font-mono;
    font-size: 0.72rem;
    font-weight: 500;
    cursor: pointer;
    transition: background $transition-fast, border-color $transition-fast, transform $transition-fast;

    &:hover {
      background: rgba(1, 106, 212, 0.75);
      border-color: rgba(132, 181, 230, 0.6);
      transform: scale(1.04);
    }

    .sound-icon {
      font-size: 0.85rem;
      line-height: 1;
    }
  }

  .hero-video-footer {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 0.65rem 0.5rem 0.2rem;
  }

  .metric-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.78rem;

    strong {
      font-family: $font-display;
      font-weight: 600;
      color: #ffffff;
    }

    span:last-child {
      color: rgba(255, 255, 255, 0.68);
      font-size: 0.72rem;
    }
  }

  .metric-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    display: inline-block;

    &--green {
      background: #10b981;
      box-shadow: 0 0 8px rgba(16, 185, 129, 0.8);
    }

    &--blue {
      background: #38bdf8;
      box-shadow: 0 0 8px rgba(56, 189, 248, 0.8);
    }
  }

  .metric-separator {
    color: rgba(255, 255, 255, 0.35);
    font-size: 0.9rem;
  }

  .hero-trust-bottom {
    width: 100%;
    padding-top: 0.75rem;
  }

  .trust-kicker {
    text-align: center;
    font-family: $font-sans;
    font-size: 0.76rem;
    font-weight: 400;
    color: rgba(255, 255, 255, 0.56);
    margin: 0 0 1rem;
  }

  .hero-trust-tiles {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;

    @include respond-up(md) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    @include respond-up(lg) {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
  }

  .hero-tile {
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid rgba(255, 255, 255, 0.09);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    padding: 0.95rem 0.75rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 0.25rem;
    transition: border-color $transition-fast, background $transition-fast, transform $transition-fast;

    strong {
      font-family: $font-display;
      font-size: 0.84rem;
      font-weight: 500;
      color: #ffffff;
      letter-spacing: -0.02em;
    }

    span {
      font-size: 0.68rem;
      color: rgba(255, 255, 255, 0.52);
    }

    &--link:hover {
      border-color: rgba(132, 181, 230, 0.45);
      background: rgba(255, 255, 255, 0.065);
      transform: translateY(-2px);

      strong {
        color: $accent-blue-light;
      }
    }
  }
</style>
