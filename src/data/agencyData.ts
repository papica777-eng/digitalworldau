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
    id: 'anchialo-store-tour',
    title: 'ANCHIALO Australia — Magnesium Wellness Store',
    category: 'Online Store',
    industry: 'E-Commerce',
    metric: 'Live AU Store • Fast Mobile Checkout',
    region: 'Melbourne, Australia',
    image: '/media/showcase/site-anchialo.webp',
    video: '/videos/tour-anchialo-store.mp4',
    stack: ['Australian Online Store', 'Mobile Checkout', 'Google SEO'],
    summary:
      'High-converting Australian online store showcasing five botanical magnesium formulations, instant dose selection, and Melbourne dispatch checkout.',
    liveUrl: 'https://anchialo.com',
    liveDomain: 'anchialo.com',
    isConcept: false,
  },
  {
    id: 'cpt-combat-tour',
    title: 'CPT MMA Melbourne — Fight Camp & Athlete Portal',
    category: 'Corporate Website',
    industry: 'Sports & Health',
    metric: 'Live Melbourne Academy • 0.78s Mobile',
    region: 'Melbourne, Australia',
    image: '/media/showcase/site-cptmma.webp',
    video: '/videos/tour-cpt-combat.mp4',
    stack: ['Athlete Intake', 'Course Portal', 'Conversion Funnel'],
    summary:
      'High-impact sports academy website for ONE Championship veteran Sotir Kichukov featuring clear coaching programs and a streamlined Melbourne intake funnel.',
    liveUrl: 'https://cptmma.com',
    liveDomain: 'cptmma.com',
    isConcept: false,
  },
  {
    id: 'cpt-canine-tour',
    title: 'CPT Canine Melbourne — 10-Week K9 Program Portal',
    category: 'Web App',
    industry: 'Sports & Health',
    metric: 'Interactive 10-Week K9 Tracker',
    region: 'Melbourne, Australia',
    image: '/media/showcase/poster-cpt-canine.webp',
    video: '/videos/tour-cpt-canine.mp4',
    stack: ['Program Switcher', 'Progress Tracker', 'Lead Intake'],
    summary:
      'Dedicated canine behavioral training portal with a step-by-step 10-week client progress checklist, downloadable training guides, and booking intake.',
    liveUrl: 'https://cptmma.com',
    liveDomain: 'cptmma.com',
    isConcept: false,
  },
  {
    id: 'aeterna-platform',
    title: 'AETERNA — Interactive 3D Digital Flagship',
    category: 'Web App',
    industry: 'Corporate & B2B',
    metric: 'Instant Load • Interactive Motion',
    region: 'International',
    image: '/media/showcase/site-aeterna.webp',
    video: '/videos/case-aeterna.mp4',
    stack: ['Flagship Experience', 'Smooth 60 FPS Motion', 'Global Speed'],
    summary:
      'High-impact interactive flagship platform built for instant loading, modern dark visual authority, and seamless desktop/mobile navigation.',
    liveUrl: 'https://aeterna.website',
    liveDomain: 'aeterna.website',
    isConcept: false,
  },
  {
    id: 'cevapi-project',
    title: 'The Ćevapi Project · ORIGIGI — Queen Victoria Market',
    category: 'Online Store',
    industry: 'E-Commerce',
    metric: '4.7 ★ (454) • 3D + Rust/Wasm Hub',
    region: 'Melbourne, Australia',
    image: '/media/showcase/site-cevapi.webp',
    video: '/videos/tour-cevapi.mp4',
    stack: ['Astro 5 + Svelte 5', 'Three.js 3D Stage', 'Rust / WebAssembly'],
    summary:
      'Editorial nostalgia & retail/wholesale hub for Goran Kapetanovic at Queen Victoria Market, featuring custom SVG branding, continuous falling 3D ORIGIGI Tetra Pak pyramids, and atomic AUD checkout math.',
    liveUrl: 'https://cevapi.digitalworldau.com',
    liveDomain: 'cevapi.digitalworldau.com',
    isConcept: false,
  },
];

