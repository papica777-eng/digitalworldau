export interface BudgetTier {
  id: number;
  labelAud: string;
  labelEur: string;
  minEurCents: number;
  maxEurCents: number;
}

export const BUDGET_TIERS: BudgetTier[] = [
  { id: 1, labelAud: 'Speed & Conversion Sprint — A$750', labelEur: '€450', minEurCents: 45_500, maxEurCents: 45_500 },
  { id: 2, labelAud: 'Landing Page / Starter Site — A$1,900 – A$2,800', labelEur: '€1,150 – €1,700', minEurCents: 115_152, maxEurCents: 169_697 },
  { id: 3, labelAud: 'Business & Corporate Website — A$4,500 – A$8,500', labelEur: '€2,750 – €5,150', minEurCents: 272_727, maxEurCents: 515_152 },
  { id: 4, labelAud: 'Custom E-Commerce Store — A$6,500 – A$15,000', labelEur: '€3,950 – €9,100', minEurCents: 393_939, maxEurCents: 909_091 },
  { id: 5, labelAud: 'Enterprise Platform & Growth — A$15,000 – A$35,000+', labelEur: '€9,100 – €21,200+', minEurCents: 909_091, maxEurCents: 2_121_212 },
];

export const MEGA_MENU = {
  design: [
    { label: 'UI/UX Product Design', desc: 'Conversion-focused user journeys & interactive prototypes', href: '/#contact', preset: 'UI/UX & Web Design' },
    { label: 'Bespoke Web Design', desc: 'High-contrast dark & editorial brand experiences', href: '/#contact', preset: 'UI/UX & Web Design' },
    { label: 'Brand Identity Systems', desc: 'Logo marks, motion guidelines & visual systems', href: '/#contact', preset: 'UI/UX & Web Design' },
  ],
  development: [
    { label: 'Custom Websites', desc: 'Fast-loading business websites built to convert', href: '/#contact', preset: 'Custom Development' },
    { label: 'E-Commerce Flagships', desc: 'High-volume D2C stores engineered for mobile speed', href: '/#contact', preset: 'E-Commerce Store' },
    { label: 'Maintenance & Security SLA', desc: '24/7 uptime monitoring, backups & hardening', href: '/#contact', preset: 'Custom Development' },
  ],
  marketing: [
    { label: 'Technical & Local SEO', desc: 'Higher Google rankings, local visibility & steady leads', href: '/#contact', preset: 'SEO & Paid Growth' },
    { label: 'Paid Search & Google Ads CRO', desc: 'High-converting landing pages & ROI tracking', href: '/#contact', preset: 'SEO & Paid Growth' },
    { label: 'Email & Lifecycle Flows', desc: 'Automated retention, VIP tiers & cart recovery', href: '/#contact', preset: 'SEO & Paid Growth' },
  ],
};

export type PortfolioIndustry = 'E-Commerce' | 'Trades & Services' | 'Sports & Health' | 'Corporate & B2B';

export type FlagshipIndustry = 'Hospitality & Food' | 'Sports & Academies' | 'Deep-Tech & Enterprise';

export interface FlagshipHotspot {
  x: number;
  y: number;
  label: string;
  detail: string;
}

export interface FlagshipChapter {
  id: string;
  label: string;
  scrollPct: number;
  image?: string;
  caption: string;
}

export interface FlagshipProject {
  id: 'cevapi' | 'origigi' | 'cptmma' | 'aeterna' | 'autoquote';
  num: string;
  name: string;
  shortName: string;
  domain: string;
  liveUrl: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  industry: FlagshipIndustry;
  category: string;
  location: string;
  accentHex: string;
  accentGlow: string;
  allowIframeSandbox: boolean;
  headline: string;
  challenge: string;
  solution: string;
  proofQuote: string;
  author: string;
  authorRole: string;
  monogram: string;
  avatar?: string;
  stack: string[];
  badgeMetric: string;
  loadSpeed: string;
  lighthouseScore: string;
  metrics: Array<{ value: string; label: string }>;
  media: {
    desktopHero: string;
    desktopMid: string;
    desktopFull: string;
    mobileHero: string;
    mobileFull: string;
    thumb: string;
    subview?: string;
    subviewLabel?: string;
    videoMp4: string;
    videoWebm: string;
  };
  chapters: FlagshipChapter[];
  hotspots: FlagshipHotspot[];
  quotePreset: {
    scope: string;
    budgetIndex: number;
    label: string;
  };
}

