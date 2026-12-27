import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Rocket } from 'lucide-react';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { VisualPreset } from '../types';

const STEPS = ['Basic info', 'Technical', 'Pricing', 'Visual', 'Review'];

const PRESET_OPTIONS: { id: VisualPreset; label: string }[] = [
  { id: 'ai-copilot', label: 'AI Workflow Graph' },
  { id: 'analytics-board', label: 'Analytics Heatmap' },
  { id: 'kanban-flow', label: 'Kanban Workspace' },
  { id: 'docs-wiki', label: 'Docs & Wiki' },
  { id: 'billing-portal', label: 'Billing Engine' },
  { id: 'mobile-fintech', label: 'Mobile App Frame' },
  { id: 'security-vault', label: 'CLI & Security' },
  { id: 'support-desk', label: 'Support Inbox' },
];

const PLATFORM_OPTIONS = ['Web', 'Desktop', 'Mobile', 'CLI', 'Self-Hosted'] as const;

export const UploadSoftwareView: React.FC = () => {
  const { categories, addProduct, navigate, pushToast, switchRole } = useStore();
  const [step, setStep] = useState(0);

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState(categories[0] || 'SaaS');
  const [description, setDescription] = useState('');

  const [version, setVersion] = useState('1.0.0');
  const [techInput, setTechInput] = useState('React, TypeScript, Node.js, PostgreSQL');
  const [featuresInput, setFeaturesInput] = useState(
    'Role-based access control\nClean modular TypeScript codebase\nDocker deployment ready'
  );
  const [platforms, setPlatforms] = useState<('Web' | 'Desktop' | 'Mobile' | 'CLI' | 'Self-Hosted')[]>(['Web', 'Self-Hosted']);

  const [pricingType, setPricingType] = useState<'paid' | 'free'>('paid');
  const [price, setPrice] = useState('79');
  const [avgCustomDays, setAvgCustomDays] = useState('3–6 days');

  const [visualPreset, setVisualPreset] = useState<VisualPreset>('analytics-board');
  const [coverUrl, setCoverUrl] = useState('');

  const togglePlatform = (pl: typeof PLATFORM_OPTIONS[number]) => {
    setPlatforms((prev) =>
      prev.includes(pl) ? (prev.length > 1 ? prev.filter((p) => p !== pl) : prev) : [...prev, pl]
    );
  };

  const validateStep = (): boolean => {
    if (step === 0 && (!name.trim() || !tagline.trim())) {
      pushToast('error', 'Missing basic info', 'Enter a product name and short tagline to continue.');
      return false;
    }
    if (step === 2 && pricingType === 'paid' && (Number(price) <= 0 || Number.isNaN(Number(price)))) {
      pushToast('error', 'Enter a valid price', 'Switch to Free or enter a positive USD amount.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handlePublish = () => {
    if (!name.trim() || !tagline.trim()) {
      setStep(0);
      pushToast('error', 'Complete required fields');
      return;
    }
    const created = addProduct({
      name: name.trim(),
      tagline: tagline.trim(),
      description:
        description.trim() ||
        `${name.trim()} is a production-ready ${category.toLowerCase()} tool built for rapid deployment and straightforward customization.`,
      category,
      price: pricingType === 'free' ? 0 : Math.round(Number(price)),
      isFree: pricingType === 'free',
      platform: platforms,
      techStack: techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      features: featuresInput
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean),
      sellerId: 'seller-1',
      sellerName: 'Marcus Chen',
      sellerTitle: 'Kinetix Studio',
      sellerRating: 4.9,
      version: version.trim() || '1.0.0',
      coverImage: coverUrl.trim() || undefined,
      visualPreset,
      demoUrl: `https://demo.softivanza.local/${name.toLowerCase().replace(/\s+/g, '-')}`,
      customizable: true,
      avgCustomDays,
    });

    switchRole('seller', false);
    navigate('detail', { productId: created.id });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/[0.07] pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white">Upload Software</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Publish a free or commercial listing in five steps. It appears immediately in the Marketplace and Seller Dashboard.
        </p>
      </div>

      {/* Stepper */}
      <div className="mt-6 flex flex-wrap gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => idx <= step && setStep(idx)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              idx === step
                ? 'border-[#795BFF] bg-[#795BFF]/20 text-white'
                : idx < step
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-white/[0.07] bg-[#151925] text-slate-500'
            }`}
          >
            <span className="font-mono">{idx < step ? <Check className="h-3.5 w-3.5" /> : `0${idx + 1}`}</span>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Form Wizard */}
        <div className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Basic information</h2>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Software name *</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. PulseMetrics SaaS Starter"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">One-line tagline *</label>
                <input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Concise summary of what problem it solves"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Detailed description</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain architecture, target users, deployment setup, and how easy it is to customize..."
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] p-3.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Technical details</h2>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Release version</label>
                <input
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Platforms</label>
                <div className="flex flex-wrap gap-2">
                  {PLATFORM_OPTIONS.map((pl) => {
                    const active = platforms.includes(pl);
                    return (
                      <button
                        key={pl}
                        type="button"
                        onClick={() => togglePlatform(pl)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#795BFF] bg-[#795BFF]/20 text-white'
                            : 'border-white/[0.08] bg-[#0D1019] text-slate-400'
                        }`}
                      >
                        {pl}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Tech stack (comma-separated)</label>
                <input
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Key features (one per line)</label>
                <textarea
                  rows={4}
                  value={featuresInput}
                  onChange={(e) => setFeaturesInput(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] p-3.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-white">Pricing &amp; customization</h2>
              <div className="grid grid-cols-2 gap-3">
                {(['paid', 'free'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPricingType(mode)}
                    className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      pricingType === mode
                        ? 'border-[#795BFF] bg-[#795BFF]/15 text-white'
                        : 'border-white/[0.08] bg-[#0D1019] text-slate-400'
                    }`}
                  >
                    <div className="text-sm font-semibold capitalize">{mode === 'free' ? 'Free / Open' : 'Paid License'}</div>
                    <div className="mt-1 text-xs opacity-80">
                      {mode === 'free' ? 'Maximize downloads & custom leads' : 'Standard, Team & Extended tiers'}
                    </div>
                  </button>
                ))}
              </div>

              {pricingType === 'paid' && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">Standard license price (USD)</label>
                  <input
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  />
                  <p className="mt-1.5 text-xs text-slate-500">
                    Team tier automatically calculates at 1.8× (${Math.round(Number(price || 0) * 1.8)}) and Extended at 2.9× (${Math.round(Number(price || 0) * 2.9)}).
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Typical customization turnaround</label>
                <select
                  value={avgCustomDays}
                  onChange={(e) => setAvgCustomDays(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                >
                  <option>2–4 days</option>
                  <option>3–6 days</option>
                  <option>5–10 days</option>
                  <option>2–3 weeks</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-white">Media &amp; cover visual</h2>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">Choose a dark-mode UI cover preset</label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PRESET_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setVisualPreset(opt.id)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                        visualPreset === opt.id
                          ? 'border-[#795BFF] bg-[#795BFF]/18 text-white'
                          : 'border-white/[0.08] bg-[#0D1019] text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Optional custom cover image URL</label>
                <input
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="Leave blank to use the selected UI preset"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-white">Review &amp; publish</h2>
              <div className="space-y-3 rounded-xl border border-white/[0.07] bg-[#0D1019] p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Name</span>
                  <span className="font-medium text-white">{name || 'Untitled Software'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Category</span>
                  <span className="text-white">{category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pricing</span>
                  <span className={`font-mono font-semibold ${pricingType === 'free' ? 'text-emerald-400' : 'text-white'}`}>
                    {pricingType === 'free' ? 'FREE' : `$${price} (Standard)`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Version</span>
                  <span className="font-mono text-white">v{version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Platforms</span>
                  <span className="text-white">{platforms.join(', ')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-white/[0.07] pt-5">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/[0.05] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg accent-gradient px-5 py-2 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePublish}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-[#090B12] hover:bg-emerald-400 cursor-pointer"
              >
                <Rocket className="h-4 w-4" />
                Publish Software
              </button>
            )}
          </div>
        </div>

        {/* Live Card Preview */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <div className="mb-3 text-xs font-medium text-slate-400">Live marketplace card preview</div>
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-white/[0.06]">
                <ProductVisual
                  product={{
                    name: name || 'Your Software',
                    category,
                    coverImage: coverUrl.trim() || undefined,
                    visualPreset,
                  }}
                  className="h-full w-full"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    <span className="font-medium text-[#B8AAFF]">{category}</span> · Marcus Chen
                  </span>
                  <span className="text-amber-400">★ 5.0</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-white">
                  {name || 'PulseMetrics SaaS Starter'}
                </h3>
                <p className="mt-1 text-sm text-slate-400 line-clamp-2">
                  {tagline || 'Your concise value proposition will appear right here.'}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <span className={`font-mono text-base font-semibold ${pricingType === 'free' ? 'text-emerald-400' : 'text-white'}`}>
                    {pricingType === 'free' ? 'FREE' : `$${price || 0}`}
                  </span>
                  <span className="font-mono text-xs text-slate-500">v{version || '1.0.0'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
