import { LicenseOption, Product } from '../types';

export const HERO_SHOWCASE_IMAGE = '/src/assets/images/hero_softivanza_showcase_1798348830186.jpg';

export const CONTACT_EMAIL = 'alrayyanazam999@gmail.com';

export const MANUAL_PAYMENT_STEPS: readonly string[] = [
  'Contact the seller via chat or alrayyanazam999@gmail.com',
  'Seller shares payment details directly',
  'Pay manually outside SOFTIVANZA',
  'Share payment proof in chat/email',
  'Seller confirms and delivers',
];

export const MANUAL_PAYMENT_WARNING =
  'Never pay account details posted publicly or by unverified third parties; SOFTIVANZA does not collect cards and has no online checkout.';

export const MANUAL_PAYMENT_NOTICE =
  'All paid purchases and customizations are completed manually between buyer and seller. Contact the seller via request chat or alrayyanazam999@gmail.com for payment details — SOFTIVANZA does not collect cards and has no online checkout.';

export const AUTOMATIC_UPDATES_COPY = {
  title: 'Automatic update checks',
  subtitle: 'Sellers link their GitHub repo so SOFTIVANZA can surface new releases automatically.',
  steps: [
    {
      title: 'Link a public GitHub repo',
      description: 'Creators optionally attach a github.com/owner/repo URL and current version tag when publishing or editing a listing.',
    },
    {
      title: 'Release check on GitHub',
      description: 'SOFTIVANZA queries the public GitHub Releases API (throttled every 6 hours, or on demand) to spot newer versions.',
    },
    {
      title: 'Clear update prompt & version replacement',
      description: 'When a newer release is published, users see an update prompt linking directly to the GitHub release, and the seller can replace the previous version record once updated. Always back up your data and settings before updating.',
    },
  ],
};

export const PKR_BUDGET_OPTIONS: string[] = [
  'Rs 500',
  'Rs 1,000',
  'Rs 2,000',
  'Rs 5,000+',
];

export function formatPKR(amount: number): string {
  const safe = Math.max(0, Math.round(Number(amount) || 0));
  if (safe === 0) return 'Rs 0';
  return `Rs ${safe.toLocaleString()}`;
}

export function buildContactMailto(subject: string, body?: string): string {
  const params = new URLSearchParams();
  params.set('subject', subject);
  if (body) params.set('body', body);
  return `mailto:${CONTACT_EMAIL}?${params.toString()}`;
}

export const CATEGORIES: string[] = [
  'AI',
  'Business',
  'Developer Tools',
  'Automation',
  'E-commerce',
  'Productivity',
  'Mobile',
  'SaaS',
];

export const EVORA_LISTING: Product = {
  id: 'evora',
  name: 'Evora',
  tagline: 'A nutrition, fitness, and wellness app built for daily meals, workouts, and healthy habits.',
  description:
    'Evora brings nutrition logging, workout planning, and daily wellness check-ins together in one streamlined app.\n\nUse Evora completely free out of the box, or request a tailored build customized with your own branding, localization, or AI-powered features.',
  category: 'Mobile',
  categoryDisplay: 'Health & Fitness / Wellness',
  price: 0,
  isFree: true,
  platform: ['Mobile', 'Web'],
  techStack: ['React', 'TypeScript', 'Tailwind CSS'],
  features: [
    'Daily meal & nutrition tracking log',
    'Structured workout & fitness routine planner',
    'Habit, hydration, and wellness check-in views',
    'Clean dark/light responsive mobile-first layout',
    'Optional AI integration available — contact for price',
  ],
  rating: 0,
  reviewCount: 0,
  downloads: 0,
  sellerId: 'softivanza',
  sellerName: 'SOFTIVANZA',
  sellerTitle: 'Official First-Party Listing',
  version: '1.0.0',
  currentVersion: '1.0.0',
  lastUpdated: '2026-12-28',
  visualPreset: 'wellness-app',
  status: 'published',
  demoUrl: '',
  customizable: true,
  avgCustomDays: '3–5 days',
  customizationPrice: 500,
  aiIntegrationNote: 'AI integration available — contact for price',
  isBuiltIn: true,
};