export const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: 'cevapi',
    num: '01',
    name: 'The Ćevapi Project',
    shortName: 'The Ćevapi Project',
    domain: 'cevapi.digitalworldau.com',
    liveUrl: 'https://cevapi.digitalworldau.com/',
    industry: 'Hospitality & Food',
    category: 'Brand Flagship & Retail Hub',
    location: 'Queen Victoria Market, Melbourne VIC',
    accentHex: '#f59e0b',
    accentGlow: 'rgba(245, 158, 11, 0.28)',
    allowIframeSandbox: false,
    headline: '1970s Balkan Street Nostalgia Meets Real-Time 3D Physics & Sub-Second Speed',
    challenge:
      'Cut through Melbourne’s crowded Queen Victoria Market food scene with an unforgettable heritage aesthetic that still loads instantaneously on 4G mobile phones.',
    solution:
      'Engineered an Astro 5 + Svelte 5 flagship featuring interactive falling vintage physics (Yugo, Cockta, Kraš 505, K67 kiosk), kinetic charcoal typography, live Cloudflare Worker QVM trading hours, and Rust/Wasm atomic pricing.',
    proofQuote:
      'Built from scratch with bespoke SVG neon branding, responsive WebP delivery, deferred physics hydration, and zero layout shift — proving bold storytelling and sub-second mobile performance belong together.',
    author: 'The Ćevapi Project',
    authorRole: 'Queen Victoria Market Flagship · Melbourne, VIC',
    monogram: 'TC',
    stack: ['Astro 5', 'Svelte 5', 'Canvas / 3D Physics', 'Rust / Wasm', 'Cloudflare Workers'],
    badgeMetric: '4.7 ★ (454) · QVM Melbourne',
    loadSpeed: '0.9s FCP',
    lighthouseScore: '0.001 CLS',
    metrics: [
      { value: '4.7 ★ (454)', label: 'Google QVM Rating' },
      { value: '0.9 sec', label: 'Mobile Paint Speed' },
      { value: '0.001', label: 'Layout Shift (CLS)' },
      { value: '3D + Wasm', label: 'Custom Physics Stack' },
    ],
    media: {
      desktopHero: '/media/flagships/cevapi-desktop-hero.webp',
      desktopMid: '/media/flagships/cevapi-desktop-mid.webp',
      desktopFull: '/media/flagships/cevapi-desktop-full.webp',
      mobileHero: '/media/flagships/cevapi-mobile-hero.webp',
      mobileFull: '/media/flagships/cevapi-mobile-full.webp',
      thumb: '/media/flagships/cevapi-thumb.webp',
      videoMp4: '/videos/flagship-cevapi.mp4',
      videoWebm: '/videos/flagship-cevapi.webm',
    },
    chapters: [
      {
        id: 'hero',
        label: '01 · Neon Stage & Physics',
        scrollPct: 0,
        caption: 'Custom neon wordmark + interactive falling vintage Balkan objects in real time',
      },
      {
        id: 'cards',
        label: '02 · Retail, Cockta & Gallery',
        scrollPct: 48,
        image: '/media/flagships/cevapi-desktop-mid.webp',
        caption: 'High-impact editorial poster cards for retail, wholesale 2027 & community growth',
      },
      {
        id: 'hours',
        label: '03 · Live QVM Trading Hours',
        scrollPct: 88,
        caption: 'Cloudflare Edge live trading hours synced to Queen Victoria Market walk-in schedule',
      },
    ],
    hotspots: [
      {
        x: 50,
        y: 11,
        label: 'Responsive Neon LCP Wordmark',
        detail: '14.5 KB high-DPI WebP with fetchpriority="high" & srcset preload for instant mobile 4G paint.',
      },
      {
        x: 52,
        y: 52,
        label: 'Interactive Falling Vintage Physics',
        detail: 'Deferred canvas + rigid-body engine with mobile DPR clamping and zero initial main-thread block.',
      },
      {
        x: 50,
        y: 86,
        label: 'Cloudflare Worker Trading Status',
        detail: 'IntersectionObserver-deferred live Melbourne market hours endpoint with zero render blocking.',
      },
    ],
    quotePreset: {
      scope: 'UI/UX & Web Design',
      budgetIndex: 2,
      label: 'The Ćevapi Project Style — Melbourne Brand Flagship',
    },
  },
  {
    id: 'origigi',
    num: '02',
    name: 'ORIGIGI Street Food',
    shortName: 'ORIGIGI Street',
    domain: 'origigi.digitalworldau.com',
    liveUrl: 'https://origigi.digitalworldau.com/',
    secondaryUrl: 'https://origigi.digitalworldau.com/packaging/',
    secondaryLabel: '3D Packaging Studio ↗',
    industry: 'Hospitality & Food',
    category: 'Hospitality Commerce & 3D Lab',
    location: 'Prahran Market, Melbourne VIC',
    accentHex: '#fb7185',
    accentGlow: 'rgba(251, 113, 133, 0.28)',
    allowIframeSandbox: false,
    headline: 'Direct Square POS Ordering, AI Concierge & 1:1 Three.js Packaging Studio',
    challenge:
      'Eliminate 28–35% delivery-app commissions and slow 12-week WordPress redirect builds before opening a flagship Melbourne hospitality venue.',
    solution:
      'Architected a zero-reload multi-panel hospitality deck featuring WDFRD™ live ordering, direct Cloudflare Edge Square Checkout + HMAC-SHA256 webhooks, AI venue concierge, and a dedicated 3D PBR packaging inspector.',
    proofQuote:
      'Delivered in days instead of a 3-month WordPress cycle — combining direct Square POS order routing, zero third-party commission drag, and a bespoke Three.js 3D packaging showcase.',
    author: 'ORIGIGI Street Food',
    authorRole: 'Melbourne Hospitality & Direct Commerce Platform',
    monogram: 'OR',
    stack: ['Astro 5', 'Svelte 5', 'Square Edge API', 'Three.js 3D PBR', 'HMAC-SHA256'],
    badgeMetric: '0% Delivery Tax · Live Square API',
    loadSpeed: '0.7s Edge',
    lighthouseScore: '98 / 100',
    metrics: [
      { value: '0% Tax', label: 'Direct Square POS' },
      { value: '14 Days', label: 'vs 12-Wk WordPress' },
      { value: '13 CAD', label: '3D PBR Box Models' },
      { value: '6 Views', label: 'Instant Deck + AI' },
    ],
    media: {
      desktopHero: '/media/flagships/origigi-desktop-hero.webp',
      desktopMid: '/media/flagships/origigi-desktop-mid.webp',
      desktopFull: '/media/flagships/origigi-desktop-full.webp',
      mobileHero: '/media/flagships/origigi-mobile-hero.webp',
      mobileFull: '/media/flagships/origigi-mobile-full.webp',
      thumb: '/media/flagships/origigi-thumb.webp',
      subview: '/media/flagships/origigi-packaging.webp',
      subviewLabel: '3D PBR Packaging Lab (/packaging/)',
      videoMp4: '/videos/flagship-origigi.mp4',
      videoWebm: '/videos/flagship-origigi.webm',
    },
    chapters: [
      {
        id: 'hero',
        label: '01 · Hearth Overview & Deck',
        scrollPct: 0,
        caption: 'Flagship Prahran Market storytelling deck with instant panel transitions',
      },
      {
        id: 'menu',
        label: '02 · Direct Square Ordering',
        scrollPct: 45,
        image: '/media/flagships/origigi-desktop-mid.webp',
        caption: 'Direct Square POS checkout drawer, HMAC-verified webhooks & zero app commission',
      },
      {
        id: 'packaging',
        label: '03 · 3D Packaging Studio',
        scrollPct: 0,
        image: '/media/flagships/origigi-packaging.webp',
        caption: 'Interactive Three.js 3D PBR reality viewer & 1:1 mm dieline CAD studio (/packaging/)',
      },
    ],
    hotspots: [
      {
        x: 24,
        y: 16,
        label: 'Zero-Reload 6-Panel Deck',
        detail: 'Instant client-side view switching across Hearth, 1974 Artifacts, WDFRD™ Menu, 3D Packaging & Merch.',
      },
      {
        x: 75,
        y: 48,
        label: 'Direct Cloudflare Square API',
        detail: 'Native /api/checkout + HMAC-SHA256 webhook verification straight to Square POS — zero redirect.',
      },
      {
        x: 50,
        y: 80,
        label: 'Dedicated 3D Packaging Lab',
        detail: 'Interactive /packaging/ Three.js PBR studio rendering all 13 ORIGIGI manufacturing dielines in 3D.',
      },
    ],
    quotePreset: {
      scope: 'E-Commerce Store',
      budgetIndex: 3,
      label: 'ORIGIGI Style — Direct Hospitality Commerce & 3D Studio',
    },
  },
  {
    id: 'cptmma',
    num: '03',
    name: 'CPT MMA & Canine Melbourne',
    shortName: 'CPT MMA · K9',
    domain: 'cptmma.com',
    liveUrl: 'https://cptmma.com/',
    secondaryUrl: 'https://cptmma.com/canine/',
    secondaryLabel: 'CPT Canine 10-Wk Portal ↗',
    industry: 'Sports & Academies',
    category: 'Dual-Division Academy & Web App',
    location: 'Melbourne & Ringwood, VIC',
    accentHex: '#00f5a0',
    accentGlow: 'rgba(0, 245, 160, 0.26)',
    allowIframeSandbox: true,
    headline: 'Dual-Division Combat Academy & Interactive 10-Week K9 Client Portal',
    challenge:
      'Position ONE Championship veteran Sotir Kichukov for premium small-group & 1-on-1 Melbourne coaching while unifying a second high-value Canine Personal Training business.',
    solution:
      'Engineered an ultra-fast dark fight-camp flagship with seamless Combat ↔ Canine division switching, application-only intake qualification, AI coach concierge, and a 10-week K9 progress tracker app.',
    proofQuote:
      'Every frame carries the discipline of a real fight camp. The dark architecture, clear training protocols, and streamlined application funnel keep our Melbourne rosters filled with committed athletes.',
    author: 'Sotir Kichukov',
    authorRole: 'Head Coach & ONE Championship Veteran · Melbourne, VIC',
    monogram: 'CP',
    avatar: '/media/brands/cpt-mark.webp',
    stack: ['Dual-Division App', '0.78s Mobile', 'AI Concierge', '10-Wk K9 Tracker', 'Local VIC SEO'],
    badgeMetric: '0.78s Mobile · ONE Vet Melbourne',
    loadSpeed: '0.78s Mobile',
    lighthouseScore: '99 / 100',
    metrics: [
      { value: '0.78 sec', label: 'Mobile Load Speed' },
      { value: 'ONE Vet', label: '31 Pro Fights Brand' },
      { value: '2-in-1', label: 'Combat + K9 Portal' },
      { value: '5.0 ★', label: 'Athlete Testimonials' },
    ],
    media: {
      desktopHero: '/media/flagships/cptmma-desktop-hero.webp',
      desktopMid: '/media/flagships/cptmma-desktop-mid.webp',
      desktopFull: '/media/flagships/cptmma-desktop-full.webp',
      mobileHero: '/media/flagships/cptmma-mobile-hero.webp',
      mobileFull: '/media/flagships/cptmma-mobile-full.webp',
      thumb: '/media/flagships/cptmma-thumb.webp',
      subview: '/media/flagships/cptmma-canine.webp',
      subviewLabel: 'CPT Canine 10-Week Portal (/canine/)',
      videoMp4: '/videos/flagship-cptmma.mp4',
      videoWebm: '/videos/flagship-cptmma.webm',
    },
    chapters: [
      {
        id: 'hero',
        label: '01 · Combat HQ & Intake',
        scrollPct: 0,
        caption: 'High-contrast fight camp hero with above-the-fold Melbourne trial application',
      },
      {
        id: 'programs',
        label: '02 · Protocols & Reviews',
        scrollPct: 42,
        image: '/media/flagships/cptmma-desktop-mid.webp',
        caption: 'MMA, K1 kickboxing & wrestling tracks paired with verified 5-star athlete proof',
      },
      {
        id: 'canine',
        label: '03 · CPT Canine K9 Portal',
        scrollPct: 0,
        image: '/media/flagships/cptmma-canine.webp',
        caption: 'Dedicated Melbourne 1-on-1 dog training division with 10-week progress tracker (/canine/)',
      },
    ],
    hotspots: [
      {
        x: 74,
        y: 44,
        label: 'Application-Only Conversion Card',
        detail: 'Above-the-fold qualification form capturing committed Melbourne fighters & beginners in 30 seconds.',
      },
      {
        x: 24,
        y: 20,
        label: 'Combat ↔ Canine Ecosystem',
        detail: 'Unified architecture serving both MMA/K1 fight camp and 1-on-1 K9 obedience under one Melbourne brand.',
      },
      {
        x: 82,
        y: 84,
        label: 'Interactive CPT AI Concierge',
        detail: '24/7 embedded training advisor answering K1 rules, Ringwood coaching & trial questions instantly.',
      },
    ],
    quotePreset: {
      scope: 'UI/UX & Web Design',
      budgetIndex: 2,
      label: 'CPT MMA Style — Academy, Coaching & Client Portal',
    },
  },
  {
    id: 'aeterna',
    num: '04',
    name: 'AETERNA Platform',
    shortName: 'AETERNA',
    domain: 'aeterna.website',
    liveUrl: 'https://aeterna.website/',
    secondaryUrl: 'https://aeterna.website/pqc',
    secondaryLabel: 'FIPS 203 PQC Shield ↗',
    industry: 'Deep-Tech & Enterprise',
    category: 'Enterprise Deep-Tech & PQC Platform',
    location: 'Australia & European Union',
    accentHex: '#38bdf8',
    accentGlow: 'rgba(56, 189, 248, 0.28)',
    allowIframeSandbox: false,
    headline: 'Obsidian Deep-Tech Flagship, Rust/Wasm Compute & Post-Quantum Defense',
    challenge:
      'Present institutional biophysical simulations and NIST FIPS 203/204 post-quantum security audits (EU DORA / NIS2) with boardroom credibility and zero-latency worldwide delivery.',
    solution:
      'Engineered a cinematic obsidian flagship preloading compiled Rust/WebAssembly compute (aeterna_bio_wasm.wasm), GPU-smooth scroll storytelling, bilingual architecture, and hardened edge security headers.',
    proofQuote:
      'Demonstrating what our senior engineering studio delivers at the highest tier — custom WebAssembly execution, institutional authority, and sub-second global edge performance.',
    author: 'AETERNA Technologies',
    authorRole: 'Sovereign Engineering · Australia & European Union',
    monogram: 'AE',
    stack: ['Rust / WebAssembly', 'Obsidian Cinema UI', 'NIST FIPS 203/204', 'Cloudflare Edge', '100/100 Speed'],
    badgeMetric: '100/100 Speed · Rust/Wasm + PQC',
    loadSpeed: '< 0.8s Global',
    lighthouseScore: '100 / 100',
    metrics: [
      { value: '100/100', label: 'Edge Architecture' },
      { value: '< 0.8 sec', label: 'Global Load Time' },
      { value: 'FIPS 203', label: 'ML-KEM-1024 Shield' },
      { value: 'Rust/Wasm', label: 'Native Client Compute' },
    ],
    media: {
      desktopHero: '/media/flagships/aeterna-desktop-hero.webp',
      desktopMid: '/media/flagships/aeterna-desktop-mid.webp',
      desktopFull: '/media/flagships/aeterna-desktop-full.webp',
      mobileHero: '/media/flagships/aeterna-mobile-hero.webp',
      mobileFull: '/media/flagships/aeterna-mobile-full.webp',
      thumb: '/media/flagships/aeterna-thumb.webp',
      subview: '/media/flagships/aeterna-pqc.webp',
      subviewLabel: 'Post-Quantum Shield (/pqc)',
      videoMp4: '/videos/flagship-aeterna.mp4',
      videoWebm: '/videos/flagship-aeterna.webm',
    },
    chapters: [
      {
        id: 'hero',
        label: '01 · Obsidian Quantum Hero',
        scrollPct: 0,
        caption: 'Institutional dark-mode authority engineered for enterprise & clinical decision-makers',
      },
      {
        id: 'compute',
        label: '02 · Biophysical Cinema & Pillars',
        scrollPct: 40,
        image: '/media/flagships/aeterna-desktop-mid.webp',
        caption: 'Scroll-choreographed deep-tech visual narrative & 4-pillar service architecture',
      },
      {
        id: 'pqc',
        label: '03 · FIPS 203 PQC Security (/pqc)',
        scrollPct: 0,
        image: '/media/flagships/aeterna-pqc.webp',
        caption: 'NIST FIPS 203/204 post-quantum audit suite for EU DORA & NIS2 compliance (/pqc)',
      },
    ],
    hotspots: [
      {
        x: 30,
        y: 34,
        label: 'Executive Obsidian Visual System',
        detail: 'Zero-clutter typography and high-contrast glass surfaces built for institutional buyer conversion.',
      },
      {
        x: 68,
        y: 22,
        label: 'Preloaded Rust/Wasm Engine',
        detail: 'Native aeterna_bio_wasm.wasm binary preloaded in <head> for instant deterministic browser math.',
      },
      {
        x: 50,
        y: 80,
        label: 'Post-Quantum Edge Hardening',
        detail: 'Strict HSTS, NIST FIPS 203/204 defense headers & zero-plugin attack surface on Cloudflare Edge.',
      },
    ],
    quotePreset: {
      scope: 'Custom Development',
      budgetIndex: 4,
      label: 'AETERNA Style — Custom Enterprise Platform & WebAssembly',
    },
  },
  {
    id: 'autoquote',
    num: '05',
    name: 'AutoQuote AU',
    shortName: 'AutoQuote AU',
    domain: 'autoquote.digitalworldau.com',
    liveUrl: 'https://autoquote.digitalworldau.com/?ref=DIGITALWORLD',
    secondaryUrl: '/autoquote-au/',
    secondaryLabel: 'Full AU Tour & ROI →',
    industry: 'Deep-Tech & Enterprise',
    category: 'AI Collision Vision & AU OEM SaaS',
    location: 'Melbourne, Sydney & Australia-Wide',
    accentHex: '#10b981',
    accentGlow: 'rgba(16, 185, 129, 0.28)',
    allowIframeSandbox: false,
    headline: '88-Second First-Draft AI Vision, PDF Quote Auditor & Live AU Parts Feed',
    challenge:
      'Australian independent motor assessors and private/fleet smash repairers waste 30–60 minutes per quote chasing wreckers, auditing Capricorn/Pentana PDFs manually, and re-keying GST estimates into Xero.',
    solution:
      'Engineered a Web + native Windows Desktop first-draft and pre-audit workbench (estimator stays in control) featuring 3-stage vehicle-isolated damage vision (91.7% blind recall, 0.0% glare FP), live AU wrecker & eBay AU feed across 163 makes + Dealer/PartsCheck-format CSVs, IAG/Suncorp/Allianz write-off pre-audits alongside iBodyshop/ORM/EstImage/AudaNet (NTAR/LTAR-aligned), 1-click Xero AU CSV, and Tamper-Proof Audit Stamps.',
    proofQuote:
      'Flagship vertical SaaS product engineered and operated by Digital World AU — proving our ability to deliver bare-metal AI computer vision, Stripe AUD subscriptions, and native Windows desktop software.',
    author: 'AutoQuote AU Team',
    authorRole: 'Australian Automotive SaaS · Digital World AU',
    monogram: 'AQ',
    stack: ['88-Sec First Draft', 'Live AU Wrecker Feed', 'PDF Quote Auditor', 'iBodyshop / ORM Ready', 'Xero AU CSV & GST'],
    badgeMetric: '91.7% Recall · 88-Sec Draft',
    loadSpeed: '88-Sec Draft',
    lighthouseScore: '99 / 100',
    metrics: [
      { value: '91.7%', label: 'Blind Crash Recall' },
      { value: '0.0% FP', label: 'Glare False Positives' },
      { value: '163 Makes', label: 'Live AU Wrecker Feed' },
      { value: '25% AUD', label: 'Reseller Commission' },
    ],
    media: {
      desktopHero: '/media/flagships/autoquote-desktop-hero.webp',
      desktopMid: '/media/flagships/autoquote-desktop-mid.webp',
      desktopFull: '/media/flagships/autoquote-desktop-full.webp',
      mobileHero: '/media/flagships/autoquote-mobile-hero.webp',
      mobileFull: '/media/flagships/autoquote-mobile-full.webp',
      thumb: '/media/flagships/autoquote-thumb.webp',
      subview: '/media/flagships/autoquote-merkle-preview.webp',
      subviewLabel: 'A4 Audit Stamp (2020 Ford Ranger)',
      videoMp4: '/videos/flagship-autoquote.mp4',
      videoWebm: '/videos/flagship-autoquote.webm',
    },
    chapters: [
      {
        id: 'hero',
        label: '01 · 88-Sec First Draft Cockpit',
        scrollPct: 0,
        caption: 'Primary car foreground isolation, Green/Yellow/Red triage & strip-down prompts (estimator stays in control)',
      },
      {
        id: 'parts',
        label: '02 · Live AU Feed & PDF Auditor',
        scrollPct: 45,
        image: '/media/flagships/autoquote-desktop-mid.webp',
        caption: 'Live AU wrecker & eBay AU feed (163 makes · 2,047 models) + Dealer/PartsCheck CSV & Capricorn/Pentana PDF audit',
      },
      {
        id: 'audit-stamp',
        label: '03 · A4 Tax Estimate & Audit Stamp',
        scrollPct: 0,
        image: '/media/flagships/autoquote-merkle-preview.webp',
        caption: 'Real 2020 Ford Ranger A$8,789.68 Inc-GST estimate with Tamper-Proof Audit Stamp & 1-click Xero AU CSV',
      },
    ],
    hotspots: [
      {
        x: 26,
        y: 24,
        label: 'First-Draft Isolation & Strip-Down Guard',
        detail: 'YOLOv8n-seg erases yard clutter & glare (0.0% leakage) and flags behind-the-bumper strip-down checks for the estimator.',
      },
      {
        x: 72,
        y: 44,
        label: '1-Click Capricorn / Pentana Auditor',
        detail: 'Drops supplier PDFs into live AU wrecker & eBay AU benchmarks to flag overquotes and instant AUD savings.',
      },
      {
        x: 52,
        y: 80,
        label: 'ORM / EstImage Companion + Xero CSV',
        detail: 'NTAR/LTAR-aligned drafts, 65% write-off pre-audits, ATO Tax Invoices & 1-click Xero Australia Invoice CSV.',
      },
    ],
    quotePreset: {
      scope: 'Custom Development',
      budgetIndex: 4,
      label: 'AutoQuote AU — AI SaaS Demo, Workshop Rollout or 25% AU Reseller Code',
    },
  },
];

