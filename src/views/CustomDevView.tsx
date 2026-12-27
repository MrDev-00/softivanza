import React, { useState } from 'react';
import { CheckCircle2, Code2, Layers, Send, Wrench } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CustomRequest } from '../types';

export const CustomDevView: React.FC = () => {
  const { products, customTargetProductId, addCustomRequest, pushToast, navigate } = useStore();

  const [type, setType] = useState<'customize' | 'new'>(customTargetProductId ? 'customize' : 'new');
  const [productId, setProductId] = useState<string>(customTargetProductId || products[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('$3,000 – $6,000');
  const [timeline, setTimeline] = useState('3–5 weeks');
  const [integrations, setIntegrations] = useState('Stripe, Slack, SSO');
  const [submitted, setSubmitted] = useState<CustomRequest | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || description.trim().length < 15) {
      pushToast('error', 'Add project details', 'Provide a title and brief scope description (15+ characters).');
      return;
    }
    const targetProd = type === 'customize' ? products.find((p) => p.id === productId) : undefined;
    const req = addCustomRequest({
      type,
      productId: targetProd?.id,
      productName: targetProd?.name,
      sellerId: targetProd?.sellerId || 'seller-1',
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
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Custom Development
        </h1>
        <p className="mt-2 text-base text-slate-400">
          Customize any marketplace listing to fit your internal workflow, or commission a brand-new product from verified SOFTIVANZA engineers.
        </p>
      </div>

      {/* Process Steps */}
      <div className="mt-10 grid gap-5 md:grid-cols-4">
        {[
          { num: '01', icon: <Send className="h-4 w-4 text-[#9B87FF]" />, title: 'Submit brief', desc: 'Share scope, budget, timeline, and required APIs.' },
          { num: '02', icon: <Wrench className="h-4 w-4 text-[#9B87FF]" />, title: 'Receive proposals', desc: 'Creators respond with fixed pricing & milestones.' },
          { num: '03', icon: <Code2 className="h-4 w-4 text-[#9B87FF]" />, title: 'Build & review', desc: 'Weekly staging builds and direct creator messaging.' },
          { num: '04', icon: <Layers className="h-4 w-4 text-emerald-400" />, title: 'Deploy & own', desc: 'Full source handover ready for your infrastructure.' },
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

      {/* Form */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-8">
          {submitted ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-white">
                Request {submitted.id} Submitted
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                Status: <strong className="text-emerald-400">{submitted.status}</strong>. Your brief is saved locally and now visible inside both the Buyer and Seller dashboards.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="rounded-xl accent-gradient px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  Track in Dashboard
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
                    { id: 'customize' as const, title: 'Customize existing software', desc: 'Adapt a product from our catalog' },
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
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Project title *</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Custom multi-tenant client billing & portal"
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
                  placeholder="Describe users, core workflows, branding requirements, and success criteria..."
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] p-3.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">Budget range</label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  >
                    <option>$1,000 – $3,000</option>
                    <option>$3,000 – $6,000</option>
                    <option>$6,000 – $12,000</option>
                    <option>$12,000+</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">Desired timeline</label>
                  <select
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  >
                    <option>1–2 weeks</option>
                    <option>3–5 weeks</option>
                    <option>6–8 weeks</option>
                    <option>Flexible</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Required integrations (comma-separated)</label>
                <input
                  value={integrations}
                  onChange={(e) => setIntegrations(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.09] bg-[#0D1019] px-3.5 py-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl accent-gradient px-6 py-3 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Submit Custom Request
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="surface-card rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-white">Typical engagement metrics</h3>
            <div className="mt-4 space-y-3 text-xs text-slate-400">
              <div className="flex justify-between border-b border-white/[0.06] pb-2.5">
                <span>Median first proposal</span>
                <span className="font-mono text-white">Under 18 hrs</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2.5">
                <span>Avg customization cost</span>
                <span className="font-mono text-white">$1,850</span>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2.5">
                <span>Source ownership</span>
                <span className="text-emerald-400">100% yours</span>
              </div>
              <div className="flex justify-between">
                <span>Demo ID format</span>
                <span className="font-mono text-[#9B87FF]">REQ-XXXX</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
