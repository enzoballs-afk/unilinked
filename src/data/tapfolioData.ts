import type {
  FeatureItem,
  PortfolioProject,
  PricingTier,
  WorkflowStep,
} from '../types';

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Discover', href: '/discover' },
  { label: 'Universities', href: '/universities' },
  { label: 'Features', href: '/#features' },
  { label: 'Pricing', href: '/#pricing' },
] as const;

export const FEATURES: FeatureItem[] = [
  {
    id: 'nfc-sharing',
    title: 'One-Tap Campus Networking',
    description:
      'Share your student profile at hackathons, org fairs, and career expos by tapping your NFC card against any iPhone or Android.',
    badge: 'NFC Tap',
    iconName: 'nfc',
    previewHint: 'No app install required',
  },
  {
    id: 'university-identity',
    title: 'University & Course Identity',
    description:
      'Highlight your university, degree program, year level, and campus organizations in a clean profile built for students.',
    badge: 'Campus Ready',
    iconName: 'user',
    previewHint: 'Metro Manila · Luzon · Visayas · Mindanao',
  },
  {
    id: 'project-showcase',
    title: 'Projects & Hackathons',
    description:
      'Present capstone projects, hackathon builds, design case studies, and academic achievements with screenshots and live links.',
    badge: 'Showcase',
    iconName: 'layers',
    previewHint: 'Capsules, tags & links',
  },
  {
    id: 'campus-discovery',
    title: 'Campus Discovery & Collaborators',
    description:
      'Find student developers, designers, and org leaders across Philippine campuses by skills, interests, course, or university.',
    badge: 'Discover',
    iconName: 'share',
    previewHint: 'Search real student profiles',
  },
  {
    id: 'downloadable-resume',
    title: 'Resume & Instant Contact',
    description:
      'Attach your updated student CV and let recruiters, mentors, or teammates save your contact details in a single tap.',
    badge: 'CV + vCard',
    iconName: 'file-down',
    previewHint: 'Always current PDF',
  },
  {
    id: 'customizable-themes',
    title: 'Curated Profile Themes',
    description:
      'Switch between Midnight Navy, Porcelain White, and Carbon Black layouts so your profile matches your personal style.',
    badge: 'Themes',
    iconName: 'palette',
    previewHint: 'Mobile-first design',
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    stepNumber: '01',
    title: 'Build your student identity',
    description:
      'Add your university, course, year level, bio, skills, interests, organizations, and class or hackathon projects.',
    detail: 'Designed for college students, builders, creatives, and fresh grads.',
    iconName: 'layout',
  },
  {
    stepNumber: '02',
    title: 'Connect your Student NFC Card',
    description:
      'Pair your UniLinked NFC card serial ID to your account once. Any project or achievement you add updates live.',
    detail: 'One card lasts from freshman year through graduation.',
    iconName: 'nfc',
  },
  {
    stepNumber: '03',
    title: 'Tap and connect across campus',
    description:
      'Tap your card at org assemblies, case competitions, or internship fairs to open your public profile on any phone.',
    detail: 'Works natively in mobile browsers across iOS and Android.',
    iconName: 'sparkles',
  },
];

// Design Preview only (not a registered student account)
export const SAMPLE_PROFILE = {
  name: 'Maya Santos',
  title: 'BS Computer Science · 3rd Year',
  university: 'University of the Philippines Diliman',
  course: 'BS Computer Science',
  yearLevel: '3rd Year',
  location: 'Quezon City, Metro Manila',
  availability: 'Open to hackathon teams & summer internships',
  handle: 'unilinked.ph/u/maya-santos',
  email: 'maya@unilinked.ph',
  avatar: '/images/avatar-elena.jpg',
  about:
    'Junior CS student building accessible web tools, campus transit trackers, and civic tech prototypes. Active in student developer communities across Diliman and Metro Manila.',
  skills: [
    'TypeScript',
    'React',
    'UI/UX Design',
    'Python',
    'PostgreSQL',
    'Figma',
  ],
  interests: ['Civic Tech', 'Hackathons', 'Product Design', 'Open Source'],
  achievements: [
    'University Scholar (2024 — 2025)',
    '1st Runner-Up, Diliman Civic Hackathon 2025',
  ],
  organizations: [
    { name: 'UP Association of Computer Science Majors', role: 'VP for Engineering', period: '2025 — Present' },
    { name: 'Google Developer Groups on Campus', role: 'UI/UX Lead', period: '2024 — 2025' },
  ],
  socials: [
    { name: 'GitHub', handle: '@mayasantos', url: 'https://github.com' },
    { name: 'LinkedIn', handle: '/in/mayasantos', url: 'https://linkedin.com' },
    { name: 'Dribbble', handle: '@mayasantos', url: 'https://dribbble.com' },
    { name: 'X', handle: '@maya_builds', url: 'https://x.com' },
  ],
  experience: [
    {
      role: 'Frontend Engineering Intern',
      company: 'Manila FinLabs',
      period: 'Summer 2025',
      summary: 'Built responsive merchant onboarding flows and reusable React form primitives.',
    },
  ],
};

