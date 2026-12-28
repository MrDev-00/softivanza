import React, { useMemo, useState } from 'react';
import {
  Grid2x2,
  List,
  Rocket,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

const PLATFORMS = ['All', 'Web', 'Desktop', 'Mobile', 'CLI', 'Self-Hosted'];

export const MarketplaceView: React.FC = () => {
  const {
    products,
    categories,
    marketplaceCategory,
    setMarketplaceCategory,
    marketplaceSearch,
    setMarketplaceSearch,
    listingsLoading,
    listingsError,
    isBackendConfigured,
    navigate,
  } = useStore();

  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'price-asc' | 'price-desc' | 'newest'>('newest');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [mobileFilters, setMobileFilters] = useState(false);

  const publishedProducts = useMemo(
    () => products.filter((p) => p.status === 'published'),
    [products]
  );

  const filtered = useMemo(() => {
    const q = marketplaceSearch.trim().toLowerCase();
    return publishedProducts
      .filter((p) => {
        if (marketplaceCategory !== 'All' && p.category !== marketplaceCategory) return false;
        if (priceFilter === 'free' && !p.isFree) return false;
        if (priceFilter === 'paid' && p.isFree) return false;
        if (platformFilter !== 'All' && !p.platform.includes(platformFilter as any)) return false;
        if (minRating > 0 && p.rating < minRating) return false;
        if (
          q &&
          !`${p.name} ${p.tagline} ${p.category} ${p.categoryDisplay || ''} ${p.sellerName} ${p.techStack.join(' ')}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'popular') return b.downloads - a.downloads;
        return b.lastUpdated.localeCompare(a.lastUpdated);
      });
  }, [publishedProducts, marketplaceCategory, marketplaceSearch, priceFilter, platformFilter, minRating, sortBy]);

  const resetFilters = () => {
    setMarketplaceCategory('All');
    setMarketplaceSearch('');
    setPriceFilter('all');
    setPlatformFilter('All');
    setMinRating(0);
    setSortBy('newest');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Marketplace</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Browse real software listings published by creators.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('upload')}
          className="rounded-lg accent-gradient px-4 py-2 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
        >
          List your software
        </button>
      </div>

      {/* Controls Bar */}
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={marketplaceSearch}
            onChange={(e) => setMarketplaceSearch(e.target.value)}
            placeholder="Search by name, stack, or seller..."
            className="w-full rounded-xl border border-white/[0.09] bg-[#151925] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFilters((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.09] bg-[#151925] px-3 py-2 text-xs font-medium text-slate-200 lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            aria-label="Sort software"
            className="rounded-lg border border-white/[0.09] bg-[#151925] px-3 py-2 text-xs font-medium text-slate-200 focus:border-[#795BFF] focus:outline-none cursor-pointer"
          >
            <option value="newest">Recently updated</option>
            <option value="popular">Most downloaded</option>
            <option value="rating">Highest rated</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
          </select>

          <div className="flex items-center rounded-lg border border-white/[0.09] bg-[#151925] p-0.5">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-label="Grid view"
              className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                layout === 'grid' ? 'bg-[#795BFF] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid2x2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              aria-label="List view"
              className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                layout === 'list' ? 'bg-[#795BFF] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="mt-7 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className={`space-y-6 ${mobileFilters ? 'block' : 'hidden lg:block'}`}>
          <div>
            <div className="mb-2.5 text-xs font-semibold text-white">Category</div>
            <div className="space-y-1">
              {['All', ...categories].map((cat) => {
                const count =
                  cat === 'All'
                    ? publishedProducts.length
                    : publishedProducts.filter((p) => p.category === cat).length;
                const active = marketplaceCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMarketplaceCategory(cat)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#795BFF]/18 text-white font-medium'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                    }`}
                  >
                    <span className="truncate">{cat}</span>
                    <span className="font-mono text-xs opacity-70 tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/[0.07] pt-5">
            <div className="mb-2.5 text-xs font-semibold text-white">Price</div>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-[#121622] p-1">
              {[
                { id: 'all' as const, label: 'All' },
                { id: 'free' as const, label: 'Free' },
                { id: 'paid' as const, label: 'Paid' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPriceFilter(opt.id)}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    priceFilter === opt.id ? 'bg-[#795BFF] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/[0.07] pt-5">
            <div className="mb-2.5 text-xs font-semibold text-white">Platform</div>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="w-full rounded-lg border border-white/[0.09] bg-[#151925] px-3 py-2 text-xs text-slate-200 focus:border-[#795BFF] focus:outline-none cursor-pointer"
            >
              {PLATFORMS.map((pl) => (
                <option key={pl} value={pl}>{pl === 'All' ? 'All platforms' : pl}</option>
              ))}
            </select>
          </div>

          <div className="border-t border-white/[0.07] pt-5">
            <div className="mb-2.5 text-xs font-semibold text-white">Minimum rating</div>
            <div className="space-y-1.5">
              {[
                { val: 0, label: 'Any rating' },
                { val: 4.5, label: '4.5+ stars' },
                { val: 4.8, label: '4.8+ stars' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setMinRating(opt.val)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                    minRating === opt.val
                      ? 'bg-[#795BFF]/18 text-white font-medium'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                  }`}
                >
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.09] py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        </aside>

        <div>
          {listingsError && (
            <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
              {listingsError}
            </div>
          )}

          <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
            <span className="tabular-nums">
              Showing <strong className="text-white">{filtered.length}</strong> software{' '}
              {filtered.length === 1 ? 'listing' : 'listings'}
            </span>
          </div>

          {listingsLoading ? (
            <div className={layout === 'grid' ? 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-4'}>
              {[1, 2, 3].map((n) => (
                <div key={n} className="surface-card overflow-hidden rounded-xl">
                  <div className="aspect-[4/3] w-full skeleton-shimmer" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                    <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                    <div className="h-3 w-full rounded skeleton-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          ) : publishedProducts.length === 0 ? (
            <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#795BFF]/30 bg-[#795BFF]/10 text-[#9B87FF]">
                <Rocket className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-white">
                No listings yet — be the first seller
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                {isBackendConfigured
                  ? 'No software has been published to Firestore yet. Sign in and publish the first listing.'
                  : 'Backend not connected yet. Add your VITE_FIREBASE_* keys in .env to load live listings from Firestore.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('upload')}
                  className="rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Upload software
                </button>
                <button
                  type="button"
                  onClick={() => navigate('custom')}
                  className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.05] cursor-pointer"
                >
                  Request custom build
                </button>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
              <Search className="h-8 w-8 text-slate-500" />
              <h3 className="mt-4 text-base font-semibold text-white">No listings match those filters</h3>
              <p className="mt-1.5 max-w-sm text-sm text-slate-400">
                Try clearing a filter or submit a custom request to have it built for your team.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.05] cursor-pointer"
                >
                  Clear filters
                </button>
                <button
                  type="button"
                  onClick={() => navigate('custom')}
                  className="rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Request custom build
                </button>
              </div>
            </div>
          ) : (
            <div className={layout === 'grid' ? 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-4'}>
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} layout={layout} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