export interface AgencyComparisonRow {
  dimension: string;
  legacyAgency: string;
  digitalWorldAu: string;
}

export const AGENCY_VS_LEGACY_ROWS: AgencyComparisonRow[] = [
  {
    dimension: 'Launch Timeline',
    legacyAgency: '10–12 weeks (3-month WordPress & Elementor cycles)',
    digitalWorldAu: '14 Days average via Overnight AU ↔ EU Sprint Pipeline',
  },
  {
    dimension: 'Mobile PageSpeed (4G)',
    legacyAgency: '35–58 / 100 — heavy plugins & render-blocking bloat',
    digitalWorldAu: '95–100 / 100 — sub-second Cloudflare Melbourne & Sydney Edge',
  },
  {
    dimension: 'E-Commerce & POS Ordering',
    legacyAgency: 'Redirected external Square Online / 28–35% delivery app fees',
    digitalWorldAu: 'Native Square / Stripe / Apple Pay API + 0% platform commission',
  },
  {
    dimension: '3D, Physics & Custom Engineering',
    legacyAgency: 'Explicitly excluded ("out of scope") — stock templates only',
    digitalWorldAu: 'Bespoke Three.js 3D, Canvas Physics & compiled Rust/WebAssembly',
  },
  {
    dimension: 'Ongoing Costs & Ownership',
    legacyAgency: 'Recurring WP hosting, Elementor Pro licences & agency lock-in',
    digitalWorldAu: 'Zero plugin licences, fixed AUD milestones & 100% source code IP',
  },
];

