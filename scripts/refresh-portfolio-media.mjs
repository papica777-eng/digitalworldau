import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';

const EDGE_PATHS = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];

const OUT_DIR = path.resolve('public/media/flagships');
const VIDEOS_DIR = path.resolve('public/videos');
const DEBUG_PORT = 9296;

const ONLY_ARG = process.argv.find((a) => a.startsWith('--only='));
const ONLY_IDS = ONLY_ARG ? new Set(ONLY_ARG.slice('--only='.length).split(',')) : null;
const QA_ARG = process.argv.find((a) => a.startsWith('--qa='));
const QA_URL = QA_ARG ? QA_ARG.slice('--qa='.length) : null;
const QA_OUT_ARG = process.argv.find((a) => a.startsWith('--out='));
const QA_OUT_DIR = QA_OUT_ARG ? path.resolve(QA_OUT_ARG.slice('--out='.length)) : OUT_DIR;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findBrowser() {
  for (const p of EDGE_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Microsoft Edge or Chrome executable not found.');
}

async function waitForDevTools(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // still booting
    }
    await sleep(200);
  }
  throw new Error('Timed out waiting for headless browser DevTools.');
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || 'CDP error'));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}, timeoutMs = 20000) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on ${method} (${timeoutMs}ms)`));
        }
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (val) => {
          clearTimeout(timer);
          resolve(val);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJs(expression, timeoutMs = 15000) {
    const res = await this.send(
      'Runtime.evaluate',
      { expression, awaitPromise: true, returnByValue: true },
      timeoutMs
    );
    return res?.result?.value;
  }

  close() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.close();
    }
  }
}

async function dismissOverlays(cdp) {
  await cdp
    .evalJs(`(() => {
      try { sessionStorage.setItem('cevapi_community_seen', '1'); } catch {}
      try { if (typeof window.toggleDivisionRail === 'function') window.toggleDivisionRail(false); } catch {}
      document.querySelectorAll('.cpt-rail-close, .l13-modal__close, .cookie-accept, [data-dismiss-modal]').forEach((btn) => {
        try { btn.click(); } catch {}
      });
      document.querySelectorAll('.l13-modal-backdrop, .l13-modal, .cookie-banner, #cookie-banner, .cpt-cookie').forEach((el) => {
        el.style.display = 'none';
      });
      document.querySelectorAll('.cpt-div-drawer.is-open, .drawer.open, .div-drawer.is-open, #divDrawer.open').forEach((el) => {
        el.classList.remove('is-open', 'open');
      });
      return true;
    })()`)
    .catch(() => {});
}

async function openPage(cdp, url, width, height, isMobile, waitMs = 3800) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: isMobile ? 2 : 1,
    mobile: isMobile,
  });

  await cdp.send('Network.setUserAgentOverride', {
    userAgent: isMobile
      ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
      : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
  });

  await cdp.send('Page.navigate', { url: 'about:blank' });
  await sleep(120);
  await cdp.send('Page.navigate', { url });
  await sleep(waitMs);

  const docHeight = await cdp
    .evalJs(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      try { await Promise.race([document.fonts.ready, sleep(1800)]); } catch {}
      const total = Math.min(document.documentElement.scrollHeight || 3200, 5200);
      if (total > window.innerHeight + 120) {
        for (let y = 0; y <= total; y += 720) {
          window.scrollTo(0, y);
          await sleep(110);
        }
        window.scrollTo(0, 0);
        await sleep(350);
      }
      document.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));
      return document.documentElement.scrollHeight || window.innerHeight;
    })()`)
    .catch(() => height);

  await dismissOverlays(cdp);
  await sleep(600);
  // Freeze background video decoding so subsequent CDP screenshots never contend with SwiftShader
  await cdp.evalJs(`(() => { document.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch {} }); return true; })()`).catch(() => {});
  return Number(docHeight) || height;
}

async function saveShot(cdp, outPng, clip) {
  const params = {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: Boolean(clip),
  };
  if (clip) params.clip = clip;
  const { data } = await cdp.send('Page.captureScreenshot', params, 25000);
  fs.writeFileSync(outPng, Buffer.from(data, 'base64'));
}

