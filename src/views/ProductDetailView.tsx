import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Download,
  ExternalLink,
  GitBranch,
  Heart,
  History,
  Mail,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { ManualPaymentBox } from '../components/ManualPaymentBox';
import { ProductVisual } from '../components/ProductVisual';
import { UpdatePromptBanner } from '../components/UpdatePromptBanner';
import { getLicensePrice, useStore } from '../context/StoreContext';
import {
  AUTOMATIC_UPDATES_COPY,
  buildContactMailto,
  CONTACT_EMAIL,
  formatPKR,
  LICENSE_OPTIONS,
  PKR_BUDGET_OPTIONS,
} from '../data/catalog';
import { formatVersionDisplay } from '../lib/githubUpdates';

export const ProductDetailView: React.FC = () => {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    setCartOpen,
    toggleWishlist,
    wishlist,
    addCustomRequest,
    downloadListing,
    pushToast,
    currentUser,
    setAuthModalOpen,
    isBackendConfigured,
    checkListingForUpdates,
    checkingUpdateIds,
    updateCheckResults,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId);
  const [selectedLicense, setSelectedLicense] = useState<'standard' | 'team' | 'extended'>('standard');
  const [activeSlide, setActiveSlide] = useState<number>(0);

  // Customization form (PKR budgets only)
  const [customChanges, setCustomChanges] = useState('');
  const [customBudget, setCustomBudget] = useState(PKR_BUDGET_OPTIONS[0]);
  const [customTimeline, setCustomTimeline] = useState('1–2 weeks');
  const [customSubmitting, setCustomSubmitting] = useState(false);
  const [customSubmittedId, setCustomSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    setActiveSlide(0);
    setCustomSubmittedId(null);
    setCustomBudget(PKR_BUDGET_OPTIONS[0]);
  }, [selectedProductId]);

  // Auto-check GitHub releases (throttled max once per 6 hours) when a listing has a GitHub repo
  useEffect(() => {
    if (!product || !product.githubRepoUrl) return;
    checkListingForUpdates(product, false).catch(() => {
      // Non-fatal
    });
  }, [product?.id, product?.githubRepoUrl, checkListingForUpdates]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-xl font-semibold text-white">Listing not found</h2>
        <p className="mt-2 text-sm text-slate-400">
          This listing may have been removed or has not been loaded from Firestore yet. Need help? Contact{' '}
          <a href={buildContactMailto('SOFTIVANZA Listing Help')} className="text-[#B8AAFF] underline">
            {CONTACT_EMAIL}
          </a>.
        </p>
        <button
          type="button"
          onClick={() => navigate('marketplace')}
          className="mt-5 rounded-lg accent-gradient px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const price = getLicensePrice(product.price, selectedLicense);
  const categoryLabel = product.categoryDisplay || product.category;
  const currentVersionLabel = formatVersionDisplay(product.currentVersion || product.version);
  const isCheckingUpdates = Boolean(checkingUpdateIds[product.id]);
  const lastCheckResult = updateCheckResults[product.id];

  const paymentMailto = buildContactMailto(
    `SOFTIVANZA Payment Details — ${product.name}`,
    `Hello,\n\nI would like to request manual payment details for ${product.name}${
      product.isFree ? ' (Free / Customization)' : ` (${selectedLicense} license: ${formatPKR(price)})`
    }.`
  );

  const customizationMailto = buildContactMailto(
    `Customization Inquiry — ${product.name}`,
    `Hello,\n\nI am interested in customizing ${product.name} (${
      product.customizationPrice ? `Customization starting at ${formatPKR(product.customizationPrice)}` : 'PKR scope'
    }).`
  );

  const aiIntegrationMailto = buildContactMailto(
    `${product.name} AI Integration Inquiry`,
    `Hello,\n\nI would like pricing and details for AI integration on ${product.name}.`
  );

  const getFreeBuiltInMailto = buildContactMailto(
    `Get ${product.name} (Free)`,
    `Hello SOFTIVANZA team,\n\nPlease share access details for ${product.name} (Free — Rs 0).`
  );

  const handlePrimaryAction = () => {
    if (product.isFree) {
      downloadListing(product);
    } else {
      addToCart(product.id, selectedLicense);
      setCartOpen(true);
    }
  };

  const handleManualUpdateCheck = async () => {
    const res = await checkListingForUpdates(product, true);
    if (!res) return;
    if (res.ok) {
      pushToast(
        res.updateAvailable ? 'info' : 'success',
        res.updateAvailable ? 'Update available on GitHub' : 'Up to date',
        res.message
      );
    } else {
      pushToast('error', 'Update check notice', res.message);
    }
  };

  const handleRequestCustomization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBackendConfigured) {
      pushToast(
        'error',
        'Backend not connected yet',
        `Configure Firebase in .env or email ${CONTACT_EMAIL} directly.`
      );
      return;
    }
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (customChanges.trim().length < 10) {
      pushToast('error', 'Describe your changes', 'Please add at least 10 characters describing your customization.');
      return;
    }
    setCustomSubmitting(true);
    try {
      const req = await addCustomRequest({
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
    } catch (err) {
      pushToast('error', 'Could not save request', err instanceof Error ? err.message : undefined);
    } finally {
      setCustomSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <button
        type="button"
        onClick={() => navigate('marketplace')}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </button>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
              <span className="font-medium text-[#B8AAFF]">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{currentVersionLabel}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {product.lastUpdated}</span>
              {product.reviewCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-amber-400 tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    {product.rating.toFixed(1)} ({product.reviewCount})
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-base text-slate-400">{product.tagline}</p>
          </div>

          {/* Update Prompt Banner (only shown when a real GitHub repo has a newer version and is not dismissed) */}
          <UpdatePromptBanner product={product} />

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

          <section className="space-y-4 border-t border-white/[0.07] pt-8">
            <h2 className="text-xl font-semibold text-white">Overview</h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-[15px] whitespace-pre-line">
              {product.description}
            </p>
          </section>

          {(product.customizationPrice !== undefined || product.aiIntegrationNote) && (
            <section className="grid gap-4 border-t border-white/[0.07] pt-8 sm:grid-cols-2">
              {product.customizationPrice !== undefined && (
                <div className="surface-card rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                    <Wrench className="h-4 w-4" />
                    Customization option
                  </div>
                  <div className="mt-2 font-mono text-xl font-bold text-white">
                    Customization: {formatPKR(product.customizationPrice)}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    Request branding, custom screens, or workflow tweaks via the form below or email{' '}
                    <a href={customizationMailto} className="text-[#B8AAFF] underline">
                      {CONTACT_EMAIL}
                    </a>.
                  </p>
                </div>
              )}
              {product.aiIntegrationNote && (
                <div className="surface-card rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#B8AAFF]">
                    <Sparkles className="h-4 w-4" />
                    Optional Add-on
                  </div>
                  <div className="mt-2 text-base font-bold text-white">
                    {product.aiIntegrationNote}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    Want AI meal insights or workout suggestions added?{' '}
                    <a href={aiIntegrationMailto} className="text-[#B8AAFF] underline">
                      Email {CONTACT_EMAIL}
                    </a>{' '}
                    to discuss scope and PKR pricing.
                  </p>
                </div>
              )}
            </section>
          )}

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

          {/* Release Status, Version History & Automatic Update Checks Explanation */}
          <section className="space-y-5 border-t border-white/[0.07] pt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  Releases &amp; {AUTOMATIC_UPDATES_COPY.title.toLowerCase()}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {AUTOMATIC_UPDATES_COPY.subtitle}
                </p>
              </div>
              {product.githubRepoUrl && (
                <button
                  type="button"
                  disabled={isCheckingUpdates}
                  onClick={handleManualUpdateCheck}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#151925] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#795BFF]/60 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isCheckingUpdates ? 'animate-spin' : ''}`} />
                  {isCheckingUpdates ? 'Checking GitHub…' : 'Check for updates'}
                </button>
              )}
            </div>

            {product.githubRepoUrl ? (
              <div className="surface-card rounded-xl p-5 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <GitBranch className="h-3.5 w-3.5 text-[#9B87FF]" />
                    Source repository:
                  </span>
                  <a
                    href={product.githubRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[#B8AAFF] hover:text-white underline"
                  >
                    {product.githubRepoUrl.replace('https://github.com/', '')}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-slate-400">
                  <span>Current listing version</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {currentVersionLabel}
                  </span>
                </div>
                {product.latestVersion && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-400">
                    <span>Latest detected GitHub release</span>
                    <span className="font-mono text-slate-200 tabular-nums">
                      {formatVersionDisplay(product.latestVersion)}
                      {product.latestReleaseDate ? ` (${product.latestReleaseDate})` : ''}
                    </span>
                  </div>
                )}
                {product.lastUpdateCheckAt && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500">
                    <span>Last checked</span>
                    <span className="font-mono tabular-nums">
                      {new Date(product.lastUpdateCheckAt).toLocaleString()}
                    </span>
                  </div>
                )}
                {lastCheckResult && (
                  <div
                    className={`rounded-lg border px-3 py-2 text-xs ${
                      lastCheckResult.ok
                        ? 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-200'
                        : 'border-amber-500/25 bg-amber-500/[0.06] text-amber-200'
                    }`}
                  >
                    {lastCheckResult.message}
                  </div>
                )}
              </div>
            ) : (
              <div className="surface-card rounded-xl p-5 text-xs leading-relaxed text-slate-400">
                <p>
                  No GitHub repository is linked for automated release checks on this listing yet. Current version:{' '}
                  <span className="font-mono text-white">{currentVersionLabel}</span>.
                </p>
              </div>
            )}

            {/* How automatic update checks work */}
            <div className="grid gap-3 sm:grid-cols-3">
              {AUTOMATIC_UPDATES_COPY.steps.map((step, i) => (
                <div
                  key={step.title}
                  className="rounded-xl border border-white/[0.07] bg-[#0D1019] p-4"
                >
                  <div className="font-mono text-[11px] text-[#9B87FF]">0{i + 1}</div>
                  <div className="mt-1 text-xs font-semibold text-white">{step.title}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            {product.versionHistory && product.versionHistory.length > 0 && (
              <div className="surface-card rounded-xl p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <History className="h-3.5 w-3.5 text-[#9B87FF]" />
                  Version history
                </div>
                <div className="mt-3 divide-y divide-white/[0.06]">
                  {product.versionHistory.map((entry, idx) => (
                    <div key={`${entry.version}-${idx}`} className="py-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {formatVersionDisplay(entry.version)}
                          {entry.replacedVersion && (
                            <span className="ml-2 font-normal text-slate-400">
                              (replaced {formatVersionDisplay(entry.replacedVersion)})
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums">{entry.date}</span>
                      </div>
                      {entry.notes && (
                        <p className="mt-1 text-slate-400 whitespace-pre-line">{entry.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Request Customization Form (PKR budgets) */}
          <section
            id="customize"
            className="surface-card rounded-2xl border-[#795BFF]/30 bg-gradient-to-br from-[#151925] to-[#121327] p-6 sm:p-8"
          >
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#B8AAFF]">
                <Wrench className="h-4 w-4" />
                Tailor this software to your needs
              </div>
              <h2 className="mt-1.5 text-xl font-bold text-white">
                Request Customization for {product.name}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Estimated turnaround: {product.avgCustomDays}
                {product.customizationPrice !== undefined
                  ? ` · Starting customization: ${formatPKR(product.customizationPrice)}`
                  : ''}
              </p>
            </div>

            {customSubmittedId ? (
              <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <div className="text-sm font-semibold text-emerald-300">
                  Request saved ({customSubmittedId.slice(0, 8)})
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Your customization request is stored in Firestore. Reply in the thread from your Dashboard or contact{' '}
                  <a href={customizationMailto} className="underline text-[#B8AAFF]">
                    {CONTACT_EMAIL}
                  </a>.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('dashboard')}
                    className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-[#090B12] hover:bg-emerald-400 cursor-pointer"
                  >
                    Open Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomSubmittedId(null)}
                    className="rounded-lg border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/[0.06] cursor-pointer"
                  >
                    Submit another request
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
                    placeholder="Describe features, branding, auth, or third-party integrations..."
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0D1019] p-3 text-sm text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">Estimated budget (PKR)</label>
                    <select
                      value={customBudget}
                      onChange={(e) => setCustomBudget(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#0D1019] px-3 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                    >
                      {PKR_BUDGET_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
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
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={customSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl accent-gradient px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    <Wrench className="h-4 w-4" />
                    {customSubmitting ? 'Sending...' : currentUser ? 'Send Customization Request' : 'Sign in to Request'}
                  </button>
                  <a
                    href={customizationMailto}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8AAFF] hover:text-white"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Or email {CONTACT_EMAIL}
                  </a>
                </div>
              </form>
            )}
          </section>

          {/* Honest Empty Reviews Section */}
          <section className="space-y-4 border-t border-white/[0.07] pt-8">
            <h2 className="text-xl font-semibold text-white">Reviews</h2>
            <div className="surface-card rounded-xl p-6 text-sm text-slate-400">
              No reviews yet. Questions before requesting? Contact{' '}
              <a href={paymentMailto} className="text-[#B8AAFF] underline">
                {CONTACT_EMAIL}
              </a>.
            </div>
          </section>
        </div>

        {/* Sticky Purchase Panel */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="lg:sticky lg:top-24 space-y-5">
            <div className="surface-card rounded-2xl p-6">
              <div className="flex items-baseline justify-between">
                {product.isFree ? (
                  <div>
                    <div className="font-mono text-3xl font-bold text-emerald-400">FREE</div>
                    <div className="text-xs text-slate-400">
                      {product.isBuiltIn ? 'Completely free (Rs 0)' : 'Free listing (Rs 0)'}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="font-mono text-3xl font-bold text-white tabular-nums">
                      {formatPKR(price)}
                    </div>
                    <div className="text-xs text-slate-400 capitalize">{selectedLicense} license (PKR)</div>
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
                          {formatPKR(tierPrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-5 space-y-3">
                {product.isBuiltIn ? (
                  <a
                    href={getFreeBuiltInMailto}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-[#090B12] transition-all hover:bg-emerald-400"
                  >
                    <Mail className="h-4 w-4" />
                    Get {product.name} Free via Email
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all cursor-pointer ${
                      product.isFree
                        ? 'bg-emerald-500 text-[#090B12] hover:bg-emerald-400'
                        : 'accent-gradient text-white shadow-[0_0_24px_rgba(121,91,255,0.3)] hover:opacity-90'
                    }`}
                  >
                    {product.isFree ? (
                      <>
                        <Download className="h-4 w-4" />
                        Open Free Link
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        Save to Cart — {formatPKR(price)}
                      </>
                    )}
                  </button>
                )}

                <ManualPaymentBox
                  compact
                  title={product.isFree ? 'For paid customization (PKR)' : 'Manual payment steps (PKR)'}
                  subject={`SOFTIVANZA Payment Details — ${product.name}`}
                  body={`Hello,\n\nI would like to request manual payment details for ${product.name}.`}
                />

                {product.demoUrl && (
                  <a
                    href={product.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-slate-400 hover:text-white"
                  >
                    Visit external link
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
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
                {product.customizationPrice !== undefined && (
                  <div className="flex items-center justify-between">
                    <span>Customization</span>
                    <span className="font-mono text-white">{formatPKR(product.customizationPrice)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Payment
                  </span>
                  <span className="text-slate-300">Manual (5-step flow)</span>
                </div>
              </div>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl accent-gradient text-sm font-bold text-white">
                  {product.sellerName
                    .split(' ')
                    .filter(Boolean)
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{product.sellerName}</div>
                  <div className="text-xs text-slate-400">{product.sellerTitle || 'Creator'}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('custom', { customProductId: product.id })}
                className="mt-4 w-full rounded-lg border border-white/[0.1] bg-[#0D1019] py-2 text-xs font-medium text-slate-200 hover:border-[#795BFF]/60 hover:text-white cursor-pointer"
              >
                Request Custom Build
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