export interface PortfolioItem {
  id: string;
  title: string;
  category: 'Online Store' | 'Corporate Website' | 'Web App';
  industry: PortfolioIndustry;
  metric: string;
  region: string;
  image: string;
  video?: string;
  stack: string[];
  summary: string;
  liveUrl?: string;
  liveDomain?: string;
  isConcept?: boolean;
  pdfUrl?: string;
  isDocument?: boolean;
}

export interface AnchialoShowcaseSlide {
  id: string;
  title: string;
  badge: string;
  image: string;
  video?: string;
  isDocument?: boolean;
  pdfUrl?: string;
  pdfLabel?: string;
}

export const ANCHIALO_SHOWCASE_SLIDES: AnchialoShowcaseSlide[] = [
  {
    id: 'tour-anchialo-store',
    title: '01 • Full Storefront & Botanical Formulations',
    badge: 'LIVE SITE TOUR',
    image: '/media/showcase/poster-anchialo-store.webp',
    video: '/videos/tour-anchialo-store.mp4',
    pdfUrl: 'https://anchialo.com/assets/brochures/ANCHIALO_Product_Guide_AU.pdf',
    pdfLabel: 'Product Guide PDF',
  },
  {
    id: 'tour-anchialo-carousel',
    title: '02 • Combat Recovery Carousel & Lab Certificates',
    badge: 'LAB & BROCHURE TOUR',
    image: '/media/showcase/poster-anchialo-carousel.webp',
    video: '/videos/tour-anchialo-carousel.mp4',
    pdfUrl: 'https://anchialo.com/assets/official_drive_assets/Quality_Certificate.docx.pdf',
    pdfLabel: 'Quality Certificate PDF',
  },
  {
    id: 'tour-anchialo-salterns',
    title: '03 • Bulgaria’s Crimson Salterns & Balneology Journal',
    badge: 'ORIGIN & EDITORIAL',
    image: '/media/showcase/poster-anchialo-salterns.webp',
    video: '/videos/tour-anchialo-salterns.mp4',
    pdfUrl: 'https://anchialo.com/assets/brochures/ANCHIALO_Partner_Wholesale_Guide_AU.pdf',
    pdfLabel: 'Wholesale Guide PDF',
  },
  {
    id: 'tour-anchialo-hero',
    title: '04 • Red Salt Lakes Hero & AI Concierge',
    badge: 'AI CONCIERGE & HERO',
    image: '/media/showcase/poster-anchialo-hero.webp',
    video: '/videos/tour-anchialo-hero.mp4',
  },
];

export type TemplateIndustry =
  | 'E-Commerce'
  | 'Clinics & Beauty'
  | 'Trades & Construction'
  | 'Corporate & B2B'
  | 'Real Estate & Hospitality'
  | 'Sports & Health';

export interface TemplateBlueprint {
  id: string;
  name: string;
  tagline: string;
  industry: TemplateIndustry;
  styleLabel: string;
  startingPriceAud: string;
  suggestedBudgetIndex: number;
  suggestedScope: string;
  image: string;
  thumb: string;
  features: string[];
  summary: string;
}