export const LICENSE_OPTIONS: LicenseOption[] = [
  {
    id: 'standard',
    name: 'Standard',
    description: 'Single commercial project license.',
    priceMultiplier: 1,
  },
  {
    id: 'team',
    name: 'Team',
    description: 'Up to 5 commercial projects for your team.',
    priceMultiplier: 1.8,
  },
  {
    id: 'extended',
    name: 'Extended',
    description: 'Unlimited internal and client projects.',
    priceMultiplier: 2.9,
  },
];

export const HOME_FAQS = [
  {
    q: 'How do payments and purchases work on SOFTIVANZA?',
    a: 'SOFTIVANZA does not collect cards and has no online checkout. Follow the 5 manual steps: (1) Contact the seller via request chat or alrayyanazam999@gmail.com, (2) receive payment details directly from the seller, (3) pay manually outside SOFTIVANZA, (4) share payment proof in chat or email, and (5) the seller confirms and delivers.',
  },
  {
    q: 'How do automatic update checks work?',
    a: 'Sellers can link a public GitHub repository (github.com/owner/repo) and current version to their listing. SOFTIVANZA checks the GitHub Releases API for newer versions and displays an update prompt with release notes and a link to download, while owners can replace the previous version record once updated. Always back up data and settings before updating.',
  },
  {
    q: 'How does software customization work?',
    a: 'Open any listing and submit a customization request with your scope, PKR budget (starting from Rs 500), and timeline — or submit a brief on the Custom Dev page and reply directly with the seller inside your Dashboard chat thread.',
  },
  {
    q: 'Is Evora really free?',
    a: 'Yes. Evora is SOFTIVANZA’s built-in nutrition, fitness, and wellness app and is completely free (Rs 0). Optional customization starts at Rs 500, and AI integration is available on inquiry at alrayyanazam999@gmail.com.',
  },
];

export const PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    audience: 'For buyers & founding sellers',
    monthly: 0,
    annual: 0,
    highlight: false,
    manualOnly: false,
    cta: 'Get started free',
    description: 'Create an account, publish free or paid PKR listings with GitHub release update checks, and chat on custom requests.',
    features: [
      'Browse listings & get free apps like Evora (Rs 0)',
      'Publish software listings & GitHub release tracking',
      'Real-time request chat threads & unread badges',
      'Manual payments arranged directly in PKR',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For growing creators & studios',
    monthly: 5000,
    annual: 4000,
    highlight: true,
    manualOnly: true,
    cta: 'Arrange manually via email',
    description: `Optional creator tier arranged manually in PKR. Contact ${CONTACT_EMAIL} for availability and direct payment details.`,
    features: [
      'Featured catalog placement review',
      'Multi-tier PKR license pricing options',
      'Expanded listing media guidance',
      'Dedicated onboarding support via email',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    audience: 'For software agencies & teams',
    monthly: 13500,
    annual: 11000,
    highlight: false,
    manualOnly: true,
    cta: 'Arrange manually via email',
    description: `For agencies managing multiple software builds and custom client pipelines. Arranged manually via ${CONTACT_EMAIL}.`,
    features: [
      'Multi-listing studio support',
      'Custom project scoping coordination',
      'Direct email & manual invoicing coordination',
      'Priority listing review',
    ],
  },
];

export const COMPARISON_ROWS = [
  { label: 'Availability', starter: 'Active (Rs 0)', pro: 'By manual inquiry', business: 'By manual inquiry' },
  { label: 'Account sign-in', starter: 'Google & Email', pro: 'Google & Email', business: 'Google & Email' },
  { label: 'Listing creation & GitHub updates', starter: 'Included', pro: 'Included', business: 'Included' },
  { label: 'Payment handling', starter: 'Manual (5-step flow)', pro: 'Manual (5-step flow)', business: 'Manual (5-step flow)' },
  { label: 'Custom dev requests & chat', starter: 'Included', pro: 'Included', business: 'Included' },
];