// Design Previews for Landing Page Showcase (not registered accounts)
export const SAMPLE_STUDENT_PREVIEWS = [
  {
    name: 'Maya Santos',
    university: 'UP Diliman',
    group: 'Metro Manila',
    course: 'BS Computer Science · 3rd Year',
    bio: 'Full-stack student developer building campus tools and civic-tech hackathon projects.',
    skills: ['React', 'TypeScript', 'PostgreSQL'],
    accentHex: '#7B1113',
  },
  {
    name: 'Rafael Mendoza',
    university: 'UST',
    group: 'Metro Manila',
    course: 'BS Architecture · 4th Year',
    bio: 'Exploring sustainable urban housing, BIM modeling, and spatial visualization.',
    skills: ['AutoCAD', 'Rhino 3D', 'Urban Design'],
    accentHex: '#CA8A04',
  },
  {
    name: 'Camille Reyes',
    university: 'FEU Tech',
    group: 'Manila & Intramuros',
    course: 'BS Information Technology · 2nd Year',
    bio: 'Student product designer & org media lead crafting mobile-first community apps.',
    skills: ['Figma', 'UI Systems', 'Tailwind CSS'],
    accentHex: '#166534',
  },
];

export const SAMPLE_PROJECTS: PortfolioProject[] = [
  {
    id: 'ikot-tracker',
    title: 'Campus Ikot Live Map',
    category: 'Student Web App',
    year: '2026',
    description:
      'Real-time campus shuttle ETA viewer built for students navigating between academic buildings.',
    outcome: 'Used by 1,200+ students during midterms week',
    image: '/images/project-fintech.jpg',
    tags: ['React', 'TypeScript', 'Maps API'],
  },
  {
    id: 'org-design-kit',
    title: 'Student Org UI Kit',
    category: 'Design System',
    year: '2025',
    description:
      'Reusable event registration, pubmat templates, and accessible React components for campus orgs.',
    outcome: 'Adopted by 4 student organizations across Metro Manila',
    image: '/images/project-design-system.jpg',
    tags: ['Figma', 'Tailwind', 'Accessibility'],
  },
  {
    id: 'tapfolio-hardware',
    title: 'Campus NFC Card Series',
    category: 'Hardware + Web',
    year: '2025',
    description:
      'Custom matte-navy NFC student card workflow designed for instant portfolio sharing at org fairs.',
    outcome: 'Sub-second mobile profile load on iOS and Android',
    image: '/images/project-hardware.jpg',
    tags: ['NFC UX', 'Mobile Web', 'Supabase'],
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'free',
    name: 'Student Digital Profile',
    tagline:
      'Everything students need to publish their portfolio, projects, and campus identity online.',
    price: '$0',
    priceLabel: 'Free forever',
    ctaLabel: 'Create Free Profile',
    features: [
      'Personal unilinked.ph/u/username URL',
      'University, course & year level display',
      'Projects, skills, interests & orgs',
      'Campus Discovery listing',
      'Downloadable digital resume',
    ],
  },
  {
    id: 'student-card',
    name: 'Student NFC Card',
    tagline:
      'Affordable one-time NFC card purchase built for college and university students.',
    price: '₱499',
    priceLabel: 'One-time card purchase',
    badge: 'Student Edition',
    ctaLabel: 'Get Student Card',
    features: [
      'Matte UniLinked Student NFC Card',
      'Zero monthly or annual subscriptions',
      'All portfolio themes unlocked',
      'Unlimited project & org entries',
      'Instant updates anytime',
    ],
  },
  {
    id: 'signature-card',
    name: 'Signature NFC Card',
    tagline:
      'Anodized matte-navy NFC card for graduating seniors, org leads, and student builders.',
    price: '₱899',
    priceLabel: 'One-time card purchase',
    featured: true,
    badge: 'No Subscriptions',
    ctaLabel: 'Get Signature Card',
    features: [
      'Anodized matte-navy UniLinked NFC Card',
      'All portfolio themes unlocked',
      'One-tap vCard contact saving',
      'NFC tap analytics in Dashboard',
      'Zero recurring software fees',
    ],
  },
];
