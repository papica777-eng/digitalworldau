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
    id: 'bambuddha-desserts-patisserie',
    title: 'BAMBUDDHA Desserts — Hospitality & QR Ordering',
    category: 'Online Store',
    industry: 'E-Commerce',
    metric: 'Artisan Menu • Live Table QR',
    region: 'Melbourne, VIC, Australia',
    image: '/media/showcase/site-bambuddha.webp',
    stack: ['Hospitality Platform', 'Visual Dessert Menu', 'Direct Pre-Orders'],
    summary:
      'Artisan dessert and patisserie showcase featuring high-definition gourmet plating, live QR table ordering, and catering reservation funnels.',
    liveUrl: 'https://bambuddha.com.au',
    liveDomain: 'bambuddha.com.au',
    isConcept: false,
  },
  {
    id: 'original-glazing-melbourne',
    title: 'Original Glazing 24/7 — Emergency Glass Melbourne',
    category: 'Corporate Website',
    industry: 'Trades & Services',
    metric: '24/7 Callout Funnel • Sub-1s Load',
    region: 'Melbourne, VIC, Australia',
    image: '/media/showcase/site-glazing.webp',
    stack: ['Emergency 24/7 Funnel', 'Google Ads Ready', 'Click-to-Call'],
    summary:
      'High-converting 24/7 emergency glazing and architectural double-glazing platform engineered for Melbourne homes and commercial properties with instant callout routing.',
    liveUrl: 'https://originalglazing.com.au',
    liveDomain: 'originalglazing.com.au',
    isConcept: false,
  },
  {
    id: 'denitsa-salon-studio',
    title: 'Denitsa Hair & Medspa — Appointment Engine',
    category: 'Corporate Website',
    industry: 'Trades & Services',
    metric: '3-Tap Booking • Local Map SEO',
    region: 'Melbourne & Europe',
    image: '/media/showcase/site-denitsa.webp',
    stack: ['Booking Funnel', 'Treatment Pricing', 'Mobile First'],
    summary:
      'High-converting salon and medical aesthetics booking platform with scannable treatment menus, transparent pricing, and zero-drop appointment requests.',
    liveUrl: 'https://digitalworldau.com/blog/beauty-salon-website-guide/',
    liveDomain: 'denitsa-hair.com',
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
    id: 'corporate-authority-blueprint',
    title: 'Corporate Authority Portal — High-Trust B2B Leads',
    category: 'Corporate Website',
    industry: 'Corporate & B2B',
    metric: 'Enterprise Trust • Fast Proposal Flow',
    region: 'Sydney & Melbourne AU',
    image: '/media/blog-corporate.webp',
    stack: ['Executive Design', 'Case Study Proof', 'Lead Attribution'],
    summary:
      'Commercial B2B website blueprint built for Australian firms seeking higher proposal close rates, clear capability credentials, and lower Google Ads acquisition cost.',
    liveUrl: 'https://digitalworldau.com/blog/corporate-website-authority-blueprint/',
    liveDomain: 'digitalworldau.com',
    isConcept: false,
  },
  {
    id: 'classifieds-marketplace',
    title: 'Directory & Marketplace — Instant Search Platform',
    category: 'Web App',
    industry: 'Corporate & B2B',
    metric: 'Sub-80ms Filter Search • Verified Listings',
    region: 'Australia Wide',
    image: '/media/blog-classifieds.webp',
    stack: ['Fast Suburb Filter', 'Verified Sellers', 'Paid Listings'],
    summary:
      'High-volume Australian marketplace directory featuring instant suburb and category filtering, verified vendor credentials, and recurring promoted listing revenue.',
    liveUrl: 'https://digitalworldau.com/blog/launching-classifieds-marketplace/',
    liveDomain: 'digitalworldau.com',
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
    tag: 'Live Melbourne Glazing & Trade',
    client: 'Original Glazing Melbourne (originalglazing.com.au)',
    liveUrl: 'https://originalglazing.com.au',
    liveDomain: 'originalglazing.com.au',
    video: '',
    poster: '/media/showcase/glazing-hero.webp',
    headline: '24/7 Emergency Glazing & Architectural Glass Replacement Platform in Greater Melbourne',
    quote:
      'Digital World AU engineered our emergency glass dispatch funnel with lightning-fast mobile loading and instant click-to-call routing, dramatically increasing our qualified callouts across Melbourne suburbs.',
    author: 'Original Glazing Melbourne',
    role: 'Emergency & Architectural Glazier — Melbourne, VIC',
    avatar: '',
    monogram: 'OG',
    stats: [
      { label: 'Service Region', value: 'Melbourne Metro' },
      { label: 'Response Target', value: '15-30 Min' },
      { label: 'Mobile Load', value: '0.68s' },
    ],
  },
  {
    tag: 'Live Melbourne Patisserie & Hospitality',
    client: 'BAMBUDDHA Desserts (bambuddha.com.au)',
    liveUrl: 'https://bambuddha.com.au',
    liveDomain: 'bambuddha.com.au',
    video: '',
    poster: '/media/showcase/bambuddha-tiramisu.webp',
    headline: 'High-Impact Artisan Dessert Showcase & QR Table Ordering Platform for Melbourne Food Lovers',
    quote:
      'Digital World AU created an ultra-crisp culinary experience with fluid animations, visual menu storytelling, and direct reservation funnels that boosted our gourmet dessert engagement.',
    author: 'BAMBUDDHA Patisserie',
    role: 'Artisan Desserts & Hospitality — Melbourne, VIC',
    avatar: '',
    monogram: 'BD',
    stats: [
      { label: 'Menu Imagery', value: '4K Artisan' },
      { label: 'Table Ordering', value: 'Live QR' },
      { label: 'Page Speed', value: '100/100' },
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
    projectLabel: 'ANCHIALO AU & CPT MMA Melbourne',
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
    name: 'Marcus Vance',
    role: 'Operations Director',
    company: 'Original Glazing Melbourne',
    country: 'Australia',
    avatar: '/media/showcase/glazing-balwyn.webp',
    monogram: 'OG',
    accent: '#10b981',
    liveUrl: 'https://originalglazing.com.au',
    liveDomain: 'originalglazing.com.au',
    quote:
      'When broken glass happens at 2 AM, Melbourne homeowners need instant click-to-call and sub-second loading. Digital World AU built our platform to convert emergency traffic straight into dispatch.',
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
    publishedAt: '2026-11-27',
    title: 'How to Build a High-Converting Website for Beauty Salons & Medspas',
    excerpt:
      'Frictionless 3-tap booking flows, treatment menu psychology, and local Australian Google Business SEO that turns social discovery into recurring appointments.',
    image: '/media/blog-salon.webp',
    takeaways: [
      'Surface sticky one-tap treatment booking above the fold on mobile devices.',
      'Combine transparent duration/pricing tiers with verified client visual proof.',
      'Configure Google rich-result business data for local map-pack dominance.',
    ],
    sections: [
      {
        heading: '1. Why Beauty & Medspa Traffic Leaks on Generic Websites',
        body: 'Over 82% of cosmetic clinic and salon searches happen on smartphones—frequently after an Instagram reel, TikTok post, or Google Maps discovery. When a visitor lands on a slow gallery site without clear treatment pricing or immediate booking buttons, they abandon within 6 seconds and book the next salon on Google Maps.',
      },
      {
        heading: '2. The 3-Tap Booking Architecture',
        body: 'High-performing clinic sites anchor a persistent "Book Consultation" button right inside the sticky header and first mobile screen. Pair scannable treatment cards (Duration, Price Range, Recovery Time) with direct integration into Fresha, Timeless, Cliniko, or a zero-drop custom inquiry form.',
      },
      {
        heading: '3. Local Suburb SEO & Before/After Social Proof',
        body: 'Dedicated suburb & treatment pages—supported by structured LocalBusiness schema, fast compressed WebP visual galleries, and real client reviews—lower your Google Ads cost-per-click while building organic bookings every month.',
      },
    ],
  },
  {
    slug: 'scalable-news-portal-architecture',
    tag: 'Media Publishing',
    readTime: '8 min read',
    publishedAt: '2026-11-27',
    title: 'Scaling High-Traffic News Portals for Instant Global Delivery',
    excerpt:
      'How modern edge-cached layouts and clean editorial pipelines absorb viral breaking-news spikes with instant page delivery worldwide.',
    image: '/media/blog-news.webp',
    takeaways: [
      'Serve instant-loading article pages globally while keeping live tickers lightweight.',
      'Automate Google News XML sitemaps and strict mobile performance budgets.',
      'Design high-readability dark/light typographic rhythm that lifts ad & subscription retention.',
    ],
    sections: [
      {
        heading: '1. Stopping Traffic Spikes From Crashing Your Server',
        body: 'Breaking news alerts send thousands of concurrent readers to the exact same URL within seconds. Traditional uncached CMS setups run repetitive database queries on every view—causing timeouts precisely when editorial attention peaks.',
      },
      {
        heading: '2. Edge-First Publishing + Isolated Live Widgets',
        body: 'By serving pre-built HTML directly from a global CDN edge (Cloudflare) while loading breaking tickers and reader comments as tiny independent widgets, readers experience sub-second article loads anywhere across Sydney, Melbourne, or Europe.',
      },
      {
        heading: '3. Discoverability in Google News & AI Search',
        body: 'Clean NewsArticle schema, fast hero images in WebP, automated XML/RSS feeds, and llms.txt indexing maximise visibility across Google Discover and modern AI assistants.',
      },
    ],
  },
  {
    slug: 'launching-classifieds-marketplace',
    tag: 'Marketplaces',
    readTime: '7 min read',
    publishedAt: '2026-11-27',
    title: 'Launching a Profitable Classifieds Platform: Search, Trust & Monetisation',
    excerpt:
      'Designing sub-second category search, safe media uploads, and promoted seller tiers that compound marketplace liquidity.',
    image: '/media/blog-classifieds.webp',
    takeaways: [
      'Keep multi-filter category + radius search under 80ms with clean indexable URLs.',
      'Run built-in browser security checks on uploaded listing photos automatically.',
      'Balance free organic listings with featured boosts and verified dealer subscriptions.',
    ],
    sections: [
      {
        heading: '1. Liquidity Starts With Frictionless Search & Posting',
        body: 'Every extra filter reload hurts buyer retention. Modern marketplaces keep suburb, radius, category, and price filtering responsive in milliseconds while generating clean canonical category URLs that rank naturally on Google.',
      },
      {
        heading: '2. Zero-Trust Media Uploads & Buyer Confidence',
        body: 'Inspecting uploaded listing files before they reach storage protects your platform against spoofed executables and oversized payloads, while verified seller badges raise buyer inquiry rates.',
      },
      {
        heading: '3. Sustainable Revenue Beyond Display Ads',
        body: 'Combine complimentary core listings (to attract volume) with high-margin featured homepage slots, bump-to-top micro-upgrades, and recurring dealership plans.',
      },
    ],
  },
  {
    slug: 'corporate-website-authority-blueprint',
    tag: 'B2B Strategy',
    readTime: '5 min read',
    publishedAt: '2026-11-27',
    title: 'The Modern Corporate Website Blueprint for Enterprise Trust & Pipeline',
    excerpt:
      'Why generic corporate sites leak deals—and how verifiable video case studies, interactive calculators, and executive clarity multiply inbound inquiries.',
    image: '/media/blog-corporate.webp',
    takeaways: [
      'Replace vague slogans with quantified client outcomes and live production case studies.',
      'Pair primary quote forms with a low-friction Free Expert Audit lead magnet.',
      'Enforce crisp contrast, instant media delivery, and full ownership transparency.',
    ],
    sections: [
      {
        heading: '1. B2B Buyers Verify Before They Enquire',
        body: 'Decision-makers investing A$5,000 to A$50,000+ check your speed, clarity, real client links, and leadership credibility before touching your contact form. Generic stock templates immediately erode authority.',
      },
      {
        heading: '2. Turning Case Studies Into Interactive Proof',
        body: 'Live walkthrough reels, clickable client domains, transparent fixed-scope AUD/EUR tiers, and a zero-drop server form that confirms delivery in-page lift qualified conversion rates dramatically compared to static mailto links.',
      },
      {
        heading: '3. High-Intent Google Ads Alignment',
        body: 'Routing paid search campaigns to tailored city & service URLs—backed by Consent Mode v2 and deterministic conversion events—improves Quality Score and lowers acquisition cost per booked call.',
      },
    ],
  },
];
