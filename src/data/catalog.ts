import { LicenseOption, Product } from '../types';

export const HERO_SHOWCASE_IMAGE = '/src/assets/images/hero_softivanza_showcase_1798348830186.jpg';

export const CONTACT_EMAIL = 'alrayyanazam999@gmail.com';

export const MANUAL_PAYMENT_NOTICE =
  'To buy or order customization, contact the seller at alrayyanazam999@gmail.com for manual payment details. Payment details are shared by the seller directly — never pay to account numbers shown elsewhere.';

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
    a: 'Automated online checkout is not active yet. To buy a paid listing or order customization, contact the seller at alrayyanazam999@gmail.com for manual payment details. Payment details are shared by the seller directly — never pay to account numbers shown elsewhere.',
  },
  {
    q: 'How do I become a founding seller?',
    a: 'Create a free account with the Seller role and publish your software listing via the Upload wizard. Founding sellers are featured as the catalog grows.',
  },
  {
    q: 'How does software customization work?',
    a: 'Open any listing and submit a customization request with your scope, PKR budget (starting from Rs 500), and timeline — or submit a blank brief on the Custom Dev page and chat directly with the seller inside your Dashboard.',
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
    comingSoon: false,
    cta: 'Get started free',
    description: 'Create an account, publish free or paid PKR listings, and reply to customization requests.',
    features: [
      'Browse listings & get free apps like Evora',
      'Publish software listings (requires sign-in)',
      'Real-time request chat threads & notifications',
      'Direct Firebase Auth account (Google or Email)',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For growing creators & studios',
    monthly: 5000,
    annual: 4000,
    highlight: true,
    comingSoon: true,
    cta: 'Coming soon',
    description: 'Planned seller tier once automated online checkout is enabled. Contact alrayyanazam999@gmail.com for early inquiries.',
    features: [
      'Reduced platform fee on paid orders',
      'Multi-tier license pricing management',
      'Expanded listing media storage',
      'Sales and order reporting tools',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    audience: 'For software agencies & teams',
    monthly: 13500,
    annual: 11000,
    highlight: false,
    comingSoon: true,
    cta: 'Coming soon',
    description: 'Planned tier for agencies managing larger catalogs and custom client pipelines.',
    features: [
      'Lowest planned marketplace fee',
      'Multi-seat studio collaboration',
      'Custom invoicing and payout schedules',
      'Priority listing review',
    ],
  },
];

export const COMPARISON_ROWS = [
  { label: 'Availability', starter: 'Available now', pro: 'Coming soon', business: 'Coming soon' },
  { label: 'Account sign-in', starter: 'Google & Email', pro: 'Google & Email', business: 'Google & Email' },
  { label: 'Listing creation', starter: 'Included', pro: 'Included', business: 'Included' },
  { label: 'Payment handling', starter: 'Manual via seller email', pro: 'Manual / Automated soon', business: 'Manual / Automated soon' },
  { label: 'Custom dev requests & chat', starter: 'Included', pro: 'Included', business: 'Included' },
];
