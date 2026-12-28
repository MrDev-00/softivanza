import React, { useState } from 'react';
import { CheckCircle2, Code2, Layers, Mail, Send, Wrench } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildContactMailto,
  CONTACT_EMAIL,
  MANUAL_PAYMENT_NOTICE,
  PKR_BUDGET_OPTIONS,
} from '../data/catalog';
import { CustomRequest } from '../types';

export const CustomDevView: React.FC = () => {
  const {
    products,
    customTargetProductId,
    addCustomRequest,
    pushToast,
    navigate,
    currentUser,
    setAuthModalOpen,
    isBackendConfigured,
  } = useStore();

  const [type, setType] = useState<'customize' | 'new'>(
    customTargetProductId && products.some((p) => p.id === customTargetProductId) ? 'customize' : 'new'
  );
  const [productId, setProductId] = useState<string>(customTargetProductId || products[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState(PKR_BUDGET_OPTIONS[0]);
  const [timeline, setTimeline] = useState('1–2 weeks');
  const [integrations, setIntegrations] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<CustomRequest | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBackendConfigured) {
      pushToast(
        'error',
        'Backend not connected yet',
        `Configure VITE_FIREBASE_* in .env or email ${CONTACT_EMAIL}.`
      );
      return;
    }
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    if (!title.trim() || description.trim().length < 10) {
      pushToast('error', 'Add project details', 'Provide a title and brief scope description (10+ characters).');
      return;
    }
    setSubmitting(true);
    try {
      const targetProd = type === 'customize' ? products.find((p) => p.id === productId) : undefined;
      const req = await addCustomRequest({
        type,
        productId: targetProd?.id,
        productName: targetProd?.name,
        sellerId: targetProd?.sellerId,
        title: title.trim(),
        description: description.trim(),
        budget,
        timeline,
        integrations: integrations
          .split(',')
          .map((i) => i.trim())
          .filter(Boolean),
      });
      setSubmitted(req);
      setTitle('');
      setDescription('');
      setIntegrations('');
    } catch (err) {
      pushToast('error', 'Could not submit request', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Custom Development
        </h1>
        <p className="mt-2 text-base text-slate-400">
          Request changes to an existing listing or scope a brand-new build in PKR. Requests are stored in Firestore with real-time seller reply threads.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-4">
        {[
          { num: '01', icon: <Send className="h-4 w-4 text-[#9B87FF]" />, title: 'Submit brief', desc: 'Share scope, PKR budget, timeline, and integrations.' },
          { num: '02', icon: <Wrench className="h-4 w-4 text-[#9B87FF]" />, title: 'Saved securely', desc: 'Stored in Firestore scoped to your account.' },
          { num: '03', icon: <Code2 className="h-4 w-4 text-[#9B87FF]" />, title: 'Reply in thread', desc: 'Sellers receive notifications and reply directly in Dashboard.' },
          { num: '04', icon: <Layers className="h-4 w-4 text-emerald-400" />, title: 'Manual payment', desc: `Arrange payment directly with the seller via ${CONTACT_EMAIL}.` },
        ].map((s) => (
          <div key={s.num} className="surface-card rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#9B87FF]">{s.num}</span>
              {s.icon}
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">{s.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.desc}</p>
          </div>
        ))}
      </div>

      {!isBackendConfigured && (
        <div className="mt-8 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          Backend not connected yet — follow <span className="font-mono">FIREBASE_SETUP.md</span> to connect Firestore, or email{' '}
          <a href={buildContactMailto('Custom Software Request')} className="underline">
            {CONTACT_EMAIL}
          </a>{' '}
          directly.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-8">
          {submitted ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-white">
                Request Saved
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                Document ID: <span className="font-mono text-[#B8AAFF]">{submitted.id}</span> · Status:{' '}
                <strong className="text-emerald-400">{submitted.status}</strong>.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="rounded-xl accent-gradient px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  Open Chat Thread in Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="rounded-xl border border-white/[0.12] px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
                >
                  Submit another request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">Project type</label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    { id: 'customize' as const, title: 'Customize existing software', desc: 'Adapt a published listing' },
                    { id: 'new' as const, title: 'Build new custom software', desc: 'Scope a tailored app from scratch' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setType(opt.id)}
                      className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                        type === opt.id
                          ? 'border-[#795BFF] bg-[#795BFF]/15 text-white'
                          : 'border-white/[0.08] bg-[#0D1019] text-slate-400 hover:text-white'
                      }`}
                    >
                      <div className="text-sm font-semibold">{opt.title}</div>
                      <div className="mt-0.5 text-xs opacity-80">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {type === 'customize' && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">Select software to customize</label>
                  {products.length === 0 ? (
                    <p className="rounded-xl border border-white/[0.08] bg-[#0D1019] px-3.5 py-2.5 text-xs text-slate-400">
                      No listings published yet. Switch to “Build new custom software” above.
                    </p>
                  ) : (
                    <select
                      value={productId}
                      onChange={(e) => setProductId(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.sellerName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Project title *</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summarize what you need built or changed"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Project description *</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe users, core workflows, branding requirements, and goals..."
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] p-3.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">Budget (PKR)</label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  >
                    {PKR_BUDGET_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">Desired timeline</label>
                  <select
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  >
                    <option>3–5 days</option>
                    <option>1–2 weeks</option>
                    <option>3–5 weeks</option>
                    <option>Flexible</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Required integrations (comma-separated)</label>
                <input
                  value={integrations}
                  onChange={(e) => setIntegrations(e.target.value)}
                  placeholder="Optional: e.g. AI suggestions, Auth, PDF export"
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting || !isBackendConfigured}
                  className="inline-flex items-center gap-2 rounded-xl accent-gradient px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Saving...' : currentUser ? 'Submit Custom Request' : 'Sign in to Submit'}
                </button>
                <a
                  href={buildContactMailto('SOFTIVANZA Custom Build Inquiry')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8AAFF] hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email {CONTACT_EMAIL}
                </a>
              </div>
            </form>
          )}
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="surface-card rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white">Live platform status</h3>
            <div className="mt-4 space-y-3 text-xs text-slate-400">
              <div className="flex justify-between border-b border-white/[0.06] pb-2.5">
                <span>Published listings</span>
                <span className="font-mono text-white tabular-nums">{products.length}</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2.5">
                <span>Firebase backend</span>
                <span className={isBackendConfigured ? 'text-emerald-400' : 'text-amber-300'}>
                  {isBackendConfigured ? 'Connected' : 'Not connected'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payments</span>
                <span className="text-slate-300">Manual via seller email</span>
              </div>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white">Manual payment instructions</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {MANUAL_PAYMENT_NOTICE}
            </p>
            <a
              href={buildContactMailto('SOFTIVANZA Manual Payment Details')}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-[#0D1019] px-4 py-2 text-xs font-semibold text-[#B8AAFF] hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" />
              Contact {CONTACT_EMAIL}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
};
