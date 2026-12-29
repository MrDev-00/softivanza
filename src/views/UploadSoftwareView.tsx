import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GitBranch,
  RefreshCw,
  Rocket,
  Upload,
} from 'lucide-react';
import { ManualPaymentBox } from '../components/ManualPaymentBox';
import { ProductVisual } from '../components/ProductVisual';
import { useStore } from '../context/StoreContext';
import { AUTOMATIC_UPDATES_COPY, formatPKR } from '../data/catalog';
import { isSafeHttpUrl, uploadListingCoverImage } from '../lib/firestoreService';
import {
  GitHubReleaseCheckResult,
  checkGitHubLatestRelease,
  formatVersionDisplay,
  isValidGitHubRepoUrl,
  isValidVersionString,
  parseGitHubRepoUrl,
} from '../lib/githubUpdates';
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
  const {
    categories,
    addProduct,
    navigate,
    pushToast,
    currentUser,
    setAuthModalOpen,
    isBackendConfigured,
  } = useStore();

  const [step, setStep] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState(categories[0] || 'SaaS');
  const [description, setDescription] = useState('');

  const [version, setVersion] = useState('1.0.0');
  const [githubRepoUrl, setGithubRepoUrl] = useState('');
  const [checkingRepo, setCheckingRepo] = useState(false);
  const [repoCheckResult, setRepoCheckResult] = useState<GitHubReleaseCheckResult | null>(null);
  const [techInput, setTechInput] = useState('');
  const [featuresInput, setFeaturesInput] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [platforms, setPlatforms] = useState<('Web' | 'Desktop' | 'Mobile' | 'CLI' | 'Self-Hosted')[]>(['Web']);

  const [pricingType, setPricingType] = useState<'paid' | 'free'>('free');
  const [price, setPrice] = useState('2000');
  const [avgCustomDays, setAvgCustomDays] = useState('5–10 days');

  const [visualPreset, setVisualPreset] = useState<VisualPreset>('analytics-board');
  const [coverUrl, setCoverUrl] = useState('');

  const togglePlatform = (pl: typeof PLATFORM_OPTIONS[number]) => {
    setPlatforms((prev) =>
      prev.includes(pl) ? (prev.length > 1 ? prev.filter((p) => p !== pl) : prev) : [...prev, pl]
    );
  };

  const handleCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isBackendConfigured || !currentUser) {
      pushToast('error', 'Sign in required', 'Connect Firebase and sign in to upload cover images to Storage.');
      return;
    }
    setUploadingImage(true);
    try {
      const url = await uploadListingCoverImage(file, currentUser.uid);
      setCoverUrl(url);
      pushToast('success', 'Cover uploaded to Firebase Storage');
    } catch (err) {
      pushToast('error', 'Upload failed', err instanceof Error ? err.message : 'Paste an image URL instead.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCheckUpdates = async () => {
    if (!githubRepoUrl.trim() || !isValidGitHubRepoUrl(githubRepoUrl)) {
      pushToast('error', 'Invalid GitHub URL', 'Enter a public https://github.com/owner/repo URL.');
      return;
    }
    if (!isValidVersionString(version)) {
      pushToast('error', 'Invalid version', 'Enter a version like 1.0.0 or v1.0.0.');
      return;
    }
    setCheckingRepo(true);
    try {
      const res = await checkGitHubLatestRelease(githubRepoUrl, version);
      setRepoCheckResult(res);
      if (res.ok) {
        pushToast(res.updateAvailable ? 'info' : 'success', 'GitHub Release check', res.message);
      } else {
        pushToast('error', 'GitHub Release check', res.message);
      }
    } finally {
      setCheckingRepo(false);
    }
  };

  const validateStep = (): boolean => {
    if (step === 0 && (name.trim().length < 2 || tagline.trim().length < 4 || description.trim().length < 10)) {
      pushToast('error', 'Complete basic info', 'Enter a name, tagline, and description (10+ characters).');
      return false;
    }
    if (step === 1) {
      if (!isValidVersionString(version)) {
        pushToast('error', 'Invalid version', 'Enter a valid version like 1.0.0 or v1.0.0.');
        return false;
      }
      if (githubRepoUrl.trim() && !isValidGitHubRepoUrl(githubRepoUrl)) {
        pushToast('error', 'Invalid GitHub URL', 'GitHub repository URL must look like https://github.com/owner/repo.');
        return false;
      }
      if (demoUrl.trim() && !isSafeHttpUrl(demoUrl)) {
        pushToast('error', 'Invalid link', 'Demo/download URL must start with https:// or http://.');
        return false;
      }
    }
    if (step === 2 && pricingType === 'paid' && (Number(price) <= 0 || Number.isNaN(Number(price)))) {
      pushToast('error', 'Enter a valid price', 'Switch to Free or enter a positive PKR amount.');
      return false;
    }
    if (step === 3 && coverUrl.trim() && !isSafeHttpUrl(coverUrl)) {
      pushToast('error', 'Invalid image URL', 'Cover URL must start with https:// or http://.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handlePublish = async () => {
    if (!isBackendConfigured) {
      pushToast('error', 'Backend not connected yet', 'Configure VITE_FIREBASE_* in .env to publish listings.');
      return;
    }
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (!name.trim() || !tagline.trim() || description.trim().length < 10) {
      setStep(0);
      pushToast('error', 'Complete required fields');
      return;
    }
    if (!isValidVersionString(version) || !isValidGitHubRepoUrl(githubRepoUrl)) {
      setStep(1);
      pushToast('error', 'Check Technical step', 'Verify your version and GitHub repository URL.');
      return;
    }

    const parsedRepo = githubRepoUrl.trim() ? parseGitHubRepoUrl(githubRepoUrl) : null;
    const cleanVersion = version.trim() || '1.0.0';

    setPublishing(true);
    try {
      const created = await addProduct({
        name: name.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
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
        version: cleanVersion,
        currentVersion: cleanVersion,
        githubRepoUrl: parsedRepo?.normalizedUrl,
        latestVersion: repoCheckResult?.ok ? repoCheckResult.latestVersion : undefined,
        updateAvailable: repoCheckResult?.ok ? Boolean(repoCheckResult.updateAvailable) : false,
        lastUpdateCheckAt: repoCheckResult?.checkedAt,
        latestReleaseUrl: repoCheckResult?.ok ? repoCheckResult.latestReleaseUrl : undefined,
        latestReleaseNotes: repoCheckResult?.ok ? repoCheckResult.latestReleaseNotes : undefined,
        latestReleaseDate: repoCheckResult?.ok ? repoCheckResult.latestReleaseDate : undefined,
        coverImage: coverUrl.trim() || undefined,
        visualPreset,
        demoUrl: demoUrl.trim() || undefined,
        avgCustomDays,
      });
      navigate('detail', { productId: created.id });
    } catch (err) {
      pushToast('error', 'Publish failed', err instanceof Error ? err.message : undefined);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/[0.07] pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white">Upload Software</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Publish a real listing directly to Firestore. Sign-in is required to create and manage your listings.
        </p>
      </div>

      {!isBackendConfigured && (
        <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          Backend not connected yet — follow <span className="font-mono">FIREBASE_SETUP.md</span> to connect your free Firebase Spark project before publishing.
        </div>
      )}

      {isBackendConfigured && !currentUser && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#795BFF]/30 bg-[#795BFF]/10 p-4 text-sm text-slate-200">
          <span>Please sign in to publish a software listing under your creator profile.</span>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="rounded-lg accent-gradient px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            Sign in / Create account
          </button>
        </div>
      )}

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
        <div className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Basic information</h2>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Software name *</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your software title"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">One-line tagline *</label>
                <input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Concise summary of what your software does"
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
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Detailed description *</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe architecture, features, requirements, and what can be customized..."
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] p-3.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Technical details &amp; GitHub updates</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Current version *
                  </label>
                  <input
                    value={version}
                    onChange={(e) => {
                      setVersion(e.target.value);
                      setRepoCheckResult(null);
                    }}
                    placeholder="1.0.0 or v1.0.0"
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    GitHub repository URL (optional)
                  </label>
                  <input
                    value={githubRepoUrl}
                    onChange={(e) => {
                      setGithubRepoUrl(e.target.value);
                      setRepoCheckResult(null);
                    }}
                    placeholder="https://github.com/owner/repo"
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none"
                  />
                </div>
              </div>

              {/* Automatic update check box */}
              <div className="rounded-xl border border-white/[0.08] bg-[#0D1019] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    <GitBranch className="h-3.5 w-3.5 text-[#9B87FF]" />
                    <span>{AUTOMATIC_UPDATES_COPY.title}</span>
                  </div>
                  <button
                    type="button"
                    disabled={!githubRepoUrl.trim() || checkingRepo}
                    onClick={handleCheckUpdates}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#151925] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#795BFF]/60 disabled:opacity-40 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${checkingRepo ? 'animate-spin' : ''}`} />
                    {checkingRepo ? 'Checking…' : 'Check for updates'}
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Link a public GitHub repo with Releases so SOFTIVANZA can check for newer version tags and show update prompts. Users are advised to back up data and settings before updating.
                </p>
                {repoCheckResult && (
                  <div
                    className={`rounded-lg border px-3 py-2 text-xs ${
                      repoCheckResult.ok
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                    }`}
                  >
                    <div className="font-medium">{repoCheckResult.message}</div>
                    {repoCheckResult.ok && repoCheckResult.latestReleaseDate && (
                      <div className="mt-0.5 text-[11px] opacity-85">
                        Latest release: {formatVersionDisplay(repoCheckResult.latestVersion)} ({repoCheckResult.latestReleaseDate})
                      </div>
                    )}
                  </div>
                )}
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
                  placeholder="React, TypeScript, Node.js, PostgreSQL"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Key features (one per line)</label>
                <textarea
                  rows={4}
                  value={featuresInput}
                  onChange={(e) => setFeaturesInput(e.target.value)}
                  placeholder="List one feature per line"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] p-3.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Optional demo or download URL (https://)</label>
                <input
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://your-project-url.com"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-white">Pricing &amp; customization</h2>
              <div className="grid grid-cols-2 gap-3">
                {(['free', 'paid'] as const).map((mode) => (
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
                    <div className="text-sm font-semibold capitalize">{mode === 'free' ? 'Free (Rs 0)' : 'Paid License (PKR)'}</div>
                    <div className="mt-1 text-xs opacity-80">
                      {mode === 'free' ? 'Available via your external link' : 'Manual payment arranged with buyers'}
                    </div>
                  </button>
                ))}
              </div>

              {pricingType === 'paid' && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">Standard license price (PKR / Rs)</label>
                    <input
                      type="number"
                      min="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 font-mono text-sm text-white focus:border-[#795BFF] focus:outline-none"
                    />
                  </div>
                  <ManualPaymentBox
                    compact
                    title="How buyers pay for paid listings"
                    showMailButton={false}
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Estimated customization turnaround</label>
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
                <label className="mb-2 block text-xs font-medium text-slate-300">
                  Upload cover image to Firebase Storage (max 5 MB PNG/JPG/WEBP)
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.18] bg-[#0D1019] px-4 py-5 text-xs text-slate-300 hover:border-[#795BFF]">
                  <Upload className="h-4 w-4 text-[#9B87FF]" />
                  <span>{uploadingImage ? 'Uploading image...' : 'Choose image file'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleCoverFile}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Or paste a cover image URL (https://)
                </label>
                <input
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="Leave blank to use a built-in UI cover preset"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">Fallback UI cover preset</label>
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
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-white">Review &amp; publish</h2>
              <div className="space-y-3 rounded-xl border border-white/[0.07] bg-[#0D1019] p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Name</span>
                  <span className="font-medium text-white">{name || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Category</span>
                  <span className="text-white">{category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pricing</span>
                  <span className={`font-mono font-semibold ${pricingType === 'free' ? 'text-emerald-400' : 'text-white'}`}>
                    {pricingType === 'free' ? 'FREE (Rs 0)' : `${formatPKR(Number(price || 0))} (Standard)`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Current version</span>
                  <span className="font-mono text-white">{formatVersionDisplay(version)}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400 shrink-0">GitHub repo</span>
                  <span className="font-mono text-xs text-slate-200 truncate">
                    {githubRepoUrl.trim() ? parseGitHubRepoUrl(githubRepoUrl)?.normalizedUrl || githubRepoUrl : 'Not linked'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Platforms</span>
                  <span className="text-white">{platforms.join(', ')}</span>
                </div>
              </div>
            </div>
          )}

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
                disabled={publishing || !isBackendConfigured}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-[#090B12] hover:bg-emerald-400 disabled:opacity-40 cursor-pointer"
              >
                <Rocket className="h-4 w-4" />
                {publishing ? 'Publishing...' : currentUser ? 'Publish to Firestore' : 'Sign in to Publish'}
              </button>
            )}
          </div>
        </div>

        {/* Live Card Preview */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <div className="mb-3 text-xs font-medium text-slate-400">Listing preview</div>
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-white/[0.06]">
                <ProductVisual
                  product={{
                    name: name || 'Your Software',
                    category,
                    coverImage: isSafeHttpUrl(coverUrl) && coverUrl.trim() ? coverUrl.trim() : undefined,
                    visualPreset,
                  }}
                  className="h-full w-full"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    <span className="font-medium text-[#B8AAFF]">{category}</span> ·{' '}
                    {currentUser?.name || 'Your name'}
                  </span>
                  <span className="text-[11px] text-slate-500">No reviews</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-white">
                  {name || 'Software Title'}
                </h3>
                <p className="mt-1 text-sm text-slate-400 line-clamp-2">
                  {tagline || 'Your concise summary will appear here.'}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <span className={`font-mono text-base font-semibold ${pricingType === 'free' ? 'text-emerald-400' : 'text-white'}`}>
                    {pricingType === 'free' ? 'FREE (Rs 0)' : formatPKR(Number(price || 0))}
                  </span>
                  <span className="font-mono text-xs text-slate-500">{formatVersionDisplay(version || '1.0.0')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