function pngToWebp(inPng, outWebp, maxWidth, quality = 84) {
  const vf = maxWidth ? `scale='min(${maxWidth},iw)':-2` : 'scale=iw:ih';
  execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-y',
      '-i', inPng,
      '-vf', vf,
      '-c:v', 'libwebp',
      '-quality', String(quality),
      '-compression_level', '5',
      outWebp,
    ],
    { stdio: 'inherit' }
  );
  const kb = (fs.statSync(outWebp).size / 1024).toFixed(1);
  console.log(`  [webp] ${path.basename(outWebp)} (${kb} KB)`);
}

function vstackPngs(pngList, outPng) {
  const inputs = pngList.flatMap((p) => ['-i', p]);
  execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-y',
      ...inputs,
      '-filter_complex',
      `vstack=inputs=${pngList.length}`,
      outPng,
    ],
    { stdio: 'inherit' }
  );
}

function buildScrollTourVideo(fullPng, outBaseName) {
  const mp4Path = path.join(VIDEOS_DIR, `${outBaseName}.mp4`);
  const webmPath = path.join(VIDEOS_DIR, `${outBaseName}.webm`);
  const filter =
    "scale=1280:-2,format=yuv420p," +
    "crop=1280:800:0:'max(0, ih-800)*(0.5 - 0.5*cos(PI*min(1, max(0, (t-0.7)/8.4))))'";

  execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-y',
      '-loop', '1',
      '-framerate', '30',
      '-t', '9.8',
      '-i', fullPng,
      '-vf', filter,
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '24',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      '-an',
      mp4Path,
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-y',
      '-loop', '1',
      '-framerate', '30',
      '-t', '9.8',
      '-i', fullPng,
      '-vf', filter,
      '-c:v', 'libvpx-vp9',
      '-b:v', '0',
      '-crf', '34',
      '-deadline', 'realtime',
      '-cpu-used', '6',
      '-pix_fmt', 'yuv420p',
      '-an',
      webmPath,
    ],
    { stdio: 'inherit' }
  );

  console.log(
    `  [video] ${outBaseName}.mp4 (${(fs.statSync(mp4Path).size / 1024).toFixed(0)} KB) | .webm (${(fs.statSync(webmPath).size / 1024).toFixed(0)} KB)`
  );
}

async function captureCevapi(cdp) {
  console.log('\n=== Capturing CEVAPI (https://thecevapiproject.com.au/) ===');
  const h = await openPage(cdp, 'https://thecevapiproject.com.au/', 1440, 900, false, 5200);
  const fullH = Math.min(Math.max(h, 2400), 3600);

  const heroPng = path.join(OUT_DIR, 'cevapi-desktop-hero.png');
  await saveShot(cdp, heroPng);
  pngToWebp(heroPng, path.join(OUT_DIR, 'cevapi-desktop-hero.webp'), 1440, 84);
  pngToWebp(heroPng, path.join(OUT_DIR, 'cevapi-thumb.webp'), 720, 82);

  await cdp.evalJs(`window.scrollTo(0, ${Math.round((fullH - 900) * 0.45)})`);
  await sleep(600);
  await dismissOverlays(cdp);
  const midPng = path.join(OUT_DIR, 'cevapi-desktop-mid.png');
  await saveShot(cdp, midPng);
  pngToWebp(midPng, path.join(OUT_DIR, 'cevapi-desktop-mid.webp'), 1280, 82);

  await cdp.evalJs('window.scrollTo(0, 0)');
  await sleep(450);
  await dismissOverlays(cdp);
  const fullPng = path.join(OUT_DIR, 'cevapi-desktop-full.png');
  await saveShot(cdp, fullPng, { x: 0, y: 0, width: 1440, height: fullH, scale: 1 });
  pngToWebp(fullPng, path.join(OUT_DIR, 'cevapi-desktop-full.webp'), 1280, 80);
  buildScrollTourVideo(fullPng, 'flagship-cevapi');

  // Mobile: wait slightly longer and dispatch touch so vintage stage settles cleanly
  const mh = await openPage(cdp, 'https://thecevapiproject.com.au/', 390, 844, true, 5800);
  await dismissOverlays(cdp);
  const fullMh = Math.min(Math.max(mh, 1800), 2800);
  const mHeroPng = path.join(OUT_DIR, 'cevapi-mobile-hero.png');
  await saveShot(cdp, mHeroPng);
  pngToWebp(mHeroPng, path.join(OUT_DIR, 'cevapi-mobile-hero.webp'), 540, 84);
  const mFullPng = path.join(OUT_DIR, 'cevapi-mobile-full.png');
  await saveShot(cdp, mFullPng, { x: 0, y: 0, width: 390, height: fullMh, scale: 1.5 });
  pngToWebp(mFullPng, path.join(OUT_DIR, 'cevapi-mobile-full.webp'), 540, 80);

  for (const f of [heroPng, midPng, fullPng, mHeroPng, mFullPng]) {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }
}

