import React, { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COMPARISON_ROWS, PRICING_PLANS } from '../data/mockData';

const PRICING_FAQS = [
  {
    q: 'Can I switch plans or cancel anytime?',
    a: 'Yes. Upgrades apply immediately with lower marketplace fees, and you can downgrade at the end of any billing cycle with zero lock-in.',
  },
  {
    q: 'Do marketplace fees apply to free downloads?',
    a: 'No. Free tools and open-source utilities cost $0 to distribute on every tier, including Starter.',
  },
  {
    q: 'How are customization proposal payouts handled?',
    a: 'Custom engineering proposals use the same transparent platform fee as your active plan so studios keep 95–98% of project revenue.',
  },
];

export const PricingView: React.FC = () => {
  const { updateCurrentUser, pushToast } = useStore();
  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSelectPlan = (name: string) => {
    updateCurrentUser({ plan: name as 'Starter' | 'Pro' | 'Business' });
    pushToast('success', `${name} plan selected`, `Demo workspace updated to ${name} (${annual ? 'annual' : 'monthly'} billing).`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Simple, creator-friendly pricing
        </h1>
        <p className="mt-3 text-base text-slate-400">
          Start free as a buyer or solo maker. Upgrade when your sales and customization revenue grow.
        </p>

        {/* Billing Toggle */}
        <div className="mt-8 inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#121622] p-1">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              !annual ? 'bg-[#795BFF] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              annual ? 'bg-[#795BFF] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Annual (save 20%)
          </button>
        </div>
      </div>

      {/* Plans */}
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {PRICING_PLANS.map((plan) => {
          const price = annual ? plan.annual : plan.monthly;
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl p-7 ${
                plan.highlight
                  ? 'border border-[#795BFF]/60 bg-gradient-to-b from-[#1C1A36] to-[#151925] shadow-[0_0_50px_rgba(121,91,255,0.16)]'
                  : 'surface-card'
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">{plan.name}</h2>
                {plan.highlight && (
                  <span className="text-xs font-semibold text-[#B8AAFF]">Most popular</span>
                )}
              </div>
              <div className="mt-1 text-xs text-slate-400">{plan.audience}</div>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold text-white tabular-nums">
                  ${price}
                </span>
                <span className="text-sm text-slate-400">/mo</span>
              </div>
              <p className="mt-3 text-sm text-slate-400">{plan.description}</p>

              <button
                type="button"
                onClick={() => handleSelectPlan(plan.name)}
                className={`mt-6 w-full rounded-xl py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  plan.highlight
                    ? 'accent-gradient text-white hover:opacity-90'
                    : 'border border-white/[0.12] bg-white/[0.04] text-white hover:bg-white/[0.09]'
                }`}
              >
                {plan.cta}
              </button>

              <ul className="mt-7 space-y-3 border-t border-white/[0.07] pt-6 text-sm text-slate-300">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Comparison Matrix */}
      <div className="mt-16 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151925]">
        <div className="border-b border-white/[0.07] px-6 py-4">
          <h3 className="text-base font-semibold text-white">Plan comparison</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] text-xs text-slate-400">
                <th className="px-6 py-3.5 font-medium">Capability</th>
                <th className="px-6 py-3.5 font-medium">Starter</th>
                <th className="px-6 py-3.5 font-medium text-[#B8AAFF]">Pro</th>
                <th className="px-6 py-3.5 font-medium">Business</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-3.5 font-medium text-white">{row.label}</td>
                  <td className="px-6 py-3.5 text-slate-400 tabular-nums">{row.starter}</td>
                  <td className="px-6 py-3.5 font-medium text-white tabular-nums">{row.pro}</td>
                  <td className="px-6 py-3.5 text-slate-300 tabular-nums">{row.business}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing FAQ */}
      <div className="mx-auto mt-16 max-w-3xl">
        <h3 className="text-center text-2xl font-bold text-white">Pricing FAQ</h3>
        <div className="mt-6 divide-y divide-white/[0.07] rounded-2xl border border-white/[0.07] bg-[#151925]">
          {PRICING_FAQS.map((item, idx) => (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
              >
                <span className="text-sm font-medium text-white">{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180 text-[#9B87FF]' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <p className="px-6 pb-4 text-sm text-slate-400">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
