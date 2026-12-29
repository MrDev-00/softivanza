import React, { useState } from 'react';
import { Check, ChevronDown, Mail } from 'lucide-react';
import { ManualPaymentBox } from '../components/ManualPaymentBox';
import { useStore } from '../context/StoreContext';
import {
  buildContactMailto,
  COMPARISON_ROWS,
  CONTACT_EMAIL,
  formatPKR,
  MANUAL_PAYMENT_NOTICE,
  PRICING_PLANS,
} from '../data/catalog';

const PRICING_FAQS = [
  {
    q: 'Are online card payments supported right now?',
    a: `No. SOFTIVANZA does not collect cards and has no online checkout. Starter is Rs 0, and optional Pro or Business tiers (as well as paid listings and custom builds) are arranged manually via ${CONTACT_EMAIL}.`,
  },
  {
    q: 'How do buyers pay for paid listings or custom builds?',
    a: MANUAL_PAYMENT_NOTICE,
  },
  {
    q: 'Can I list free software on Starter?',
    a: 'Yes. Once your Firebase backend is connected, signed-in creators can publish free (Rs 0) or paid PKR software listings with GitHub release update checks on Starter.',
  },
];

export const PricingView: React.FC = () => {
  const { currentUser, setAuthModalOpen, navigate } = useStore();
  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
          Simple, transparent PKR pricing
        </h1>
        <p className="mt-3 text-base text-slate-400">
          Starter is free (Rs 0). Optional Pro and Business creator tiers are arranged manually via{' '}
          <a href={buildContactMailto('SOFTIVANZA Pricing Inquiry')} className="text-[#B8AAFF] underline">
            {CONTACT_EMAIL}
          </a>{' '}
          — SOFTIVANZA does not collect cards and has no online checkout.
        </p>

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
            Annual (PKR)
          </button>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {PRICING_PLANS.map((plan) => {
          const price = annual ? plan.annual : plan.monthly;
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl p-7 ${
                plan.highlight
                  ? 'border border-[#795BFF]/60 bg-gradient-to-b from-[#1C1A36] to-[#151925]'
                  : 'surface-card'
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">{plan.name}</h2>
                {plan.manualOnly && (
                  <span className="text-xs font-medium text-[#B8AAFF]">Manual inquiry</span>
                )}
              </div>
              <div className="mt-1 text-xs text-slate-400">{plan.audience}</div>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold text-white tabular-nums">
                  {formatPKR(price)}
                </span>
                <span className="text-sm text-slate-400">/mo</span>
              </div>
              <p className="mt-3 text-sm text-slate-400">{plan.description}</p>

              {plan.manualOnly ? (
                <a
                  href={buildContactMailto(`SOFTIVANZA ${plan.name} Plan Inquiry (${formatPKR(price)}/mo)`)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#0D1019] py-2.5 text-sm font-semibold text-[#B8AAFF] hover:border-[#795BFF]/60 hover:text-white"
                >
                  <Mail className="h-4 w-4" />
                  {plan.cta}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => (currentUser ? navigate('upload') : setAuthModalOpen(true))}
                  className="mt-6 w-full rounded-xl accent-gradient py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90 cursor-pointer"
                >
                  {currentUser ? 'Go to Upload' : plan.cta}
                </button>
              )}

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

      {/* Explicit 5-Step Manual Payment Guide & Security Warning */}
      <div className="mt-10">
        <ManualPaymentBox
          title="Manual payment process (5 steps)"
          subject="SOFTIVANZA Payment & Plan Inquiry"
        />
      </div>

      <div className="mt-14 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151925]">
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
                  <td className="px-6 py-3.5 text-slate-300">{row.starter}</td>
                  <td className="px-6 py-3.5 text-slate-400">{row.pro}</td>
                  <td className="px-6 py-3.5 text-slate-400">{row.business}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