async function captureOrigigi(cdp) {
  console.log('\n=== Capturing ORIGIGI (https://origigi.digitalworldau.com/) ===');
  await openPage(cdp, 'https://origigi.digitalworldau.com/', 1440, 900, false, 4200);

  const heroPng = path.join(OUT_DIR, 'origigi-desktop-hero.png');
  await saveShot(cdp, heroPng);
  pngToWebp(heroPng, path.join(OUT_DIR, 'origigi-desktop-hero.webp'), 1440, 84);
  pngToWebp(heroPng, path.join(OUT_DIR, 'origigi-thumb.webp'), 720, 82);

  // Switch live deck to WDFRD™ MENU panel for interactive ordering showcase!
  await cdp.evalJs(`(() => {
    const btns = Array.from(document.querySelectorAll('button, a'));
    const menuBtn = btns.find((b) => /WDFRD.*MENU/i.test(b.textContent || ''));
    if (menuBtn) menuBtn.click();
    return Boolean(menuBtn);
  })()`);
  await sleep(1200);
  await dismissOverlays(cdp);
  const midPng = path.join(OUT_DIR, 'origigi-desktop-mid.png');
  await saveShot(cdp, midPng);
  pngToWebp(midPng, path.join(OUT_DIR, 'origigi-desktop-mid.webp'), 1280, 82);

  // Switch deck to PRAHRAN MARKET / CAPSULE MERCH for 3rd stitched showcase band
  await cdp.evalJs(`(() => {
    const btns = Array.from(document.querySelectorAll('button, a'));
    const packBtn = btns.find((b) => /ORIGIGI PACKAGING 3D/i.test(b.textContent || ''));
    if (packBtn) packBtn.click();
    return Boolean(packBtn);
  })()`);
  await sleep(1600);
  const thirdPng = path.join(OUT_DIR, 'origigi-desktop-packpreview.png');
  await saveShot(cdp, thirdPng);

  // Dedicated 3D PBR Packaging Studio (/packaging/)
  await openPage(cdp, 'https://origigi.digitalworldau.com/packaging/', 1440, 900, false, 5200);
  const packPng = path.join(OUT_DIR, 'origigi-packaging.png');
  await saveShot(cdp, packPng);
  pngToWebp(packPng, path.join(OUT_DIR, 'origigi-packaging.webp'), 1280, 84);

  // Stitch the 3 real desktop views (Hearth + WDFRD Menu + 3D Packaging Studio) into a tall full showcase
  const fullPng = path.join(OUT_DIR, 'origigi-desktop-full.png');
  vstackPngs([heroPng, midPng, packPng], fullPng);
  pngToWebp(fullPng, path.join(OUT_DIR, 'origigi-desktop-full.webp'), 1280, 80);
  buildScrollTourVideo(fullPng, 'flagship-origigi');

  // Mobile Hero + Stitched Mobile Full (Hearth + Menu)
  const mh = await openPage(cdp, 'https://origigi.digitalworldau.com/', 390, 844, true, 4200);
  const mHeroPng = path.join(OUT_DIR, 'origigi-mobile-hero.png');
  await saveShot(cdp, mHeroPng);
  pngToWebp(mHeroPng, path.join(OUT_DIR, 'origigi-mobile-hero.webp'), 540, 84);

  const mFullPng = path.join(OUT_DIR, 'origigi-mobile-full.png');
  if (mh > 1400) {
    await saveShot(cdp, mFullPng, { x: 0, y: 0, width: 390, height: Math.min(mh, 2800), scale: 1.5 });
  } else {
    // Capture mobile menu panel too and stitch
    await cdp.evalJs(`(() => {
      const btns = Array.from(document.querySelectorAll('button, a'));
      const menuBtn = btns.find((b) => /WDFRD.*MENU|EXPLORE WDFRD/i.test(b.textContent || ''));
      if (menuBtn) menuBtn.click();
    })()`);
    await sleep(1100);
    const mMenuPng = path.join(OUT_DIR, 'origigi-mobile-menu.png');
    await saveShot(cdp, mMenuPng);
    vstackPngs([mHeroPng, mMenuPng], mFullPng);
    if (fs.existsSync(mMenuPng)) fs.unlinkSync(mMenuPng);
  }
  pngToWebp(mFullPng, path.join(OUT_DIR, 'origigi-mobile-full.webp'), 540, 80);

  for (const f of [heroPng, midPng, thirdPng, packPng, fullPng, mHeroPng, mFullPng]) {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }
}

