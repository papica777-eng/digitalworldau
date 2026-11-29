<script lang="ts">
  import { onMount } from 'svelte';

  let {
    src,
    poster,
    caption = '',
    hasVoice = false,
  }: {
    src: string;
    poster: string;
    caption?: string;
    hasVoice?: boolean;
  } = $props();

  let videoEl: HTMLVideoElement | undefined = $state();
  let muted = $state(true);

  function toggleSound() {
    if (!videoEl) return;
    muted = !muted;
    videoEl.muted = muted;
    if (!muted) videoEl.play().catch(() => {});
  }

  onMount(() => {
    if (!videoEl || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            videoEl?.play().catch(() => {});
          } else {
            videoEl?.pause();
          }
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(videoEl);
    return () => observer.disconnect();
  });
</script>

<figure class="ad-video">
  <div class="ad-video__frame">
    <video
      bind:this={videoEl}
      {src}
      {poster}
      loop
      muted
      playsinline
      preload="none"
      width="270"
      height="480"
      aria-label={caption || 'Digital World AU promo video'}
    ></video>
    {#if hasVoice}
      <button
        type="button"
        class="ad-video__sound"
        onclick={toggleSound}
        aria-pressed={!muted}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      >
        {muted ? '🔇 Sound off' : '🔊 Sound on'}
      </button>
    {/if}
  </div>
  {#if caption}
    <figcaption>{caption}</figcaption>
  {/if}
</figure>

<style lang="scss">
  @use '../styles/tokens' as *;

  .ad-video {
    margin: 0 auto;
    max-width: 270px;
    width: 100%;

    &__frame {
      position: relative;
      aspect-ratio: 9 / 16;
      border-radius: 28px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: #05070c;
      box-shadow: 0 24px 56px rgba(0, 0, 0, 0.7), 0 0 36px rgba(1, 106, 212, 0.18);

      video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
    }

    &__sound {
      position: absolute;
      right: 0.7rem;
      bottom: 0.7rem;
      padding: 0.38rem 0.75rem;
      border-radius: $radius-pill;
      border: 1px solid rgba(255, 255, 255, 0.28);
      background: rgba(0, 0, 0, 0.72);
      backdrop-filter: blur(8px);
      color: #ffffff;
      font-family: $font-mono;
      font-size: 0.7rem;
      font-weight: 600;
      cursor: pointer;

      &:hover {
        border-color: $accent-emerald;
      }
    }

    figcaption {
      margin-top: 0.7rem;
      text-align: center;
      font-size: 0.78rem;
      color: $text-muted;
    }
  }
</style>
