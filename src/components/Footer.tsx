import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { navigate, switchRole, pushToast, resetDemoData } = useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      pushToast('error', 'Enter a valid email', 'We need a real address format to send weekly releases.');
      return;
    }
    pushToast('success', 'Subscribed to release notes', `We will send curated launches to ${email.trim()}.`);
    setEmail('');
  };

  return (
    <footer className="mt-20 border-t border-white/[0.07] bg-[#07090F]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg accent-gradient">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" stroke="white" strokeWidth="2.2" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="font-display text-base font-bold tracking-tight text-white">
                SOFTIVANZA
              </span>
            </button>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
              Buy ready-made software. Customize it to fit. A curated marketplace connecting builders and teams worldwide.
            </p>

            <form onSubmit={handleSubscribe} className="mt-5 flex max-w-sm gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                aria-label="Newsletter email"
                className="flex-1 rounded-lg border border-white/[0.09] bg-[#151925] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg accent-gradient px-3.5 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
              >
                Join
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          {/* Marketplace */}
          <div>
            <h4 className="text-sm font-semibold text-white">Marketplace</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('marketplace', { category: 'All' })} className="hover:text-white transition-colors cursor-pointer">
                  All Software
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('marketplace', { category: 'AI' })} className="hover:text-white transition-colors cursor-pointer">
                  AI &amp; Agents
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('marketplace', { category: 'Developer Tools' })} className="hover:text-white transition-colors cursor-pointer">
                  Developer Tools
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('marketplace', { category: 'SaaS' })} className="hover:text-white transition-colors cursor-pointer">
                  SaaS Starter Kits
                </button>
              </li>
            </ul>
          </div>

          {/* Creators & Custom */}
          <div>
            <h4 className="text-sm font-semibold text-white">Platform</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('upload')} className="hover:text-white transition-colors cursor-pointer">
                  Upload Software
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('custom')} className="hover:text-white transition-colors cursor-pointer">
                  Custom Development
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('pricing')} className="hover:text-white transition-colors cursor-pointer">
                  Seller Pricing
                </button>
              </li>
              <li>
                <button type="button" onClick={resetDemoData} className="hover:text-white transition-colors cursor-pointer">
                  Reset Demo Data
                </button>
              </li>
            </ul>
          </div>

          {/* Dashboards */}
          <div>
            <h4 className="text-sm font-semibold text-white">Dashboards</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => switchRole('buyer', true)} className="hover:text-white transition-colors cursor-pointer">
                  Buyer Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={() => switchRole('seller', true)} className="hover:text-white transition-colors cursor-pointer">
                  Seller Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={() => switchRole('admin', true)} className="hover:text-white transition-colors cursor-pointer">
                  Admin Console
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>© 2026 SOFTIVANZA. Prototype demo using local browser storage.</span>
          <span>Promo code for checkout demo: <strong className="font-mono text-[#9B87FF]">SOFT20</strong></span>
        </div>
      </div>
    </footer>
  );
};