async function captureStandardSite(cdp, cfg) {
  console.log(`\n=== Capturing ${cfg.id.toUpperCase()} (${cfg.url}) ===`);
  const h = await openPage(cdp, cfg.url, 1440, 900, false, cfg.waitMs);
  const fullH = Math.min(Math.max(h, 2400), cfg.maxDesktopHeight);

  const heroPng = path.join(OUT_DIR, `${cfg.id}-desktop-hero.png`);
  await saveShot(cdp, heroPng);
  pngToWebp(heroPng, path.join(OUT_DIR, `${cfg.id}-desktop-hero.webp`), 1440, 84);
  pngToWebp(heroPng, path.join(OUT_DIR, `${cfg.id}-thumb.webp`), 720, 82);

  await cdp.evalJs(`window.scrollTo(0, ${Math.round((fullH - 900) * cfg.midRatio)})`);
  await sleep(600);
  await dismissOverlays(cdp);
  const midPng = path.join(OUT_DIR, `${cfg.id}-desktop-mid.png`);
  await saveShot(cdp, midPng);
  pngToWebp(midPng, path.join(OUT_DIR, `${cfg.id}-desktop-mid.webp`), 1280, 82);

  await cdp.evalJs('window.scrollTo(0, 0)');
  await sleep(450);
  await dismissOverlays(cdp);
  const fullPng = path.join(OUT_DIR, `${cfg.id}-desktop-full.png`);
  await saveShot(cdp, fullPng, { x: 0, y: 0, width: 1440, height: fullH, scale: 1 });
  pngToWebp(fullPng, path.join(OUT_DIR, `${cfg.id}-desktop-full.webp`), 1280, 80);
  buildScrollTourVideo(fullPng, `flagship-${cfg.id}`);

  if (cfg.subviewUrl) {
    await openPage(cdp, cfg.subviewUrl, 1440, 900, false, 4000);
    const subPng = path.join(OUT_DIR, `${cfg.subviewName}.png`);
    await saveShot(cdp, subPng);
    pngToWebp(subPng, path.join(OUT_DIR, `${cfg.subviewName}.webp`), 1280, 84);
    if (fs.existsSync(subPng)) fs.unlinkSync(subPng);
  }

  const mh = await openPage(cdp, cfg.url, 390, 844, true, cfg.waitMs);
  const fullMh = Math.min(Math.max(mh, 1800), 2800);
  const mHeroPng = path.join(OUT_DIR, `${cfg.id}-mobile-hero.png`);
  await saveShot(cdp, mHeroPng);
  pngToWebp(mHeroPng, path.join(OUT_DIR, `${cfg.id}-mobile-hero.webp`), 540, 84);
  const mFullPng = path.join(OUT_DIR, `${cfg.id}-mobile-full.png`);
  await saveShot(cdp, mFullPng, { x: 0, y: 0, width: 390, height: fullMh, scale: 1.5 });
  pngToWebp(mFullPng, path.join(OUT_DIR, `${cfg.id}-mobile-full.webp`), 540, 80);

  for (const f of [heroPng, midPng, fullPng, mHeroPng, mFullPng]) {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }
}