export const WEBSITE_TEMPLATES: TemplateBlueprint[] = [
  {
    id: 'botanical-elixir',
    name: 'Botanical Elixir AU',
    tagline: 'Luxury Skincare & Wellness E-Commerce',
    industry: 'E-Commerce',
    styleLabel: 'Obsidian & Emerald D2C Store',
    startingPriceAud: 'From A$6,500',
    suggestedBudgetIndex: 3,
    suggestedScope: 'E-Commerce Store',
    image: '/media/templates/tpl-skincare.webp',
    thumb: '/media/templates/tpl-skincare-thumb.webp',
    features: ['3-Card Quick Add-to-Bag', 'Apple Pay & Stripe Express', 'Mobile Speed 99/100'],
    summary:
      'Designed for high-margin Australian wellness, skincare, and supplement brands seeking studio lighting contrast, instant cart drawers, and high AOV bundles.',
  },
  {
    id: 'kestrel-roasters',
    name: 'Kestrel Coffee Roasters',
    tagline: 'Specialty Retail & Subscription Storefront',
    industry: 'E-Commerce',
    styleLabel: 'Roast Bronze & Matte Espresso',
    startingPriceAud: 'From A$6,500',
    suggestedBudgetIndex: 3,
    suggestedScope: 'E-Commerce Store',
    image: '/media/templates/tpl-roasters.webp',
    thumb: '/media/templates/tpl-roasters-thumb.webp',
    features: ['Subscription Cadence Selector', 'Origin Story Grid', 'One-Tap Mobile Checkout'],
    summary:
      'Crafted for specialty roasters, artisan food makers, and boutique Australian labels turning first-time buyers into recurring subscription members.',
  },
  {
    id: 'harbour-medspa',
    name: 'Harbour Medspa Sydney',
    tagline: 'Cosmetic Dermatology & Clinic Booking',
    industry: 'Clinics & Beauty',
    styleLabel: 'Champagne Gold & Clinical Silk',
    startingPriceAud: 'From A$4,500',
    suggestedBudgetIndex: 2,
    suggestedScope: 'UI/UX & Web Design',
    image: '/media/templates/tpl-medspa.webp',
    thumb: '/media/templates/tpl-medspa-thumb.webp',
    features: ['Transparent Treatment Pricing', '3-Tap Appointment Funnel', 'Local Suburb SEO Ready'],
    summary:
      'Engineered for cosmetic clinics, laser studios, and aesthetic practices across Sydney & Melbourne to convert Instagram and Google Ads traffic into deposits.',
  },
  {
    id: 'apex-builds',
    name: 'Apex Architectural Builds',
    tagline: 'Custom Builders & Commercial Renovations',
    industry: 'Trades & Construction',
    styleLabel: 'Carbon Charcoal & Electric Emerald',
    startingPriceAud: 'From A$2,800',
    suggestedBudgetIndex: 2,
    suggestedScope: 'UI/UX & Web Design',
    image: '/media/templates/tpl-trades.webp',
    thumb: '/media/templates/tpl-trades-thumb.webp',
    features: ['Instant Quote & Site Visit Funnel', 'Before/After Project Gallery', 'Click-to-Call Dispatch'],
    summary:
      'Built for ambitious Australian builders, commercial fit-out specialists, and trade leaders who want high-value residential & commercial enquiries.',
  },
  {
    id: 'vanguard-advisory',
    name: 'Vanguard Legal & Advisory',
    tagline: 'Executive B2B Law & Private Consulting',
    industry: 'Corporate & B2B',
    styleLabel: 'Midnight Navy & Brushed Gold',
    startingPriceAud: 'From A$4,500',
    suggestedBudgetIndex: 2,
    suggestedScope: 'Custom Development',
    image: '/media/templates/tpl-corporate.webp',
    thumb: '/media/templates/tpl-corporate-thumb.webp',
    features: ['Practice Area Architecture', 'Executive Booking Calendar', 'Enterprise Trust Schema'],
    summary:
      'Tailored for law firms, accounting partners, and B2B advisories needing immediate boardroom authority and frictionless executive consultation bookings.',
  },
  {
    id: 'bayside-property',
    name: 'Bayside Prestige Property',
    tagline: 'Luxury Residential & Architectural Sales',
    industry: 'Real Estate & Hospitality',
    styleLabel: 'Architectural Bronze & Obsidian',
    startingPriceAud: 'From A$6,500',
    suggestedBudgetIndex: 3,
    suggestedScope: 'Custom Development',
    image: '/media/templates/tpl-realestate.webp',
    thumb: '/media/templates/tpl-realestate-thumb.webp',
    features: ['Private Inspection Scheduler', '4K Property Showcases', 'Off-Market VIP Registry'],
    summary:
      'Built for boutique property agencies and prestige developers showcasing landmark coastal estates, penthouses, and off-market campaigns.',
  },
  {
    id: 'ochre-dining',
    name: 'Ochre & Flame Dining',
    tagline: 'Fine Dining Restaurant & Cellar Booking',
    industry: 'Real Estate & Hospitality',
    styleLabel: 'Deep Espresso & Warm Amber Gold',
    startingPriceAud: 'From A$1,900',
    suggestedBudgetIndex: 1,
    suggestedScope: 'UI/UX & Web Design',
    image: '/media/templates/tpl-hospitality.webp',
    thumb: '/media/templates/tpl-hospitality-thumb.webp',
    features: ['Instant Table Reservation', 'Interactive Tasting Menu', 'Private Dining Enquiries'],
    summary:
      'Appetite-driven luxury showcase for Melbourne & Sydney venues featuring dramatic culinary photography, wine cellar pairings, and direct bookings.',
  },
  {
    id: 'ironclad-club',
    name: 'Ironclad Athletic Club',
    tagline: 'Private Coaching, Gyms & Sports Academies',
    industry: 'Sports & Health',
    styleLabel: 'Stealth Matte & Electric Emerald',
    startingPriceAud: 'From A$1,900',
    suggestedBudgetIndex: 1,
    suggestedScope: 'SEO & Paid Growth',
    image: '/media/templates/tpl-fitness.webp',
    thumb: '/media/templates/tpl-fitness-thumb.webp',
    features: ['Free Trial Lead Funnel', 'Coach & Program Showcase', 'Video Background Ready'],
    summary:
      'High-energy layout proven on Melbourne combat & conditioning clubs—turning cold local search clicks into paid trial bookings and memberships.',
  },
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'cevapi-project',
    title: 'The Ćevapi Project — Queen Victoria Market, Melbourne',
    category: 'Online Store',
    industry: 'E-Commerce',
    metric: '4.7 ★ (454) · 3D Physics + Rust/Wasm',
    region: 'Melbourne, Australia',
    image: '/media/flagships/cevapi-desktop-hero.webp',
    video: '/videos/flagship-cevapi.mp4',
    stack: ['Astro 5 + Svelte 5', 'Interactive Physics', 'Rust / WebAssembly'],
    summary:
      '1970s Balkan street nostalgia & retail flagship at Queen Victoria Market with falling vintage physics, kinetic typography, live Cloudflare trading hours, and sub-second mobile speed.',
    liveUrl: 'https://cevapi.digitalworldau.com/',
    liveDomain: 'cevapi.digitalworldau.com',
    isConcept: false,
  },
  {
    id: 'origigi-street',
    title: 'ORIGIGI Street Food — Direct Square POS & 3D Packaging Lab',
    category: 'Online Store',
    industry: 'E-Commerce',
    metric: '0% Delivery Tax · 13 CAD 3D Box Models',
    region: 'Melbourne, Australia',
    image: '/media/flagships/origigi-desktop-hero.webp',
    video: '/videos/flagship-origigi.mp4',
    stack: ['Square Edge API', 'Three.js 3D PBR', 'AI Venue Concierge'],
    summary:
      'Bespoke Prahran Market hospitality commerce platform combining instant 6-panel deck navigation, direct Cloudflare Square checkout, HMAC-SHA256 webhooks, and a 3D PBR packaging lab.',
    liveUrl: 'https://origigi.digitalworldau.com/',
    liveDomain: 'origigi.digitalworldau.com',
    isConcept: false,
  },
  {
    id: 'cpt-combat-tour',
    title: 'CPT MMA & Canine Melbourne — Dual-Division Athlete Portal',
    category: 'Corporate Website',
    industry: 'Sports & Health',
    metric: 'Live Melbourne Academy · 0.78s Mobile',
    region: 'Melbourne, Australia',
    image: '/media/flagships/cptmma-desktop-hero.webp',
    video: '/videos/flagship-cptmma.mp4',
    stack: ['Dual-Division App', '10-Wk K9 Tracker', 'Application Funnel'],
    summary:
      'High-impact sports academy website for ONE Championship veteran Sotir Kichukov pairing Combat MMA coaching protocols with an interactive 10-week K9 Canine Training portal.',
    liveUrl: 'https://cptmma.com/',
    liveDomain: 'cptmma.com',
    isConcept: false,
  },
  {
    id: 'aeterna-platform',
    title: 'AETERNA — Deep-Tech Flagship & Post-Quantum Sovereignty',
    category: 'Web App',
    industry: 'Corporate & B2B',
    metric: '100/100 Speed · Rust/Wasm + FIPS 203',
    region: 'Australia & EU',
    image: '/media/flagships/aeterna-desktop-hero.webp',
    video: '/videos/flagship-aeterna.mp4',
    stack: ['Rust / WebAssembly', 'Obsidian Cinema UI', 'NIST FIPS 203 PQC'],
    summary:
      'Institutional deep-tech flagship preloading compiled Rust/WebAssembly compute, obsidian visual storytelling, and NIST FIPS 203/204 post-quantum security architecture.',
    liveUrl: 'https://aeterna.website/',
    liveDomain: 'aeterna.website',
    isConcept: false,
  },
];

