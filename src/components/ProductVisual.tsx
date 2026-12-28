import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CreditCard,
  Headphones,
  HeartPulse,
  Kanban,
  KeyRound,
  Layers,
  Smartphone,
  Terminal,
  Workflow,
} from 'lucide-react';
import { Product } from '../types';

interface ProductVisualProps {
  product: Pick<Product, 'name' | 'coverImage' | 'visualPreset' | 'category'>;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ product, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.coverImage && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#0D101B] ${className}`}>
        <img
          src={product.coverImage}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B12]/50 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0D111C] select-none ${className}`}
      aria-label={`${product.name} interface preview`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(121,91,255,0.22),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_85%,rgba(16,185,129,0.10),transparent_55%)]" />

      {product.visualPreset === 'wellness-app' && (
        <div className="flex h-full w-full items-center justify-center p-4">
          <div className="flex h-[92%] w-44 flex-col justify-between rounded-2xl border border-emerald-400/20 bg-[#111726] p-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                <HeartPulse className="h-3.5 w-3.5" />
                Evora
              </span>
              <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-medium text-emerald-300">
                Wellness
              </span>
            </div>
            <div className="space-y-2">
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-2">
                <div className="text-[9px] text-slate-400">Daily Nutrition</div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-3/4 rounded-full bg-emerald-400" />
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-2">
                <div className="text-[9px] text-slate-400">Workout Plan</div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 rounded-full accent-gradient" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-[9px] text-slate-400">
              <span>Habits</span>
              <span className="font-mono text-emerald-300">Free</span>
            </div>
          </div>
        </div>
      )}

      {product.visualPreset === 'analytics-board' && (
        <div className="flex h-full w-full flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <BarChart3 className="h-4 w-4 text-[#9B87FF]" />
              <span className="font-medium">Analytics</span>
            </div>
            <div className="h-1.5 w-10 rounded-full bg-emerald-400/50" />
          </div>
          <div className="grid grid-cols-6 gap-1.5 my-2">
            {[
              100, 88, 76, 68, 62, 58,
              100, 84, 71, 64, 59, 54,
              100, 91, 80, 72, 66, 61,
            ].map((val, idx) => (
              <div
                key={idx}
                className="h-7 rounded-[4px] border border-white/[0.04]"
                style={{
                  backgroundColor: `rgba(121, 91, 255, ${0.14 + (val / 100) * 0.56})`,
                }}
              />
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5">
            <div className="h-1.5 w-20 rounded-full bg-white/15" />
            <div className="flex gap-1.5">
              <div className="h-1.5 w-8 rounded-full bg-[#795BFF]/60" />
              <div className="h-1.5 w-5 rounded-full bg-emerald-400/60" />
            </div>
          </div>
        </div>
      )}

      {product.visualPreset === 'mobile-fintech' && (
        <div className="flex h-full w-full items-center justify-center p-4">
          <div className="flex h-[92%] w-36 flex-col justify-between rounded-2xl border border-white/15 bg-[#121626] p-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <Smartphone className="h-3.5 w-3.5 text-[#9B87FF]" />
              <div className="h-1 w-8 rounded-full bg-white/20" />
            </div>
            <div className="space-y-2">
              <div className="h-1.5 w-14 rounded-full bg-white/20" />
              <div className="h-3 w-20 rounded bg-white/35" />
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-2/3 rounded-full accent-gradient" />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between rounded-md bg-white/[0.04] px-2 py-1.5">
                <div className="h-1.5 w-12 rounded-full bg-white/20" />
                <div className="h-1.5 w-6 rounded-full bg-emerald-400/60" />
              </div>
              <div className="flex items-center justify-between rounded-md bg-white/[0.04] px-2 py-1.5">
                <div className="h-1.5 w-10 rounded-full bg-white/20" />
                <div className="h-1.5 w-7 rounded-full bg-amber-400/60" />
              </div>
            </div>
          </div>
        </div>
      )}

      {product.visualPreset === 'kanban-flow' && (
        <div className="flex h-full w-full flex-col justify-between p-5">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-2 font-medium">
              <Kanban className="h-4 w-4 text-[#9B87FF]" />
              Workspace
            </span>
            <div className="h-1.5 w-12 rounded-full bg-white/15" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-2.5 pt-3">
            {[
              { col: 'Todo', bars: ['w-full', 'w-3/4'] },
              { col: 'Active', bars: ['w-5/6', 'w-full'], accent: true },
              { col: 'Done', bars: ['w-4/5', 'w-2/3'], done: true },
            ].map((lane) => (
              <div key={lane.col} className="flex flex-col gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                <span className="text-[9px] font-medium text-slate-400">{lane.col}</span>
                {lane.bars.map((w, i) => (
                  <div key={i} className="rounded-md border border-white/[0.06] bg-[#171C2C] p-2">
                    <div className={`h-1.5 rounded-full ${w} ${lane.done ? 'bg-emerald-400/70' : lane.accent ? 'bg-[#9B87FF]/80' : 'bg-white/25'}`} />
                    <div className="mt-1.5 h-1 w-1/2 rounded-full bg-white/10" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {product.visualPreset === 'docs-wiki' && (
        <div className="flex h-full w-full gap-3 p-5">
          <div className="flex w-1/3 flex-col gap-2 border-r border-white/[0.07] pr-3">
            <BookOpen className="h-4 w-4 text-[#9B87FF] mb-1" />
            <div className="h-2 w-full rounded bg-[#795BFF]/40" />
            <div className="h-1.5 w-4/5 rounded bg-white/15" />
            <div className="h-1.5 w-3/4 rounded bg-white/10" />
            <div className="h-1.5 w-5/6 rounded bg-white/10" />
            <div className="h-1.5 w-2/3 rounded bg-white/10" />
          </div>
          <div className="flex flex-1 flex-col justify-center gap-2.5">
            <div className="h-3 w-3/5 rounded bg-white/30" />
            <div className="h-1.5 w-full rounded bg-white/12" />
            <div className="h-1.5 w-11/12 rounded bg-white/12" />
            <div className="mt-1 rounded-lg border border-white/[0.07] bg-white/[0.03] p-2.5 font-mono text-[9px] text-[#B8AAFF]">
              /docs/overview
            </div>
            <div className="h-1.5 w-4/5 rounded bg-white/12" />
          </div>
        </div>
      )}

      {product.visualPreset === 'billing-portal' && (
        <div className="flex h-full w-full flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <CreditCard className="h-4 w-4 text-[#9B87FF]" />
              Billing
            </span>
            <div className="h-1.5 w-8 rounded-full bg-emerald-400/50" />
          </div>
          <div className="space-y-2 my-2">
            {['w-20', 'w-24', 'w-16'].map((w, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2.5"
              >
                <div className={`h-1.5 ${w} rounded-full bg-white/25`} />
                <div className="h-1.5 w-10 rounded-full bg-[#9B87FF]/50" />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <div className="h-1.5 w-16 rounded-full bg-white/15" />
            <div className="h-1.5 w-8 rounded-full bg-emerald-400/50" />
          </div>
        </div>
      )}

      {product.visualPreset === 'security-vault' && (
        <div className="flex h-full w-full flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <KeyRound className="h-4 w-4 text-emerald-400" />
              Secrets Vault
            </span>
            <Terminal className="h-3.5 w-3.5 text-slate-500" />
          </div>
          <div className="rounded-lg border border-white/[0.08] bg-[#090B12] p-3 font-mono text-[10px] leading-relaxed">
            <div className="text-slate-500">&gt; cli --help</div>
            <div className="text-emerald-400">Encrypted storage ready</div>
            <div className="text-[#9B87FF]">→ KEY_A=••••••••</div>
            <div className="text-[#9B87FF]">→ KEY_B=••••••••</div>
          </div>
        </div>
      )}

      {product.visualPreset === 'support-desk' && (
        <div className="flex h-full w-full flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Headphones className="h-4 w-4 text-[#9B87FF]" />
              Shared Inbox
            </span>
            <div className="h-1.5 w-10 rounded-full bg-amber-400/50" />
          </div>
          <div className="space-y-2 my-2">
            <div className="rounded-lg border border-[#795BFF]/30 bg-[#795BFF]/10 p-2.5">
              <div className="h-1.5 w-2/3 rounded bg-white/40" />
              <div className="mt-1.5 h-1 w-full rounded bg-white/20" />
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] p-2.5">
              <div className="h-1.5 w-1/2 rounded bg-white/25" />
              <div className="mt-1.5 h-1 w-5/6 rounded bg-white/12" />
            </div>
          </div>
          <div className="flex justify-end">
            <div className="h-4 w-16 rounded-md accent-gradient opacity-80" />
          </div>
        </div>
      )}

      {!['wellness-app', 'analytics-board', 'mobile-fintech', 'kanban-flow', 'docs-wiki', 'billing-portal', 'security-vault', 'support-desk'].includes(
        product.visualPreset
      ) && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#795BFF]/40 bg-[#795BFF]/15 text-[#9B87FF]">
            {product.visualPreset === 'automation-flow' ? (
              <Workflow className="h-6 w-6" />
            ) : (
              <Layers className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="text-sm font-semibold text-white">{product.name}</div>
            <div className="text-xs text-slate-400">{product.category}</div>
          </div>
        </div>
      )}
    </div>
  );
};
