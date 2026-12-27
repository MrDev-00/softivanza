import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Download,
  ExternalLink,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Wrench,
} from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { getLicensePrice, useStore } from '../context/StoreContext';
import { LICENSE_OPTIONS } from '../data/mockData';

export const ProductDetailView: React.FC = () => {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    setCartOpen,
    toggleWishlist,
    wishlist,
    reviews,
    addReview,
    addCustomRequest,
    downloadProduct,
    pushToast,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) || products[0];
  const [selectedLicense, setSelectedLicense] = useState<'standard' | 'team' | 'extended'>('standard');
  const [activeSlide, setActiveSlide] = useState<number>(0);

  // Customization form
  const [customChanges, setCustomChanges] = useState('');
  const [customBudget, setCustomBudget] = useState('$1,000 – $2,500');
  const [customTimeline, setCustomTimeline] = useState('1–2 weeks');
  const [customSubmittedId, setCustomSubmittedId] = useState<string | null>(null);

  // Review form
  const [revRating, setRevRating] = useState<number>(5);
  const [revComment, setRevComment] = useState('');

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product?.id),
    [reviews, product?.id]
  );

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-xl font-semibold text-white">Product not found</h2>
        <button
          type="button"
          onClick={() => navigate('marketplace')}
          className="mt-4 rounded-lg accent-gradient px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const price = getLicensePrice(product.price, selectedLicense);

  const handleBuyNow = () => {
    if (product.isFree) {
      downloadProduct(product);
    } else {
      addToCart(product.id, selectedLicense);
      setCartOpen(true);
    }
  };

  const handleRequestCustomization = (e: React.FormEvent) => {
    e.preventDefault();
    if (customChanges.trim().length < 12) {
      pushToast('error', 'Describe your changes', 'Please add at least a short sentence on what you want customized.');
      return;
    }
    const req = addCustomRequest({
      type: 'customize',
      productId: product.id,
      productName: product.name,
      sellerId: product.sellerId,
      title: `Customize ${product.name}`,
      description: customChanges.trim(),
      budget: customBudget,
      timeline: customTimeline,
      integrations: product.techStack.slice(0, 2),
    });
    setCustomSubmittedId(req.id);
    setCustomChanges('');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (revComment.trim().length < 6) {
      pushToast('error', 'Add a short review comment');
      return;
    }
    addReview(product.id, revRating, revComment);
    setRevComment('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <button
        type="button"
        onClick={() => navigate('marketplace')}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </button>

      {/* Main Split */}
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Left: Gallery + Details + Reviews + Custom Form */}
        <div className="space-y-10 lg:col-span-8">
          {/* Header */}
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
              <span className="font-medium text-[#B8AAFF]">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>Version {product.version}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {product.lastUpdated}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-amber-400 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-base text-slate-400">{product.tagline}</p>
          </div>

          {/* Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D101B]">
              {activeSlide === 0 ? (
                <ProductVisual product={product} className="h-full w-full" />
              ) : activeSlide === 1 ? (
                <div className="flex h-full w-full flex-col justify-center bg-[#0C0F1A] p-8">
                  <div className="text-xs font-medium text-[#9B87FF]">Architecture &amp; Stack</div>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {product.techStack.map((tech) => (
                      <div
                        key={tech}
                        className="rounded-xl border border-white/[0.08] bg-[#151925] p-4 font-mono text-sm text-white"
                      >
                        {tech}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-full w-full flex-col justify-center bg-[#0C0F1A] p-8">
                  <div className="text-xs font-medium text-emerald-400">Included Feature Modules</div>
                  <ul className="mt-4 space-y-2.5">
                    {product.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { idx: 0, label: 'Interface Preview' },
                { idx: 1, label: 'Tech Architecture' },
                { idx: 2, label: 'Included Modules' },
              ].map((slide) => (
                <button
                  key={slide.idx}
                  type="button"
                  onClick={() => setActiveSlide(slide.idx)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    activeSlide === slide.idx
                      ? 'border-[#795BFF] bg-[#795BFF]/15 text-white'
                      : 'border-white/[0.08] bg-[#151925] text-slate-400 hover:text-white'
                  }`}
                >
                  {slide.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <section className="space-y-4 border-t border-white/[0.07] pt-8">
            <h2 className="text-xl font-semibold text-white">Overview</h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              {product.description}
            </p>
          </section>

          {/* Features & Tech Stack */}
          <section className="grid gap-8 border-t border-white/[0.07] pt-8 sm:grid-cols-2">
            <div>
              <h2 className="text-lg font-semibold text-white">Key features</h2>
              <ul className="mt-4 space-y-3">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Tech stack &amp; platforms</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {product.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/[0.08] bg-[#151925] px-3 py-1.5 font-mono text-xs text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="mt-5 text-xs text-slate-400">
                Supported platforms: <span className="text-slate-200">{product.platform.join(' · ')}</span>
              </div>
            </div>
          </section>

          {/* Prominent Request Customization Form */}
          <section
            id="customize"
            className="surface-card rounded-2xl border-[#795BFF]/30 bg-gradient-to-br from-[#151925] to-[#121327] p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#B8AAFF]">
                  <Wrench className="h-4 w-4" />
                  Tailor this software to your business
                </div>
                <h2 className="mt-1.5 text-xl font-bold text-white">
                  Request Customization for {product.name}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Typical turnaround by {product.sellerName}: {product.avgCustomDays}
                </p>
              </div>
            </div>

            {customSubmittedId ? (
              <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <div className="text-sm font-semibold text-emerald-300">
                  Customization request {customSubmittedId} created
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  {product.sellerName} has received your request. Switch to the Seller role in the navbar to send a proposal right away, or track it in your Buyer Dashboard.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('dashboard')}
                    className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-[#090B12] hover:bg-emerald-400 cursor-pointer"
                  >
                    View in Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomSubmittedId(null)}
                    className="rounded-lg border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/[0.06] cursor-pointer"
                  >
                    Submit another change
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequestCustomization} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    What changes or integrations do you need?
                  </label>
                  <textarea
                    rows={3}
                    value={customChanges}
                    onChange={(e) => setCustomChanges(e.target.value)}
                    placeholder="e.g. Add Okta SSO, rebrand with our colors, integrate HubSpot CRM webhooks..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0D1019] p-3 text-sm text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">Estimated budget</label>
                    <select
                      value={customBudget}
                      onChange={(e) => setCustomBudget(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#0D1019] px-3 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                    >
                      <option>$500 – $1,000</option>
                      <option>$1,000 – $2,500</option>
                      <option>$2,500 – $5,000</option>
                      <option>$5,000+</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">Target timeline</label>
                    <select
                      value={customTimeline}
                      onChange={(e) => setCustomTimeline(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#0D1019] px-3 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                    >
                      <option>3–5 days</option>
                      <option>1–2 weeks</option>
                      <option>2–4 weeks</option>
                      <option>Flexible</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl accent-gradient px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
                >
                  <Wrench className="h-4 w-4" />
                  Send Customization Request
                </button>
              </form>
            )}
          </section>

          {/* Reviews */}
          <section className="space-y-6 border-t border-white/[0.07] pt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                Reviews ({productReviews.length})
              </h2>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 tabular-nums">
                <Star className="h-4 w-4 fill-amber-400" />
                {product.rating.toFixed(1)} average
              </span>
            </div>

            <form onSubmit={handleSubmitReview} className="surface-card rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Write a review</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRevRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="cursor-pointer"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= revRating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share how this software helped your team..."
                  className="flex-1 rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
                >
                  Post
                </button>
              </div>
            </form>

            {productReviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first to share feedback.</p>
            ) : (
              <div className="space-y-4">
                {productReviews.map((rev) => (
                  <div key={rev.id} className="surface-card rounded-xl p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white">{rev.authorName}</div>
                        <div className="text-xs text-slate-400">{rev.authorRole} · {rev.date}</div>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Sticky Purchase Module & Seller Card */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="lg:sticky lg:top-24 space-y-5">
            <div className="surface-card rounded-2xl p-6">
              <div className="flex items-baseline justify-between">
                {product.isFree ? (
                  <div>
                    <div className="font-mono text-3xl font-bold text-emerald-400">FREE</div>
                    <div className="text-xs text-slate-400">Open download &amp; source access</div>
                  </div>
                ) : (
                  <div>
                    <div className="font-mono text-3xl font-bold text-white tabular-nums">${price}</div>
                    <div className="text-xs text-slate-400 capitalize">{selectedLicense} commercial license</div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'border-rose-400/40 bg-rose-500/15 text-rose-400'
                      : 'border-white/[0.09] bg-[#0D1019] text-slate-400 hover:text-white'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-400' : ''}`} />
                </button>
              </div>

              {/* License Options */}
              {!product.isFree && (
                <div className="mt-5 space-y-2">
                  <div className="text-xs font-medium text-slate-300">Select license</div>
                  {LICENSE_OPTIONS.map((opt) => {
                    const tierPrice = getLicensePrice(product.price, opt.id);
                    const active = selectedLicense === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedLicense(opt.id)}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#795BFF] bg-[#795BFF]/12'
                            : 'border-white/[0.07] bg-[#0D1019] hover:border-white/20'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-white">{opt.name}</div>
                          <div className="mt-0.5 text-[11px] leading-snug text-slate-400">{opt.description}</div>
                        </div>
                        <span className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
                          ${tierPrice}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all cursor-pointer ${
                    product.isFree
                      ? 'bg-emerald-500 text-[#090B12] hover:bg-emerald-400'
                      : 'accent-gradient text-white shadow-[0_0_24px_rgba(121,91,255,0.3)] hover:opacity-90'
                  }`}
                >
                  {product.isFree ? (
                    <>
                      <Download className="h-4 w-4" />
                      Download Free Package
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Buy Now — ${price}
                    </>
                  )}
                </button>

                {!product.isFree && (
                  <button
                    type="button"
                    onClick={() => addToCart(product.id, selectedLicense)}
                    className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] py-2.5 text-sm font-medium text-white hover:bg-white/[0.07] cursor-pointer"
                  >
                    Add to Cart
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    pushToast('info', 'Opening live demo preview', `Simulated preview for ${product.name}`);
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                >
                  Live preview
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-5 space-y-2 border-t border-white/[0.07] pt-4 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Download className="h-3.5 w-3.5" /> Downloads
                  </span>
                  <span className="font-mono text-white tabular-nums">{product.downloads.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Custom turnaround
                  </span>
                  <span className="text-white">{product.avgCustomDays}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Source verification
                  </span>
                  <span className="text-emerald-400">Verified</span>
                </div>
              </div>
            </div>

            {/* Seller Card */}
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl accent-gradient text-sm font-bold text-white">
                  {product.sellerName.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{product.sellerName}</div>
                  <div className="text-xs text-slate-400">
                    {product.sellerTitle} · <span className="text-amber-400">★ {product.sellerRating}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('custom', { customProductId: product.id })}
                className="mt-4 w-full rounded-lg border border-white/[0.1] bg-[#0D1019] py-2 text-xs font-medium text-slate-200 hover:border-[#795BFF]/60 hover:text-white cursor-pointer"
              >
                Message / Request Custom Build
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