export const CASE_STUDIES = [
  {
    tag: 'Live Melbourne Hospitality Flagship',
    client: 'The Ćevapi Project (cevapi.digitalworldau.com)',
    liveUrl: 'https://cevapi.digitalworldau.com/',
    liveDomain: 'cevapi.digitalworldau.com',
    video: '/videos/flagship-cevapi.mp4',
    poster: '/media/flagships/cevapi-desktop-hero.webp',
    headline: '1970s Balkan street nostalgia, interactive vintage physics & sub-second QVM flagship',
    quote:
      'Engineered from scratch with custom neon SVG branding, interactive falling vintage objects, live Queen Victoria Market trading hours on Cloudflare Workers, and 0.001 CLS mobile delivery.',
    author: 'The Ćevapi Project',
    role: 'Queen Victoria Market Flagship — Melbourne, VIC',
    avatar: '',
    monogram: 'TC',
    stats: [
      { label: 'Google Rating', value: '4.7 ★ (454)' },
      { label: 'Mobile FCP', value: '0.9 sec' },
      { label: 'Architecture', value: '3D + Wasm' },
    ],
  },
  {
    tag: 'Live Melbourne Direct Commerce & 3D Lab',
    client: 'ORIGIGI Street Food (origigi.digitalworldau.com)',
    liveUrl: 'https://origigi.digitalworldau.com/',
    liveDomain: 'origigi.digitalworldau.com',
    video: '/videos/flagship-origigi.mp4',
    poster: '/media/flagships/origigi-desktop-hero.webp',
    headline: 'Direct Square POS ordering, AI concierge & 1:1 Three.js 3D packaging studio',
    quote:
      'Built in days rather than a 12-week WordPress build — routing orders directly to Square POS with zero 30% app commissions, HMAC-SHA256 webhook integrity, and 13 interactive 3D packaging models.',
    author: 'ORIGIGI Street Food',
    role: 'Prahran Market Hospitality — Melbourne, VIC',
    avatar: '',
    monogram: 'OR',
    stats: [
      { label: 'App Commission', value: '0% Direct' },
      { label: '3D Studio', value: '13 Models' },
      { label: 'Build Speed', value: '14 Days' },
    ],
  },
  {
    tag: 'Live Melbourne Sports Platform',
    client: 'CPT MMA & Canine Melbourne (cptmma.com)',
    liveUrl: 'https://cptmma.com/',
    liveDomain: 'cptmma.com',
    video: '/videos/flagship-cptmma.mp4',
    poster: '/media/flagships/cptmma-desktop-hero.webp',
    headline: 'High-impact fight protocols, private application intake & 10-week K9 client portal',
    quote:
      'Every frame carries the discipline of a real fight camp. The dark video architecture, clear training protocols, and streamlined application funnel keep our Melbourne small-group and 1-on-1 coaching rosters filled with committed athletes.',
    author: 'Sotir Kichukov',
    role: 'Head Coach & ONE Championship Veteran — CPT MMA Melbourne',
    avatar: '/media/brands/cpt-mark.webp',
    monogram: 'CP',
    stats: [
      { label: 'Head Coach', value: 'ONE Vet' },
      { label: 'Mobile Load', value: '0.78 sec' },
      { label: 'Ecosystem', value: 'MMA + K9' },
    ],
  },
  {
    tag: 'Live Deep-Tech Flagship',
    client: 'AETERNA Platform (aeterna.website)',
    liveUrl: 'https://aeterna.website/',
    liveDomain: 'aeterna.website',
    video: '/videos/flagship-aeterna.mp4',
    poster: '/media/flagships/aeterna-desktop-hero.webp',
    headline: 'Obsidian deep-tech flagship powered by Rust/WebAssembly & NIST FIPS 203 PQC defense',
    quote:
      'Combining cinematic obsidian storytelling, compiled in-browser WebAssembly compute, and sub-second global Cloudflare Edge delivery proves institutional-grade engineering from the very first frame.',
    author: 'AETERNA Technologies',
    role: 'Sovereign Engineering — Australia & EU',
    avatar: '',
    monogram: 'AE',
    stats: [
      { label: 'Edge Speed', value: '100/100' },
      { label: 'Security', value: 'FIPS 203' },
      { label: 'Global Load', value: '< 0.8s' },
    ],
  },
];

export interface GlobalRegion {
  name: string;
  code: string;
  clients: string;
  hub: string;
  regionGroup: 'Asia-Pacific' | 'Europe' | 'North America';
  lat: number;
  lng: number;
  projectLabel: string;
  projectDomain: string;
  projectUrl: string;
}

export const GLOBAL_REGIONS: GlobalRegion[] = [
  {
    name: 'Australia',
    code: 'AU',
    clients: 'Melbourne & Sydney Client Desk',
    hub: 'Melbourne & Sydney Partners',
    regionGroup: 'Asia-Pacific',
    lat: -33.8688,
    lng: 151.2093,
    projectLabel: 'ANCHIALO AU, CPT MMA & The Ćevapi Project Melbourne',
    projectDomain: 'anchialo.com',
    projectUrl: 'https://anchialo.com',
  },
  {
    name: 'Bulgaria',
    code: 'BG',
    clients: 'Engineering & Big Data Hub',
    hub: 'Sofia & Burgas',
    regionGroup: 'Europe',
    lat: 42.6977,
    lng: 23.3219,
    projectLabel: 'AETERNA & NAsvetlo Civic Audit',
    projectDomain: 'nasvetlo.website',
    projectUrl: 'https://nasvetlo.website',
  },
  {
    name: 'Germany',
    code: 'DE',
    clients: 'DACH Delivery',
    hub: 'Berlin & Munich',
    regionGroup: 'Europe',
    lat: 48.1351,
    lng: 11.582,
    projectLabel: 'DACH Enterprise & E-Commerce Pod',
    projectDomain: 'Start DACH Project',
    projectUrl: '#contact',
  },
  {
    name: 'France',
    code: 'FR',
    clients: 'EU Commerce',
    hub: 'Paris & Lyon',
    regionGroup: 'Europe',
    lat: 48.8566,
    lng: 2.3522,
    projectLabel: 'Paris Editorial & Commerce Flagships',
    projectDomain: 'Start EU Project',
    projectUrl: '#contact',
  },
  {
    name: 'Switzerland',
    code: 'CH',
    clients: 'Enterprise Web',
    hub: 'Zurich & Geneva',
    regionGroup: 'Europe',
    lat: 47.3769,
    lng: 8.5417,
    projectLabel: 'Zurich Fintech & Private Wealth UX',
    projectDomain: 'Start CH Project',
    projectUrl: '#contact',
  },
  {
    name: 'USA',
    code: 'US',
    clients: 'North America',
    hub: 'New York & Austin',
    regionGroup: 'North America',
    lat: 40.7128,
    lng: -74.006,
    projectLabel: 'US Performance Funnel & SaaS Builds',
    projectDomain: 'Start US Project',
    projectUrl: '#contact',
  },
  {
    name: 'Canada',
    code: 'CA',
    clients: 'North America',
    hub: 'Toronto & Vancouver',
    regionGroup: 'North America',
    lat: 43.6532,
    lng: -79.3832,
    projectLabel: 'Canadian E-Commerce & Web Portals',
    projectDomain: 'Start CA Project',
    projectUrl: '#contact',
  },
];

export interface ClientTestimonial {
  name: string;
  role: string;
  company: string;
  country: string;
  avatar?: string;
  video?: string;
  monogram: string;
  accent: string;
  liveUrl: string;
  liveDomain: string;
  quote: string;
}

export const TESTIMONIALS: ClientTestimonial[] = [
  {
    name: 'Sotir Kichukov',
    role: 'Head Coach & ONE Championship Veteran',
    company: 'CPT MMA & Canine Melbourne',
    country: 'Melbourne, AU',
    avatar: '/media/brands/cpt-mark.webp',
    video: '/videos/flagship-cptmma.mp4',
    monogram: 'CP',
    accent: '#00f5a0',
    liveUrl: 'https://cptmma.com/',
    liveDomain: 'cptmma.com',
    quote:
      'Digital World AU built cptmma.com with the exact discipline we demand on the mats — sub-second mobile speed, razor-sharp fight protocol breakdowns, and a seamless switch into our 10-week K9 Canine portal.',
  },
  {
    name: 'The Ćevapi Project · ORIGIGI',
    role: 'Queen Victoria Market & Prahran Market Flagships',
    company: 'Melbourne Hospitality Ecosystem',
    country: 'Melbourne, AU',
    avatar: '/media/flagships/cevapi-thumb.webp',
    video: '/videos/flagship-cevapi.mp4',
    monogram: 'TC',
    accent: '#f59e0b',
    liveUrl: 'https://cevapi.digitalworldau.com/',
    liveDomain: 'cevapi.digitalworldau.com',
    quote:
      'Two bespoke Melbourne hospitality flagships built without WordPress bloat — combining interactive falling vintage physics, direct Square POS checkout with 0% delivery app commissions, and a Three.js 3D packaging studio.',
  },
  {
    name: 'AETERNA Technologies',
    role: 'Deep-Tech Biophysical & Post-Quantum Platform',
    company: 'aeterna.website (AU & EU)',
    country: 'AU & EU',
    avatar: '/media/flagships/aeterna-thumb.webp',
    video: '/videos/flagship-aeterna.mp4',
    monogram: 'AE',
    accent: '#38bdf8',
    liveUrl: 'https://aeterna.website/',
    liveDomain: 'aeterna.website',
    quote:
      'Compiled Rust/WebAssembly compute, NIST FIPS 203 post-quantum defense headers, and cinematic obsidian UX running at 100/100 edge speed worldwide — proof our team builds far beyond standard templates.',
  },
];

