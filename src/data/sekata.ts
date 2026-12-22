export interface SolutionPillar {
  id: string;
  tag: string;
  title: string;
  description: string;
  detail: string;
}

export interface BeforeAfterItem {
  id: string;
  label: string;
  before: string;
  after: string;
}

export interface JourneyMilestone {
  id: string;
  year: '2023' | '2024' | '2025';
  month: string;
  title: string;
  description: string;
  angle: number;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  highlightBrand?: string;
  featured?: boolean;
  span?: string;
}

export interface CaseStudyImage {
  src: string;
  alt: string;
}

export interface CaseStudy {
  id: string;
  client: string;
  category: string;
  shortLabel: string;
  galleryLayout: 'portrait-2' | 'hero-3' | 'grid-4' | 'pair-2';
  gallery: CaseStudyImage[];
  statLabel: string;
  statValue: string;
  brief: string[];
  whatWeDo: string[];
  achievement: string[];
}

export interface SquadMember {
  id: string;
  index: string;
  name: string;
  role: string;
  shortRole: string;
  quote: string;
}

export interface PartnerLogo {
  name: string;
  src: string;
}

export interface PartnerGroup {
  id: string;
  label: string;
  subtitle: string;
  logos: PartnerLogo[];
}

export const HERO_CAPABILITIES = [
  'KOL & Talent Management',
  'Grade AA Event Organizer',
  'Production House & DVC',
  'End-to-End Livestream',
  'Hard Production & Booths',
  'Social Media Management',
];

export const HERO_MARQUEE_LOGOS: PartnerLogo[] = [
  { name: 'DJARUM', src: '/assets/marquee/djarum.png' },
  { name: 'POCO', src: '/assets/marquee/poco.png' },
  { name: 'TECNO', src: '/assets/marquee/tecno.png' },
  { name: 'DRX', src: '/assets/marquee/drx.png' },
  { name: 'DRX Token', src: '/assets/marquee/drx-token.png' },
  { name: 'KAI', src: '/assets/marquee/kai.png' },
  { name: 'WINCOS', src: '/assets/marquee/wincos.png' },
  { name: 'Mandiri', src: '/assets/marquee/mandiri.png' },
  { name: 'Indofood', src: '/assets/marquee/indofood.png' },
  { name: "L'Oréal", src: '/assets/marquee/loreal.png' },
  { name: 'DJI', src: '/assets/marquee/dji.png' },
  { name: 'MSI', src: '/assets/marquee/msi.png' },
  { name: 'JBL Quantum', src: '/assets/marquee/jbl-quantum.png' },
  { name: 'Rexus', src: '/assets/marquee/rexus.png' },
  { name: 'JNE Express', src: '/assets/marquee/jne.png' },
  { name: 'Pepsodent', src: '/assets/marquee/pepsodent.png' },
  { name: 'Tokocrypto', src: '/assets/marquee/tokocrypto.png' },
  { name: 'HMNS', src: '/assets/marquee/hmns.png' },
  { name: 'Kanzler', src: '/assets/marquee/kanzler.png' },
  { name: 'ONIX', src: '/assets/marquee/onix.png' },
  { name: 'RELX', src: '/assets/marquee/relx.png' },
  { name: 'Yashica', src: '/assets/marquee/yashica.png' },
  { name: 'Axioo', src: '/assets/marquee/axioo.png' },
  { name: 'Menantea', src: '/assets/marquee/menantea.png' },
  { name: 'Entrasol', src: '/assets/marquee/entrasol.png' },
];

export const ABOUT_COPY =
  "SEKATA CREATIVE, we're not your average agency—we're your creative ride-or-die. Ditch the corporate basics and step into our world. We're your one-stop solution for all things branding, turning your wildest ideas into actual fire. Got a crazy idea? Bet. Our whole vibe is built on open discussion, making it easy to enhance your ideas and make them pop. We're all about that flexible life, giving you ideal results without the cringe, corporate feel. It's a whole mood, filled with good vibes and zero boring meetings. Let's make something that slaps.";

export const SOLUTION_PILLARS: SolutionPillar[] = [
  {
    id: 'discussion',
    tag: 'Collaborative',
    title: 'Open Discussion',
    description:
      'Every project starts as a real conversation—not a rigid deck. Got a crazy idea? We dissect it openly and sharpen it until it pops.',
    detail: 'Zero boring meetings',
  },
  {
    id: 'flexible',
    tag: 'Agile Flow',
    title: 'Flexible Execution',
    description:
      'We live for tight timelines and fast pivots without the drama. One integrated crew covering KOL, events, film, booths, and digital.',
    detail: 'One-stop creative house',
  },
  {
    id: 'results',
    tag: 'Impact First',
    title: 'Ideal Results',
    description:
      'All the creative energy, grounded in measurable output—exceeding views, moving units, and earning full-year partner retention.',
    detail: 'Built to make it slap',
  },
];

