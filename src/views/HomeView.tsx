import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Briefcase,
  ChevronDown,
  Code2,
  Cpu,
  GitBranch,
  Layers,
  LayoutGrid,
  RefreshCw,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import {
  AUTOMATIC_UPDATES_COPY,
  buildContactMailto,
  CONTACT_EMAIL,
  HERO_SHOWCASE_IMAGE,
  HOME_FAQS,
} from '../data/catalog';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  AI: <Bot className="h-5 w-5" />,
  Business: <Briefcase className="h-5 w-5" />,
  'Developer Tools': <Code2 className="h-5 w-5" />,
  Automation: <Cpu className="h-5 w-5" />,
  'E-commerce': <ShoppingCart className="h-5 w-5" />,
  Productivity: <LayoutGrid className="h-5 w-5" />,
  Mobile: <Smartphone className="h-5 w-5" />,
  SaaS: <Layers className="h-5 w-5" />,
};

export const HomeView: React.FC = () => {
  const { products, categories, navigate, currentUser, setAuthModalOpen, listingsLoading } = useStore();
  const [heroQuery, setHeroQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showcaseTab, setShowcaseTab] = useState<'all' | 'free' | 'paid'>('all');

  const liveProducts = useMemo(
    () => products.filter((p) => p.status === 'published'),
    [products]
  );

  const uniqueCreators = useMemo(
    () => new Set(liveProducts.map((p) => p.sellerId)).size,
    [liveProducts]
  );

  const totalDownloads = useMemo(
    () => liveProducts.reduce((sum, p) => sum + p.downloads, 0),
    [liveProducts]
  );

  const activeShowcase = useMemo(() => {
    const filtered =
      showcaseTab === 'free'
        ? liveProducts.filter((p) => p.isFree)
        : showcaseTab === 'paid'
        ? liveProducts.filter((p) => !p.isFree)
        : liveProducts;
    return filtered.slice(0, 3);
  }, [liveProducts, showcaseTab]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('marketplace', { search: heroQuery, category: 'All' });
  };

  return (
    <div className="hero-glow">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[56px] lg:leading-[1.06] accent-gradient-text">
              Buy ready-made software. Customize it to fit.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              A marketplace where independent developers list ready-made software and buyers request tailored customizations directly from the creator.
            </p>

            {/* Hero Search */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search listings by name, stack, or category..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#151925] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl accent-gradient px-6 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(121,91,255,0.32)] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                Explore
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick actions */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <button
                type="button"
                onClick={() => navigate('custom')}
                className="text-slate-300 underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-[#9B87FF] transition-colors cursor-pointer"
              >
                Request custom software
              </button>
              <span className="text-slate-700" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigate('upload')}
                className="text-slate-300 underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-[#9B87FF] transition-colors cursor-pointer"
              >
                List your software
              </button>
            </div>
          </div>

          {/* Hero Showcase Visual */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D101B] shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
              <img
                src={HERO_SHOWCASE_IMAGE}
                alt="SOFTIVANZA dark-mode layered software interfaces showcase"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B12]/70 via-transparent to-[#090B12]/10" />
            </div>
          </div>
        </div>

        {/* Live Stats Computed Strictly from Real Data */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/[0.07] pt-8 sm:grid-cols-3">
          {[
            { label: 'Published listings', value: liveProducts.length.toLocaleString() },
            { label: 'Active sellers', value: uniqueCreators.toLocaleString() },
            { label: 'Recorded downloads', value: totalDownloads.toLocaleString() },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="font-display text-2xl font-bold text-white tabular-nums sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-slate-400 sm:text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Grid (counts computed live) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Browse by category
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Counts reflect live listings published on SOFTIVANZA.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('marketplace', { category: 'All' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B8AAFF] hover:text-white transition-colors cursor-pointer"
          >
            View marketplace
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {categories.map((cat) => {
            const count = liveProducts.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => navigate('marketplace', { category: cat, search: '' })}
                className="surface-card-interactive group flex items-center gap-3.5 rounded-xl p-4 text-left cursor-pointer"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#795BFF]/12 text-[#9B87FF] transition-colors group-hover:bg-[#795BFF] group-hover:text-white">
                  {CATEGORY_ICONS[cat] || <Layers className="h-5 w-5" />}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">{cat}</div>
                  <div className="text-xs text-slate-400 tabular-nums">
                    {count} {count === 1 ? 'listing' : 'listings'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Catalog Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Latest software
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Real listings published directly by creators.
            </p>
          </div>

          <div
            className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#121622] p-1"
            role="tablist"
            aria-label="Filter latest software"
          >
            {[
              { id: 'all' as const, label: 'All' },
              { id: 'free' as const, label: 'Free' },
              { id: 'paid' as const, label: 'Paid' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={showcaseTab === tab.id}
                onClick={() => setShowcaseTab(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  showcaseTab === tab.id
                    ? 'bg-[#795BFF] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {listingsLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="surface-card overflow-hidden rounded-xl">
                <div className="aspect-[4/3] w-full skeleton-shimmer" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                  <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : activeShowcase.length === 0 ? (
          <div className="surface-card mt-8 flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#795BFF]/30 bg-[#795BFF]/10 text-[#9B87FF]">
              <Rocket className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">
              No listings yet — be the first seller
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              Our catalog is just opening for early access. Publish your first free or paid software listing to appear here immediately once Firebase is connected.
            </p>
            <button
              type="button"
              onClick={() => navigate('upload')}
              className="mt-6 inline-flex items-center gap-2 rounded-xl accent-gradient px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
            >
              Upload the first listing
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activeShowcase.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* How Customization Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="surface-card rounded-2xl p-8 sm:p-10 lg:p-12">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              How customization works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
              Pick a ready-made codebase or submit a new brief so developers can adapt features, integrations, and branding to your exact requirements.
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              {
                num: '01',
                icon: <Search className="h-5 w-5 text-[#9B87FF]" />,
                title: 'Pick a foundation',
                desc: 'Choose a published listing — or start with a blank brief on the Custom Dev page.',
              },
              {
                num: '02',
                icon: <Wrench className="h-5 w-5 text-[#9B87FF]" />,
                title: 'Request exact changes',
                desc: 'Describe integrations, auth, branding, budget, and timeline in a structured request saved to your account.',
              },
              {
                num: '03',
                icon: <Sparkles className="h-5 w-5 text-emerald-400" />,
                title: 'Coordinate with creators',
                desc: 'Reply directly in your Dashboard chat thread and arrange manual payment with the seller.',
              },
            ].map((step) => (
              <div key={step.num} className="flex flex-col border-t border-white/[0.08] pt-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-[#9B87FF]">{step.num}</span>
                  {step.icon}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Automatic Update Checks Feature Description */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="surface-card rounded-2xl p-8 sm:p-10 lg:p-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-medium text-[#B8AAFF]">GitHub Releases integration</div>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {AUTOMATIC_UPDATES_COPY.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
                {AUTOMATIC_UPDATES_COPY.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('upload')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#0D1019] px-4 py-2 text-xs font-medium text-slate-200 hover:border-[#795BFF]/60 hover:text-white cursor-pointer"
            >
              Link a GitHub repo
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {AUTOMATIC_UPDATES_COPY.steps.map((item, idx) => {
              const icons = [
                <GitBranch key="git" className="h-5 w-5 text-[#9B87FF]" />,
                <RefreshCw key="ref" className="h-5 w-5 text-[#9B87FF]" />,
                <ShieldCheck key="shield" className="h-5 w-5 text-emerald-400" />,
              ];
              return (
                <div key={item.title} className="flex flex-col border-t border-white/[0.08] pt-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[#9B87FF]">0{idx + 1}</span>
                    {icons[idx]}
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Founding Sellers / Early Access (replaces fake testimonials) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="surface-card rounded-2xl border-[#795BFF]/30 bg-gradient-to-br from-[#151925] to-[#131229] p-8 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="text-xs font-medium text-[#B8AAFF]">Early access</div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Founding sellers wanted
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                SOFTIVANZA is building its catalog honestly from zero — no fabricated reviews, no fake download counts. Start with our free first-party wellness app Evora, list your own free or paid PKR software, or contact us directly at{' '}
                <a
                  href={buildContactMailto('SOFTIVANZA Founding Seller Inquiry')}
                  className="font-medium text-[#B8AAFF] underline underline-offset-2 hover:text-white"
                >
                  {CONTACT_EMAIL}
                </a>.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <button
                type="button"
                onClick={() => (currentUser ? navigate('upload') : setAuthModalOpen(true))}
                className="inline-flex items-center gap-2 rounded-xl accent-gradient px-5 py-3 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
              >
                {currentUser ? 'Publish software' : 'Join early access'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('custom')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] px-5 py-3 text-sm font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                Request custom build
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Frequently asked questions
        </h2>
        <div className="mt-8 divide-y divide-white/[0.07] rounded-2xl border border-white/[0.07] bg-[#151925]">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                >
                  <span className="text-sm font-medium text-white sm:text-[15px]">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#9B87FF]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-slate-400 animate-fade-up">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