export const SERVICES_BENTO = [
  {
    step: '01',
    title: 'Website Audit',
    preset: 'Free 48-Hour Website Audit',
    subtitle: 'Clear action plan before you invest',
    items: ['UX & Conversion Friction Review', 'Mobile Speed & Checkout Diagnostics', 'Google SEO & Ranking Opportunity Audit'],
    highlight: 'Delivered in 48 Hours',
  },
  {
    step: '02',
    title: 'Design',
    preset: 'UI/UX & Web Design',
    subtitle: 'High-contrast visual authority',
    items: ['UI/UX Product & Journey Architecture', 'Bespoke Dark & Editorial Web Design', 'Brand Identity & Reusable Design Systems'],
    highlight: 'Interactive Prototypes',
  },
  {
    step: '03',
    title: 'Development',
    preset: 'Custom Development',
    subtitle: 'Fast, reliable & built to scale',
    items: ['Custom Business & Corporate Websites', 'High-Converting Online Stores', 'Managed Security, Backups & Support'],
    highlight: '99.98% Uptime & Speed',
  },
  {
    step: '04',
    title: 'Marketing',
    preset: 'SEO & Paid Growth',
    subtitle: 'Compounding traffic & Google Ads ROI',
    items: ['National & Local Google SEO', 'High-ROI Google Ads Landing Pages', 'Social Content & Automated Email Flows'],
    highlight: 'Verified Attribution',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'What does your end-to-end work process look like?',
    a: 'Every engagement runs in four transparent sprints: (1) Discovery & Conversion Audit, (2) Interactive Wireframes & Visual Design, (3) Full Website Build, Mobile Polish & Device QA, and (4) Zero-Downtime Launch, Google Speed verification, and conversion tracking.',
  },
  {
    q: 'What do you need from us as a client to get started?',
    a: 'Just a 30-minute alignment call, any existing brand guidelines or product photography, and read-only analytics access if we are upgrading an existing site. Our strategists handle page structure, copy refinement, and launch execution.',
  },
  {
    q: 'How do communication and progress reporting work?',
    a: 'You get a dedicated Slack channel directly with your lead UI/UX designer and senior builder, weekly recorded video walkthroughs, a live staging preview updated continuously, and clear milestone sign-offs.',
  },
  {
    q: 'Who owns the source code, designs, and intellectual property?',
    a: 'You own 100% of everything. Upon final milestone completion, all Figma design files, website code, custom features, and domain configurations belong exclusively to your company with zero lock-in.',
  },
  {
    q: 'Are all websites built mobile-first and Google Ads ready?',
    a: 'Unconditionally. Over 68% of modern paid and organic traffic arrives on mobile phones. Every layout is built for sub-second mobile load times, clean conversion tracking, Privacy Policy/Cookie compliance, and 95–100 Google PageSpeed scores.',
  },
  {
    q: 'Where is your team based, and how are Australian payments protected?',
    a: 'Digital World AU is a transparent international studio pairing an Australian client partner desk in Melbourne (+61 423 269 586) with our senior European Union engineering headquarters in Bulgaria. You get Melbourne/Sydney daytime strategy calls plus our Overnight Build Advantage—our EU team engineers updates while Australia sleeps, billed strictly on approved milestones with 100% source code ownership.',
  },
  {
    q: 'How is custom project pricing structured?',
    a: 'We work on clear, fixed-scope AUD milestones with zero hidden retainers: A$750 for a standalone Speed & Conversion Optimisation Sprint on your existing site, A$1,900–A$2,800 for bespoke Landing Pages & Starter Sites, A$4,500–A$8,500 for multi-page Business & Corporate Websites, and A$6,500–A$35,000+ for custom Online Stores and scalable Web Platforms.',
  },
];

