import { LicenseOption } from '../types';

export const HERO_SHOWCASE_IMAGE = '/src/assets/images/hero_softivanza_showcase_1798348830186.jpg';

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
    q: 'Is SOFTIVANZA live for payments yet?',
    a: 'Not yet. Checkout and paid billing are currently disabled while we onboard founding sellers and finalize payment processing. Free listings and custom development requests are supported once Firebase is connected.',
  },
  {
    q: 'How do I become a founding seller?',
    a: 'Create a free account with the Seller role and publish your software listing via the Upload wizard. Founding sellers are featured first as the catalog opens to early buyers.',
  },
  {
    q: 'How does software customization work?',
    a: 'Open any listing and submit a customization request describing the changes, budget, and timeline you need — or submit a blank brief on the Custom Dev page. Requests are saved directly to your account.',
  },
  {
    q: 'Do I need to pay anything to use this platform right now?',
    a: 'No. Listing software and submitting customization requests are completely free during early access. Paid seller plans are marked Coming soon.',
  },
];

export const PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    audience: 'For early buyers & founding sellers',
    monthly: 0,
    annual: 0,
    highlight: false,
    comingSoon: false,
    cta: 'Get started free',
    description: 'Create an account, publish free or paid listings during early access, and submit custom requests.',
    features: [
      'Browse and bookmark listings',
      'Publish software listings (requires sign-in)',
      'Receive and submit customization requests',
      'Direct Firebase Auth account (Google or Email)',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For growing creators & studios',
    monthly: 19,
    annual: 15,
    highlight: true,
    comingSoon: true,
    cta: 'Coming soon',
    description: 'Planned tier for active sellers once online checkout and billing go live.',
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
    monthly: 49,
    annual: 39,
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
  { label: 'Online checkout', starter: 'Coming soon', pro: 'Coming soon', business: 'Coming soon' },
  { label: 'Custom dev requests', starter: 'Included', pro: 'Included', business: 'Included' },
];