export const BEFORE_AFTER_ITEMS: BeforeAfterItem[] = [
  {
    id: 'branding',
    label: '01 · Brand Presence',
    before: 'Basic branding, Zero Vibe',
    after:
      'We give your brand Main Character energy that turns your unique story into something slap!',
  },
  {
    id: 'strategy',
    label: '02 · Campaign Impact',
    before: 'Get ghosted and boring marketing stuff',
    after:
      'We make your brand utilize unified strategy which drives real engagement and makes your brand viral for all the right reasons.',
  },
  {
    id: 'process',
    label: '03 · Creative Process',
    before: 'The creative process is a total snooze',
    after:
      'Turning ideation into our playground and giving you flexibility with no drama that gets you to the finish line zero cap.',
  },
];

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: '2023-oct',
    year: '2023',
    month: 'OCT',
    title: 'Pilot Launch: KOL & Talent',
    description:
      'SEKATA starts with KOL / Talent Management as the pilot business, becoming our first fuel and trusted partner for early brands.',
    angle: -68,
  },
  {
    id: '2024-may',
    year: '2024',
    month: 'MAY',
    title: 'POCO Xtreme League S3',
    description:
      'Entrusted to handle "POCO Xtreme League Grand Final Season 3" in mobile gaming with a global brand—our Event Organizer kick off.',
    angle: -46,
  },
  {
    id: '2024-sep',
    year: '2024',
    month: 'SEP',
    title: 'TECNO GAMEFEST 2024',
    description:
      'Elevated Event Organizer to the next level by delivering a Grade AA gaming festival IP with TECNO called "TECNO GAMEFEST 2024".',
    angle: -26,
  },
  {
    id: '2024-nov',
    year: '2024',
    month: 'NOV',
    title: 'Social Media Expansion',
    description:
      'Widened our wings into Social Media Management, trusted by an IT company to run digital marketing for "SENTRA Gamers".',
    angle: -6,
  },
  {
    id: '2025-jan',
    year: '2025',
    month: 'JAN',
    title: 'POCO C75 Massive Launch',
    description:
      'Entrusted to execute a massive product-launching campaign for the POCO C75.',
    angle: 14,
  },
  {
    id: '2025-may',
    year: '2025',
    month: 'MAY',
    title: 'POCO C71 DVC Production',
    description:
      'Returned to run full Production House scope, crafting the POCO C71 digital video commercial.',
    angle: 34,
  },
  {
    id: '2025-jun',
    year: '2025',
    month: 'JUN',
    title: 'First Padel Livestream & Legal',
    description:
      'Followed the sports wave by running our first Padel tournament livestream—and SEKATA officially became registered and legit.',
    angle: 54,
  },
  {
    id: '2025-jul',
    year: '2025',
    month: 'JUL',
    title: 'Djarum KOL Campaign',
    description:
      'Caught the big fish by orchestrating a multi-persona KOL launch campaign for Djarum.',
    angle: 72,
  },
  {
    id: '2025-aug',
    year: '2025',
    month: 'AUG',
    title: '225 KOL Simultaneous Wave',
    description:
      'Scaled even bigger—executing a massive simultaneous campaign with 225 KOLs at the same time for Eskulin.',
    angle: 90,
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'kol',
    index: '01',
    title: 'KOL & Talent Management',
    tagline: 'Multi-persona creator ecosystems',
    description:
      'Precision persona mapping, scripting, take direction, editing catch-up, and proof-based reporting across dozens to hundreds of creators.',
    highlightBrand: 'DJARUM · ESKULIN',
    featured: true,
    span: 'md:col-span-2',
  },
  {
    id: 'event',
    index: '02',
    title: 'Event Organizer',
    tagline: 'Grade AA offline activations',
    description:
      'Full concept-to-execution festivals, esports tournaments, coswalk shows, broadcast direction, and sales-driving brand experiences.',
    highlightBrand: 'TECNO · POCO · KAI',
  },
  {
    id: 'production-house',
    index: '03',
    title: 'Production House',
    tagline: 'DVC, commercial & studio film',
    description:
      'Moodboards, scripting, talent casting, and snappy single-day soundstage execution built for modern digital attention spans.',
    highlightBrand: 'POCO C71 · CHIEF',
  },
  {
    id: 'hard-production',
    index: '04',
    title: 'Hard Production',
    tagline: '3D booth & stage fabrication',
    description:
      'Rapid 3D architectural concepts, material sourcing, and physical booth builds engineered for seamless audience journeys under tight deadlines.',
    highlightBrand: 'DRX TOKEN · WINCOS',
  },
  {
    id: 'smm',
    index: '05',
    title: 'Social Media Management',
    tagline: 'Always-on brand storytelling',
    description:
      'From-scratch channel strategy, trend-native creative content, and ongoing community growth designed for genuine audience retention.',
    highlightBrand: 'froMeltiona · SENTRA Gamers',
  },
  {
    id: 'livestream',
    index: '06',
    title: 'Livestream Production',
    tagline: 'Pro ambience multi-day broadcasts',
    description:
      'End-to-end crew, cinema rigs, custom live digital overlays, and multi-day tournament direction that feels like a pro broadcast.',
    highlightBrand: 'DRX PADEL',
  },
  {
    id: 'massive-campaign',
    index: '07',
    title: 'Massive Campaign',
    tagline: 'High-velocity launch choreography',
    description:
      'Synchronized product launches uniting 225+ creators, offline moments, and social momentum in one coordinated wave.',
    highlightBrand: 'ESKULIN · POCO C75',
    span: 'md:col-span-2 lg:col-span-1',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'djarum',
    client: 'DJARUM',
    category: 'KOL Campaign',
    shortLabel: 'DJARUM · KOL',
    galleryLayout: 'portrait-2',
    gallery: [
      {
        src: '/assets/showcase/djarum-1.jpg',
        alt: 'KOL talent filming campaign video for Djarum Safari Wrap',
      },
      {
        src: '/assets/showcase/djarum-2.jpg',
        alt: 'Night motorcycle creator content for Djarum Safari Wrap',
      },
    ],
    statLabel: 'Campaign Result',
    statValue: 'Views Exceeded',
    brief: [
      'Run a new product launch campaign (Safari Wrap) with a large roster of KOLs and unique personas',
      'Tight timeline execution',
      'Multiple distinct audience personas',
    ],
    whatWeDo: [
      'Divided personas into specific targeted quantities',
      'Hands-on support across script, video take, and editing to catch the timeline',
      'Proof-based progress reporting to keep every deliverable on track',
    ],
    achievement: [
      'Total views exceeded brand expectations',
      'Flawless progress with zero drama',
      'Retained for subsequent campaigns',
    ],
  },
  {
    id: 'tecno',
    client: 'TECNO',
    category: 'Event Organizer',
    shortLabel: 'TECNO · Event',
    galleryLayout: 'hero-3',
    gallery: [
      {
        src: '/assets/showcase/tecno-1.jpg',
        alt: 'TECNO GAMEFEST 2024 main tournament stage',
      },
      {
        src: '/assets/showcase/tecno-2.jpg',
        alt: 'Sekata Creative team on stage at TECNO GAMEFEST 2024',
      },
      {
        src: '/assets/showcase/tecno-3.jpg',
        alt: 'TECNO product launch presentation on the atrium stage',
      },
    ],
    statLabel: 'Offline Impact',
    statValue: '100+ Units Sold',
    brief: [
      'New product launch offline activation',
      'Mobile game tournament format',
      'High-energy entertainment tailored for gamers',
    ],
    whatWeDo: [
      'Provided full end-to-end concept and execution',
      'Delivered full live broadcast production',
      'Gathered gaming enthusiasts and communities',
      'Hands-on campaign consulting',
    ],
    achievement: [
      'Delivered a Grade AA gaming tournament event',
      'Built a new client IP together (TECNO GAMEFEST)',
      'Engaging Coswalk competition entertainment',
      'Directly supported product sales (100+ units)',
    ],
  },
  {
    id: 'drx-booth',
    client: 'DRX',
    category: 'Hard Production',
    shortLabel: 'DRX · Booth',
    galleryLayout: 'grid-4',
    gallery: [
      {
        src: '/assets/showcase/drx-booth-1.jpg',
        alt: 'DRX 5x5 outdoor booth 3D exterior angle',
      },
      {
        src: '/assets/showcase/drx-booth-2.jpg',
        alt: 'DRX Token interactive photo portal inside the booth',
      },
      {
        src: '/assets/showcase/drx-booth-3.jpg',
        alt: 'DRX booth 3D side perspective and branding panels',
      },
      {
        src: '/assets/showcase/drx-booth-4.jpg',
        alt: 'DRX booth interior visitor journey render',
      },
    ],
    statLabel: 'Turnaround',
    statValue: '< 2 Weeks',
    brief: [
      '5×5 booth fabrication and production',
      'Tight turnaround timeline (less than 2 weeks)',
      'Interactive booth activation experience',
    ],
    whatWeDo: [
      'Immediately delivered the 3D architectural concept',
      'Sourced and provided all construction materials',
      'Enhanced on-ground booth activation ideation',
    ],
    achievement: [
      'Crafted a cohesive audience journey inside the booth',
      'Completed full production within the tight timeline',
      'Earned ongoing project retention',
    ],
  },
  {
    id: 'poco',
    client: 'POCO',
    category: 'Production House',
    shortLabel: 'POCO · DVC',
    galleryLayout: 'pair-2',
    gallery: [
      {
        src: '/assets/showcase/poco-1.jpg',
        alt: 'Bareng POCO C71 DVC pro gamer talent key visual',
      },
      {
        src: '/assets/showcase/poco-2.jpg',
        alt: 'POCO C71 production crew and talents group photo',
      },
    ],
    statLabel: 'Shoot Velocity',
    statValue: '1-Day Execute',
    brief: [
      '60-second DVC for new product launch (POCO C71)',
      'Pro gamers featured as on-screen talents',
      'Highlight core product tech inside a gamer ambience',
    ],
    whatWeDo: [
      'Cast and gathered pro players matching the creative concept',
      'Developed full concept deck including script and moodboard',
      'Executed the entire production in 1 shoot day',
    ],
    achievement: [
      'Smooth, stress-free production from start to wrap',
      'Output satisfied client expectations ahead of pace',
      'Faster post-production turnaround',
      'Unlocked subsequent Event Organizer opportunity with POCO',
    ],
  },
  {
    id: 'fromeltiona',
    client: 'froMeltiona',
    category: 'Social Media Management',
    shortLabel: 'froMeltiona · SMM',
    galleryLayout: 'grid-4',
    gallery: [
      {
        src: '/assets/showcase/fromeltiona-1.jpg',
        alt: 'froMeltiona dermatologist skincare launch content',
      },
      {
        src: '/assets/showcase/fromeltiona-2.jpg',
        alt: 'froMeltiona product recommendation social post',
      },
      {
        src: '/assets/showcase/fromeltiona-3.jpg',
        alt: 'froMeltiona acne education carousel content',
      },
      {
        src: '/assets/showcase/fromeltiona-4.jpg',
        alt: 'froMeltiona Clarifying Glow campaign visual',
      },
    ],
    statLabel: 'Partnership',
    statValue: 'Full-Year Renewal',
    brief: [
      'Build a brand-new social media presence from scratch',
      'Focus on growing organic brand awareness',
    ],
    whatWeDo: [
      'Built comprehensive content strategy and editorial calendar',
      'Produced trend-responsive engaging visual content',
      'Added bonus value with custom website design support',
    ],
    achievement: [
      'Content sparked real audience engagement',
      'Contract renewed for a full year',
    ],
  },
  {
    id: 'drx-live',
    client: 'DRX',
    category: 'Livestream',
    shortLabel: 'DRX · Livestream',
    galleryLayout: 'hero-3',
    gallery: [
      {
        src: '/assets/showcase/padel-1.jpg',
        alt: 'Clash of Communities padel tournament team & sponsors',
      },
      {
        src: '/assets/showcase/padel-2.jpg',
        alt: 'Padel tournament players on court during live event',
      },
      {
        src: '/assets/showcase/padel-3.jpg',
        alt: 'Broadcast cinema camera monitoring the padel livestream',
      },
    ],
    statLabel: 'Broadcast Scope',
    statValue: '2-Day Pro Live',
    brief: [
      'End-to-end padel tournament livestream',
      'Increase sports brand awareness',
      'Tight preparation timeline',
    ],
    whatWeDo: [
      'Provided full creative concept, broadcast equipment, and crew',
      'Designed all live digital overlay assets',
      'Executed a 2-day live tournament broadcast',
    ],
    achievement: [
      'Set the bar with a "pro ambience" padel broadcast (beyond static cams)',
      'Boosted brand awareness via integrated on-screen digital assets',
      'Reinforced DRX presence in live sports streaming',
      'Secured project retention',
    ],
  },
];