export const BLOG_POSTS = [
  {
    slug: 'ai-smash-repair-quoting-australia',
    tag: 'Automotive AI · AU',
    readTime: '6 min read',
    publishedAt: '2026-12-16',
    title: 'How Australian Smash Repairers & Assessors Build 88-Second First Drafts & Pre-Audits With AI',
    excerpt:
      'Replacing manual spreadsheets and slow wrecker phone-tag with estimator-controlled AI damage drafts, 1-click Capricorn/Pentana PDF auditing, and companion workflows alongside iBodyshop, IAG ORM, EstImage & AudaNet.',
    image: '/media/blog-autoquote.webp',
    takeaways: [
      'Generate an 88-second visible-panel first draft with strip-down prompts while keeping your estimator in control.',
      'Audit third-party Capricorn & Pentana DMS repair PDFs against live AU wrecker & eBay AU benchmarks (plus Dealer/PartsCheck-format CSVs).',
      'Pre-audit IAG/NRMA 65% write-offs before strip-down with NTAR/LTAR-aligned drafts alongside iBodyshop, IAG ORM, EstImage & AudaNet.',
      'Eliminate double data entry with 1-click ATO Tax Invoices, Tamper-Proof Audit Stamps, and Xero Australia Invoice CSV exports (see /autoquote-au/).',
    ],
    sections: [
      {
        heading: '1. The Hidden Cost of Manual Collision Quoting in Australia',
        body: 'Independent motor assessors and private/fleet panel shops across Melbourne, Sydney, and Brisbane routinely spend 30 to 60 minutes per claim cross-checking part numbers, calling wreckers, verifying labour hours, and re-typing figures into accounting software. Multiply that across 25 to 50 jobs per week and workshops lose an entire full-time estimator every single month to repetitive admin.',
      },
      {
        heading: '2. Why Estimators Distrust "100% Automatic Quote" Promises',
        body: 'Veteran panel beaters know no exterior photo can X-ray bent rails behind a bumper — and naive single-model AI apps fail in harsh Australian sunlight by flagging sky glare or parked yard cars. AutoQuote AU avoids both traps: it erases background cars first (0.0% leakage), strips clearcoat glare (0.0% confirmed false positives), routes panels through Green / Yellow / Red triage with strip-down prompts, and keeps your estimator firmly in control of final sign-off.',
      },
      {
        heading: '3. 1-Click PDF Quote Auditing for Independent Motor Assessors',
        body: 'For independent assessors reviewing repairer or dealer quotes, speed and defensibility matter most. AutoQuote AU parses Capricorn and Pentana DMS PDF quotes directly, benchmarks every part against a 163-make Australian catalog (2,047 models) plus live AU wrecker & eBay AU listings — and imports custom Dealer or PartsCheck-compatible CSV pricebooks — to highlight inflated lines with exact AUD savings.',
      },
      {
        heading: '4. Write-Off Pre-Audits Alongside iBodyshop, IAG ORM, EstImage & AudaNet',
        body: 'Instead of forcing insurer-aligned workshops to rip out existing portals, AutoQuote AU prepares NTAR/LTAR-aligned pre-audit drafts that work seamlessly alongside iBodyshop, IAG ORM, EstImage and AudaNet. Every draft checks IAG/NRMA 65% total-loss, Suncorp and Allianz thresholds before strip-down and prints a Tamper-Proof Audit Stamp on the A4 report for insurers and private clients.',
      },
      {
        heading: '5. Try AutoQuote AU Live on Your Next Vehicle (Zero Card Required)',
        body: 'Australian assessors and private/fleet workshops can explore the interactive AUD ROI calculator, download our unedited 2020 Ford Ranger (A$8,789.68 Inc-GST) and BMW 3 Series proof packs, or start a free 2-Hour Preview Trial whose timer starts only at your first login at digitalworldau.com/autoquote-au/.',
      },
    ],
  },
  {
    slug: 'beauty-salon-website-guide',
    tag: 'Booking & UX',
    readTime: '6 min read',
    publishedAt: '2026-12-01',
    title: 'How to Build a High-Converting Website for Beauty Salons & Medspas',
    excerpt:
      'Frictionless 3-tap booking flows, treatment menu psychology, and local Australian Google Business SEO that turns social discovery into recurring appointments.',
    image: '/media/blog-salon.webp',
    takeaways: [
      'Surface sticky one-tap treatment booking above the fold on mobile devices.',
      'Combine transparent AUD duration/pricing tiers with verified client visual proof.',
      'Configure Google LocalBusiness & Service schema for Melbourne and Sydney map-pack dominance.',
      'Compress clinic galleries to WebP so Instagram link-in-bio clicks paint under 0.8 seconds.',
    ],
    sections: [
      {
        heading: '1. Why Beauty & Medspa Traffic Leaks on Generic Websites',
        body: 'Over 82% of cosmetic clinic and salon searches in Melbourne and Sydney happen on smartphones—frequently right after an Instagram reel, TikTok clip, or Google Maps discovery. When a prospective client taps your link and hits a 4.5-second WordPress theme with oversized hero videos and buried booking buttons, they abandon within 6 seconds and book the competing clinic two spots lower on Google Maps.',
      },
      {
        heading: '2. The 3-Tap Booking Architecture (Mobile First)',
        body: 'High-performing Australian medspas anchor a persistent "Book Consultation" button right inside the sticky mobile footer and the first screen above the fold. Every service category—injectables, laser resurfacing, skin needling, or facials—should open scannable treatment cards showing exact duration, transparent starting AUD pricing, expected downtime, and a direct deep-link into Fresha, Timely, Cliniko, or a zero-drop instant enquiry form.',
      },
      {
        heading: '3. Pricing Psychology & Deposit Conversion',
        body: 'Clinics often hide treatment pricing hoping visitors will call. In practice, Australian buyers equate hidden prices with surprise upsells and bounce immediately. Showing clear "From A$180" anchors paired with package savings and a low-friction A$50 redeemable consultation deposit eliminates tyre-kickers while raising completed bookings by 30–50%.',
      },
      {
        heading: '4. Local Suburb SEO & Google Business Profile Alignment',
        body: 'Instead of cramming every treatment onto one generic page, dedicate fast static URLs to your core high-margin treatments and surrounding suburbs (for example, South Yarra, Brighton, Double Bay, or Paddington). Back every page with LocalBusiness + FAQPage JSON-LD schema, authentic clinician credentials, and compressed WebP before/after proof to lower Google Ads Cost-Per-Click.',
      },
      {
        heading: '5. Measuring Every Booked Appointment With Consent Mode v2',
        body: 'If your Fresha or Cliniko widget sits on an external subdomain without cross-domain tracking, Google Ads cannot see which keywords actually generated paying patients. Pairing clean GTM event triggers with Enhanced Conversions ensures ad budget flows strictly into high-margin treatments rather than vanity clicks.',
      },
    ],
  },
  {
    slug: 'scalable-news-portal-architecture',
    tag: 'Media Publishing',
    readTime: '7 min read',
    publishedAt: '2026-12-01',
    title: 'Scaling High-Traffic News Portals for Instant Global Delivery',
    excerpt:
      'How modern edge-cached layouts and clean editorial pipelines absorb viral breaking-news spikes with instant page delivery worldwide.',
    image: '/media/blog-news.webp',
    takeaways: [
      'Serve pre-built edge HTML globally while keeping live tickers and comments isolated.',
      'Automate Google News XML sitemaps, NewsArticle schema, and strict mobile LCP budgets.',
      'Design high-readability editorial typography that lifts reader session depth and ad viewability.',
      'Protect editorial origins behind Cloudflare Edge caching to eliminate viral outage downtime.',
    ],
    sections: [
      {
        heading: '1. Stopping Breaking-News Traffic Spikes From Crashing Your Server',
        body: 'Viral alerts send thousands of concurrent readers to the exact same article URL within seconds. Traditional uncached PHP/WordPress setups execute dozens of heavy database queries per page view—exhausting CPU and returning 502 Bad Gateway errors precisely when editorial attention and ad RPM peak.',
      },
      {
        heading: '2. Edge-First Publishing + Isolated Interactive Islands',
        body: 'By compiling article shells to static HTML served directly from Cloudflare Edge PoPs in Sydney, Melbourne, and Europe—while hydrating only tiny interactive widgets like breaking tickers, live polls, or subscriber paywalls—readers experience sub-second article loads regardless of concurrent load.',
      },
      {
        heading: '3. Protecting Core Web Vitals Under Display Ad Load',
        body: 'News sites routinely fail Cumulative Layout Shift (CLS) because ad slots expand after text loads. Reserving fixed min-height ad containers, preloading the primary headline font subset, and lazy-loading below-the-fold imagery preserves 95+ Lighthouse scores and protects Google Discover distribution.',
      },
      {
        heading: '4. Discoverability in Google News, Discover & AI Search',
        body: 'Clean NewsArticle JSON-LD schema, high-resolution 1200px+ WebP featured images, automated XML/RSS syndication feeds, and a well-structured llms.txt file ensure stories are indexed within minutes across Google News, Discover, and AI answer engines.',
      },
      {
        heading: '5. Turning One-Off Readers Into Direct Subscribers',
        body: 'Relying solely on social referral algorithms exposes publishers to sudden reach drops. Embed lightweight, two-field daily briefing signup bars right after paragraph three to convert anonymous mobile traffic into an owned direct newsletter audience.',
      },
    ],
  },
  {
    slug: 'launching-classifieds-marketplace',
    tag: 'Marketplaces',
    readTime: '7 min read',
    publishedAt: '2026-12-01',
    title: 'Launching a Profitable Classifieds Platform: Search, Trust & Monetisation',
    excerpt:
      'Designing sub-second category search, safe media uploads, and promoted seller tiers that compound marketplace liquidity.',
    image: '/media/blog-classifieds.webp',
    takeaways: [
      'Keep multi-filter category + suburb radius search under 80ms with clean indexable URLs.',
      'Validate uploaded listing photos with magic-byte checks before touching cloud storage.',
      'Balance free organic listings with featured boosts and verified dealer subscriptions.',
      'Eliminate double-sided cold start by focusing on one tightly defined niche and metro first.',
    ],
    sections: [
      {
        heading: '1. Liquidity Starts With Frictionless Search & Posting',
        body: 'Every full-page filter reload drives buyers back to Facebook Marketplace or Gumtree. Modern niche classifieds keep suburb, radius, category, and AUD price filtering responsive in milliseconds while generating clean canonical category URLs that capture long-tail Google search demand automatically.',
      },
      {
        heading: '2. Zero-Trust Media Uploads & Scammer Prevention',
        body: 'Inspecting uploaded listing attachments client-side and at the edge (verifying real JPEG/PNG/PDF magic bytes and strict size ceilings) prevents spoofed payloads and storage abuse. Pairing phone/email verification with visible seller trust badges materially increases buyer enquiry rates.',
      },
      {
        heading: '3. Solving the Marketplace Cold-Start Problem',
        body: 'Trying to launch "Australia-wide everything" burns marketing capital with empty search results. Winning marketplaces dominate one vertical in one city first (for example, Melbourne commercial equipment or marine vessels), ensuring every category page shows fresh inventory on day one.',
      },
      {
        heading: '4. Sustainable Revenue Beyond Low-Margin Display Ads',
        body: 'Combine free standard listings (to maximise supply volume and SEO freshness) with high-margin featured homepage slots, 7-day bump-to-top micro-upgrades via Stripe Express, and recurring monthly dealer plans with bulk feed imports.',
      },
      {
        heading: '5. Automated Lead Alerts & Retention Loops',
        body: 'Saved-search email and SMS alerts bring high-intent buyers back to your platform within minutes of a new matching listing going live—creating the repeat engagement flywheel that defends your marketplace against larger incumbents.',
      },
    ],
  },
  {
    slug: 'corporate-website-authority-blueprint',
    tag: 'B2B Strategy',
    readTime: '6 min read',
    publishedAt: '2026-12-01',
    title: 'The Modern Corporate Website Blueprint for Enterprise Trust & Pipeline',
    excerpt:
      'Why generic corporate sites leak deals—and how verifiable live case studies, transparent pricing, and instant diagnostics multiply inbound enquiries.',
    image: '/media/blog-corporate.webp',
    takeaways: [
      'Replace vague agency slogans with specific commercial promises and verifiable client URLs.',
      'Pair primary quote forms with a 2-field Free Expert Audit lead magnet above the fold.',
      'Publish transparent AUD pricing tiers and risk-reversal guarantees upfront.',
      'Enforce sub-second mobile load times and deterministic Google Ads lead attribution.',
    ],
    sections: [
      {
        heading: '1. B2B Buyers Verify Credibility Before They Enquire',
        body: 'Australian decision-makers investing A$4,500 to A$35,000+ audit your load speed, visual polish, live client links, and leadership transparency before ever opening your contact page. Generic stock photography and vague headlines like "Innovative Solutions for Tomorrow" silently disqualify you before a conversation starts.',
      },
      {
        heading: '2. Offer a Low-Friction Diagnostic Entry Point',
        body: 'Only a fraction of visitors on their first visit are ready to fill out a 10-field RFP form. Putting a 2-field Free 48-Hour Expert Audit (Website URL + Email) directly in the Hero captures 2.5x–4x more high-intent business owners and opens the door to consultative deals.',
      },
      {
        heading: '3. Turning Case Studies Into Interactive Proof',
        body: 'Borderless screen recordings of live production websites, clickable real client domains, concrete speed metrics (< 0.8s mobile), and clear AUD investment packages remove buyer anxiety far better than static PDF brochures.',
      },
      {
        heading: '4. Transparent Pricing & Risk-Reversal Guarantees',
        body: 'Publishing clear starting ranges (such as A$750 Speed Sprints, A$2,800–A$4,500 Growth Websites, and A$6,500+ Online Stores) filters out mismatched budgets while signalling maturity. Backing your offer with fixed milestones and 100% source code ownership eliminates the fear of agency lock-in.',
      },
      {
        heading: '5. High-Intent Google Ads & City-Page Alignment',
        body: 'Routing paid search campaigns to dedicated city and service URLs—such as Melbourne, Sydney, or E-Commerce Australia—backed by clean Consent Mode v2 tracking and server-verified lead delivery raises Quality Score and cuts acquisition cost per booked discovery call.',
      },
    ],
  },
];