export const CASE_STUDIES = [
  {
    tag: 'Live Australian Online Store',
    client: 'ANCHIALO Australia (anchialo.com)',
    liveUrl: 'https://anchialo.com',
    liveDomain: 'anchialo.com',
    video: '/videos/case-anchialo.mp4',
    poster: '/media/showcase/poster-anchialo-hero.webp',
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
  },
  {
    tag: 'Live Melbourne Sports Platform',
    client: 'CPT MMA Melbourne (cptmma.com)',
    liveUrl: 'https://cptmma.com',
    liveDomain: 'cptmma.com',
    video: '/videos/case-cptmma.mp4',
    poster: '/media/showcase/poster-cpt-combat.webp',
    headline: 'High-impact fight protocols & private application platform for ONE Championship veteran Sotir Kichukov',
    quote:
      'Every frame carries the discipline of a real fight camp. The dark video architecture, clear training protocols, and streamlined application funnel keep our Melbourne small-group and 1-on-1 coaching rosters filled with committed athletes.',
    author: 'Sotir Kichukov',
    role: 'Head Coach & ONE Championship Veteran — CPT MMA Melbourne',
    avatar: '/media/brands/cpt-mark.webp',
    monogram: 'CP',
    stats: [
      { label: 'Head Coach', value: 'ONE Vet' },
      { label: 'Mobile Load', value: '0.78 sec' },
      { label: 'Intake Model', value: 'Application' },
    ],
  },
  {
    tag: 'Live Dual-Division K9 Portal',
    client: 'CPT Canine Personal Training (cptmma.com)',
    liveUrl: 'https://cptmma.com',
    liveDomain: 'cptmma.com',
    video: '/videos/tour-cpt-canine.mp4',
    poster: '/media/showcase/poster-cpt-canine.webp',
    headline: 'Dual-Division Platform with an Interactive 10-Week K9 Progress Tracker & Client Portal',
    quote:
      'Built seamlessly inside the CPT Melbourne ecosystem—owners switch straight into CPT Canine Personal Training to follow a 10-week behavioral progression checklist, manual PDFs, and private application intake.',
    author: 'CPT Canine Division',
    role: 'Behavioral & Obedience Division — Melbourne, VIC',
    avatar: '/media/brands/canine-seal.webp',
    monogram: 'K9',
    stats: [
      { label: 'Tracker App', value: '10-Week K9' },
      { label: 'Architecture', value: 'Dual Division' },
      { label: 'Conversion', value: 'Application' },
    ],
  },
  {
    tag: 'Live Interactive Flagship',
    client: 'AETERNA Digital Platform (aeterna.website)',
    liveUrl: 'https://aeterna.website',
    liveDomain: 'aeterna.website',
    video: '/videos/case-aeterna.mp4',
    poster: '/media/mockup-aeterna.webp',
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
  {
    tag: 'Live Melbourne Brand & Retail Hub',
    client: 'The Ćevapi Project · ORIGIGI (cevapi.digitalworldau.com)',
    liveUrl: 'https://cevapi.digitalworldau.com',
    liveDomain: 'cevapi.digitalworldau.com',
    video: '/videos/tour-cevapi.mp4',
    poster: '/media/showcase/site-cevapi.webp',
    headline: 'Vintage 1970s–80s Balkan street nostalgia, falling 3D ORIGIGI Tetra Pak & Rust/Wasm wholesale hub for Queen Victoria Market',
    quote:
      'Engineered around bold burgundy & marigold plastic shine, custom vector SVG wordmarks, continuous 3D falling ORIGIGI Tetra Pak cartons, and a silent Rust/WebAssembly AUD pantry & wholesale ordering engine.',
    author: 'Goran Kapetanovic',
    role: 'Founder — The Ćevapi Project · Queen Victoria Market, Melbourne',
    avatar: '',
    monogram: 'TC',
    stats: [
      { label: 'Google Rating', value: '4.7 ★ (454)' },
      { label: 'Architecture', value: '3D + Wasm' },
      { label: 'Location', value: 'QVM MEL' },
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
    company: 'CPT MMA Melbourne',
    country: 'Australia',
    avatar: '/media/sotir-kichukov.webp',
    video: '/videos/case-cptmma.mp4',
    monogram: 'CP',
    accent: '#00f5a0',
    liveUrl: 'https://cptmma.com',
    liveDomain: 'cptmma.com',
    quote:
      'Digital World AU built cptmma.com with the exact discipline we demand on the mats—instant video playback, razor-sharp fight protocol breakdowns, and an application funnel built for serious Melbourne athletes.',
  },
  {
    name: 'ANCHIALO Australia',
    role: 'Official Australian D2C & Wholesale Store',
    company: 'anchialo.com (Melbourne, VIC)',
    country: 'Australia',
    avatar: '/media/anchialo-gel.webp',
    video: '/videos/case-anchialo.mp4',
    monogram: 'AN',
    accent: '#38bdf8',
    liveUrl: 'https://anchialo.com',
    liveDomain: 'anchialo.com',
    quote:
      'From Lake Pomorie wellness storytelling to effortless mobile checkout for our 253 g/L Magnesium Gel and Oil collection, anchialo.com delivers a seamless Australian shopping experience.',
  },
  {
    name: 'CPT Canine Division',
    role: 'Behavioral & Obedience Training',
    company: 'CPT Canine Personal Training Melbourne',
    country: 'Australia',
    avatar: '/media/brands/canine-seal.webp',
    video: '/videos/tour-cpt-canine.mp4',
    monogram: 'K9',
    accent: '#10b981',
    liveUrl: 'https://cptmma.com',
    liveDomain: 'cptmma.com',
    quote:
      'Our dual-division switcher and 10-week canine training portal give Melbourne dog owners a structured weekly roadmap, PDF guides, and private intake right inside cptmma.com.',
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