export const SQUAD_MEMBERS: SquadMember[] = [
  {
    id: 'jody',
    index: '01',
    name: 'Jody Suryo Saputro',
    role: 'Director & Chief Executive Officer',
    shortRole: 'CEO',
    quote:
      'Find a joy in daily grind, turning ambition into a lifestyle, and challenges into a chance to level up.',
  },
  {
    id: 'shynta',
    index: '02',
    name: 'Shynta Puspita Sari',
    role: 'Director & Chief of Business',
    shortRole: 'Business',
    quote: 'Every success story begins with no clients, no support, and no result.',
  },
  {
    id: 'bayu',
    index: '03',
    name: 'Bayu Kurniawan Azlen',
    role: 'Director & Chief of Human Resources Operational',
    shortRole: 'HR & Ops',
    quote: 'Innovation is the ability to see change as an opportunity.',
  },
  {
    id: 'marsa',
    index: '04',
    name: 'Marsa Yudistira',
    role: 'Director & Chief of Marketing',
    shortRole: 'Marketing',
    quote: 'Creativity is not just making things look good, but making them mean something.',
  },
];

const EVENT_NAMES = ['POCO', 'TECNO', 'KAI', 'DRX Token', 'WINCOS'];
const PRODUCTION_NAMES = [
  'Heartology',
  'Sentra Gamers',
  'Chief',
  'MACS',
  'ASP',
  'froMeltiona',
  'POCO',
  'KAI',
  'TECNO',
  'DRX',
  'WINCOS',
];
const BRAND_NAMES = [
  'DJARUM',
  'Derma Express',
  'Corner Concept',
  'BIGO LIVE',
  'BROMEN',
  'Chief',
  'Entrasol',
  'GANZI',
  'Halal Hero',
  'Indomie',
  'Indosat Ooredoo',
  'JBL Quantum',
  'Kahf',
  'Gaming Partner',
  'Mekarsari',
  'Menantea',
  'ONIX',
  'Brand Partner',
  'REXUS',
  'Seenergy Gaming',
  'Teh Gelas',
  'Timeless Star',
  'Tokocrypto',
  'Virtualness',
];
const KOL_A_NAMES = [
  'Grab',
  'JNE Express',
  'Bukalapak',
  'PGN',
  'Partner',
  'Friend Ship',
  'Good Day',
  'Partner',
  'POCO',
  'Glad2Glow',
  'ESQA',
  'Baseus',
  'Eskulin',
  'Oona Insurance',
  'LA Bold',
  'DJI',
  'Cap Panda',
  'DJARUM',
  'Nyam Nyam',
  'Partner',
  'Indofood',
  'Indomaret',
  'Infinix',
  'Kanzler',
  'Kojie-san',
  'Lakujual',
  'Honor of Kings',
  'YUAP',
  'Lion Parcel',
  'Little Fairy',
  'LUX',
  'Mandiri',
  'Milo',
  'MSI',
  'Nu',
  'NVMEE',
  'Pepsodent',
  'Payakumbuh',
  'Razer Gold',
  'RELX',
  'So Klin',
  'Sprite',
  'Umbre',
  'Vitalong C',
  'Voopoo',
];
const KOL_B_NAMES = [
  'LA Lights',
  'Chocomory',
  'Cloud Seven',
  'Diri',
  'Derma Express',
  'Gaga 100',
  'CIMB Niaga',
  'Yashica',
  'Garnier',
  'Bukalapak',
  'ADLV Indonesia',
  'Axioo',
  'AIA',
  'Resik-V',
  'Sasha',
  'GoVisa',
  'Indonesia Stock Exchange',
  "L'Oréal",
  'Mie Sedaap',
  'vivo',
  'NIVEA',
  'Vaseline',
  'Allo Fresh',
  'HMNS',
];

const toLogos = (prefix: string, names: string[]): PartnerLogo[] =>
  names.map((name, i) => ({
    name,
    src: `/assets/logos/${prefix}_${String(i + 1).padStart(2, '0')}.png`,
  }));

export const PARTNER_GROUPS: PartnerGroup[] = [
  {
    id: 'event',
    label: 'Event Partners',
    subtitle: 'Offline activations, Grade AA gaming festivals, and live IP launches.',
    logos: toLogos('event', EVENT_NAMES),
  },
  {
    id: 'production',
    label: 'Production House',
    subtitle: 'DVCs, brand films, and soundstage productions delivered at velocity.',
    logos: toLogos('production', PRODUCTION_NAMES),
  },
  {
    id: 'brand',
    label: 'Brand Partners',
    subtitle: 'Trusted by national icons and emerging challengers across industries.',
    logos: toLogos('brand', BRAND_NAMES),
  },
  {
    id: 'kol',
    label: 'KOL Brand Partners',
    subtitle:
      'Multi-persona creator campaigns spanning FMCG, tech, beauty, finance, and lifestyle.',
    logos: [...toLogos('kol_a', KOL_A_NAMES), ...toLogos('kol_b', KOL_B_NAMES)],
  },
];