async function captureAeterna(cdp) {
  console.log('\n=== Capturing AETERNA LIVE SCENES (https://aeterna.website/) ===');

  // --- DESKTOP (1440x900) ---
  await openPage(cdp, 'https://aeterna.website/', 1440, 900, false, 5200);
  // Wait specifically for HeroWebGLStage (28,000 moving silk mesh particles) to be ready
  const deskHeroReady = await cdp
    .evalJs(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let i = 0; i < 16; i++) {
        if (document.querySelector('.hero-webgl-stage.is-ready')) return true;
        await sleep(300);
      }
      return false;
    })()`)
    .catch(() => false);
  console.log(`  [aeterna-desktop] heroWebGLReady=${deskHeroReady}`);

  // 1. Capture live real-time hero frames (moving silk ribbon mesh!) + hero PNG
  const heroPng = path.join(OUT_DIR, 'aeterna-desktop-hero.png');
  await saveShot(cdp, heroPng);
  pngToWebp(heroPng, path.join(OUT_DIR, 'aeterna-desktop-hero.webp'), 1440, 86);
  pngToWebp(heroPng, path.join(OUT_DIR, 'aeterna-thumb.webp'), 720, 84);

  // 2. Capture Organoid (Service 01)
  await cdp.evalJs(`document.getElementById('service-01-oncology')?.scrollIntoView({ behavior: 'instant' })`);
  await sleep(1600);
  const organoidPng = path.join(OUT_DIR, 'aeterna-desktop-organoid.png');
  await saveShot(cdp, organoidPng);

  // 3. Scroll INTO Oncology Apoptosis 0h->168h so GpuDirector renders the living organism!
  await cdp.evalJs(`(() => {
    const el = document.getElementById('oncology-scroll-sim');
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + 650);
    }
  })()`);
  await sleep(2600);
  const cellPng = path.join(OUT_DIR, 'aeterna-desktop-cell.png');
  await saveShot(cdp, cellPng);
  pngToWebp(cellPng, path.join(OUT_DIR, 'aeterna-desktop-mid.webp'), 1280, 84);

  // 4. Scroll directly onto .bio-stage-card so AeternaBioEngine loads Rust/Wasm + 3D Cryo-Glass + Ribbon + Ball-and-Stick!
  await cdp.evalJs(`document.querySelector('#molecular-studio .bio-stage-card')?.scrollIntoView({ behavior: 'instant', block: 'center' })`);
  await sleep(4600);
  // Click Dock Therapeutic Ligand so Ball-and-Stick MRTX1133 sits inside Switch-II with Cyan H-Bonds & BOUND HUD
  const dockVerify = await cdp
    .evalJs(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const dockBtn = document.querySelector('#molecular-studio .bio-dock-btn');
      const hudBefore = document.querySelector('#molecular-studio .bio-hud-tr')?.textContent?.replace(/\\s+/g, ' ').trim() || '';
      dockBtn?.click();
      await sleep(1400);
      const hudDocked = document.querySelector('#molecular-studio .bio-hud-tr')?.textContent?.replace(/\\s+/g, ' ').trim() || '';
      const footerTitle = document.querySelector('#molecular-studio .bio-hud-bl strong')?.textContent?.trim() || '';
      return { hudBefore, hudDocked, footerTitle };
    })()`)
    .catch(() => null);
  console.log('  [aeterna-bio-verify]', JSON.stringify(dockVerify));

  const molPng = path.join(OUT_DIR, 'aeterna-desktop-genome.png');
  await saveShot(cdp, molPng);
  pngToWebp(molPng, path.join(OUT_DIR, 'aeterna-genome.webp'), 1280, 86);

  // Also capture QA proof of Ribbon Only + Entropy / B-Factor + Slider live HUD math
  fs.mkdirSync(QA_OUT_DIR, { recursive: true });
  fs.copyFileSync(molPng, path.join(QA_OUT_DIR, 'aeterna-cryoglass-bound.png'));
  const lensVerify = await cdp
    .evalJs(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const btns = Array.from(document.querySelectorAll('#molecular-studio .bio-lens-btn'));
      btns.find((b) => /Entropy/i.test(b.textContent || ''))?.click();
      btns.find((b) => /Ribbon Only/i.test(b.textContent || ''))?.click();
      await sleep(900);
      const hudRibbonEntropy = document.querySelector('#molecular-studio .bio-hud-tr')?.textContent?.replace(/\\s+/g, ' ').trim() || '';
      return { hudRibbonEntropy };
    })()`)
    .catch(() => null);
  console.log('  [aeterna-lens-verify]', JSON.stringify(lensVerify));
  await saveShot(cdp, path.join(QA_OUT_DIR, 'aeterna-ribbon-entropy.png'));

  // Verify live Thermal Bath slider coupling -> ||T_Theta|| & Stability Index
  const sliderVerify = await cdp
    .evalJs(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const sliders = Array.from(document.querySelectorAll('#molecular-studio input[type="range"]'));
      const tempSlider = sliders[0];
      const before = document.querySelector('#molecular-studio .bio-hud-tr')?.textContent?.replace(/\\s+/g, ' ').trim() || '';
      if (tempSlider) {
        tempSlider.value = '348';
        tempSlider.dispatchEvent(new Event('input', { bubbles: true }));
      }
      await sleep(300);
      const after = document.querySelector('#molecular-studio .bio-hud-tr')?.textContent?.replace(/\\s+/g, ' ').trim() || '';
      return { before, after };
    })()`)
    .catch(() => null);
  console.log('  [aeterna-slider-verify]', JSON.stringify(sliderVerify));

  // 5. PQC Shield subview
  await openPage(cdp, 'https://aeterna.website/pqc', 1440, 900, false, 4000);
  const pqcPng = path.join(OUT_DIR, 'aeterna-pqc.png');
  await saveShot(cdp, pqcPng);
  pngToWebp(pqcPng, path.join(OUT_DIR, 'aeterna-pqc.webp'), 1280, 84);

  // Stitch Desktop Full: Moving Mesh DNA Hero + Living Cell Organism + 3D Genome Studio + PQC Shield
  const fullPng = path.join(OUT_DIR, 'aeterna-desktop-full.png');
  vstackPngs([heroPng, cellPng, molPng, pqcPng], fullPng);
  pngToWebp(fullPng, path.join(OUT_DIR, 'aeterna-desktop-full.webp'), 1280, 82);
  buildScrollTourVideo(fullPng, 'flagship-aeterna');

  // --- MOBILE (390x844 @ 2x Retina) — CAPTURE EVERY LIVE SECTION IN VIEWPORT ---
  await openPage(cdp, 'https://aeterna.website/', 390, 844, true, 5200);
  const mobHeroReady = await cdp
    .evalJs(`(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let i = 0; i < 16; i++) {
        if (document.querySelector('.hero-webgl-stage.is-ready')) return true;
        await sleep(300);
      }
      return false;
    })()`)
    .catch(() => false);
  console.log(`  [aeterna-mobile] heroWebGLReady=${mobHeroReady}`);

  const mHeroPng = path.join(OUT_DIR, 'aeterna-mobile-hero.png');
  await saveShot(cdp, mHeroPng);
  pngToWebp(mHeroPng, path.join(OUT_DIR, 'aeterna-mobile-hero.webp'), 540, 85);

  await cdp.evalJs(`document.getElementById('service-01-oncology')?.scrollIntoView({ behavior: 'instant' })`);
  await sleep(1800);
  const mOrgPng = path.join(OUT_DIR, 'aeterna-mobile-organoid.png');
  await saveShot(cdp, mOrgPng);

  await cdp.evalJs(`(() => {
    const el = document.getElementById('oncology-scroll-sim');
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + 550);
    }
  })()`);
  await sleep(2800);
  const mCellPng = path.join(OUT_DIR, 'aeterna-mobile-cell.png');
  await saveShot(cdp, mCellPng);

  await cdp.evalJs(`document.querySelector('#molecular-studio .bio-stage-card')?.scrollIntoView({ behavior: 'instant', block: 'center' })`);
  await sleep(4600);
  await cdp.evalJs(`document.querySelector('#molecular-studio .bio-dock-btn')?.click()`).catch(() => {});
  await sleep(1400);
  const mMolPng = path.join(OUT_DIR, 'aeterna-mobile-genome.png');
  await saveShot(cdp, mMolPng);
  fs.copyFileSync(mHeroPng, path.join(QA_OUT_DIR, 'aeterna-mobile-hero.png'));
  fs.copyFileSync(mCellPng, path.join(QA_OUT_DIR, 'aeterna-mobile-cell.png'));
  fs.copyFileSync(mMolPng, path.join(QA_OUT_DIR, 'aeterna-mobile-genome.png'));

  // Stitch Mobile Full: Hero + Organoid + Living Cell Apoptosis + 3D Genome Studio
  const mFullPng = path.join(OUT_DIR, 'aeterna-mobile-full.png');
  vstackPngs([mHeroPng, mOrgPng, mCellPng, mMolPng], mFullPng);
  pngToWebp(mFullPng, path.join(OUT_DIR, 'aeterna-mobile-full.webp'), 540, 82);

  for (const f of [heroPng, organoidPng, cellPng, molPng, pqcPng, fullPng, mHeroPng, mOrgPng, mCellPng, mMolPng, mFullPng]) {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(VIDEOS_DIR, { recursive: true });

  const browserPath = findBrowser();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dw-flagship-cap-'));

  const proc = spawn(
    browserPath,
    [
      '--headless=new',
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--autoplay-policy=no-user-gesture-required',
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let cdp;
  try {
    const wsUrl = await waitForDevTools(DEBUG_PORT);
    cdp = new CdpClient(wsUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    if (QA_URL) {
      fs.mkdirSync(QA_OUT_DIR, { recursive: true });
      console.log(`\n=== QA Visual Capture: ${QA_URL} ===`);
      await openPage(cdp, QA_URL, 1440, 900, false, 3000);
      await saveShot(cdp, path.join(QA_OUT_DIR, 'qa-desktop-hero.png'));

      // Scroll to #projects theater
      await cdp.evalJs(`document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' })`);
      await sleep(700);
      await saveShot(cdp, path.join(QA_OUT_DIR, 'qa-desktop-theater.png'));

      // Click ORIGIGI command card to verify exact height balance (zero left void!)
      await cdp.evalJs(`(() => {
        const cards = Array.from(document.querySelectorAll('.command-card'));
        cards[1]?.click();
        document.querySelector('.studio-theater')?.scrollIntoView({ behavior: 'instant', block: 'center' });
      })()`);
      await sleep(900);
      await saveShot(cdp, path.join(QA_OUT_DIR, 'qa-desktop-origigi-balanced.png'));

      // Click AETERNA + Split Sync to verify iPhone dense scroll (zero blank screen!)
      await cdp.evalJs(`(() => {
        const cards = Array.from(document.querySelectorAll('.command-card'));
        cards[3]?.click();
        const btns = Array.from(document.querySelectorAll('.tool-btn'));
        btns.find((b) => /Split Sync/i.test(b.textContent || ''))?.click();
      })()`);
      await sleep(900);
      await saveShot(cdp, path.join(QA_OUT_DIR, 'qa-desktop-aeterna-split.png'));

      // Measure total page height
      const pageHeight = await cdp.evalJs(`document.documentElement.scrollHeight`);
      console.log(`TOTAL_PAGE_HEIGHT_DESKTOP=${pageHeight}px`);

      // Mobile QA
      await openPage(cdp, QA_URL, 390, 844, true, 3000);
      await saveShot(cdp, path.join(QA_OUT_DIR, 'qa-mobile-hero.png'));
      console.log('QA_VISUAL_COMPLETE');
      return;
    }

    if (!ONLY_IDS || ONLY_IDS.has('cevapi')) {
      await captureCevapi(cdp);
    }
    if (!ONLY_IDS || ONLY_IDS.has('origigi')) {
      await captureOrigigi(cdp);
    }
    if (!ONLY_IDS || ONLY_IDS.has('cptmma')) {
      await captureStandardSite(cdp, {
        id: 'cptmma',
        url: 'https://cptmma.com/',
        waitMs: 4200,
        maxDesktopHeight: 4400,
        midRatio: 0.36,
        subviewUrl: 'https://cptmma.com/canine/',
        subviewName: 'cptmma-canine',
      });
    }
    if (!ONLY_IDS || ONLY_IDS.has('aeterna')) {
      await captureAeterna(cdp);
    }

    console.log('\nDONE: Flagship portfolio media refreshed!');
  } finally {
    if (cdp) cdp.close();
    proc.kill();
    await sleep(500);
    try {
      fs.rmSync(profileDir, { recursive: true, force: true });
    } catch {
      // Ignore transient Windows file lock on temp browser profile
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
