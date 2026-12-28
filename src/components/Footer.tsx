import React from 'react';
import { Mail } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildContactMailto, CONTACT_EMAIL } from '../data/catalog';

export const Footer: React.FC = () => {
  const { navigate, currentUser, setAuthModalOpen } = useStore();

  return (
    <footer className="mt-20 border-t border-white/[0.07] bg-[#07090F]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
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
              Buy &amp; sell ready-made software, explore free apps like Evora, and request custom builds in Pakistan with PKR pricing.
            </p>
            <div className="mt-4">
              <a
                href={buildContactMailto('SOFTIVANZA Inquiry')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#B8AAFF] hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>{CONTACT_EMAIL}</span>
              </a>
            </div>
          </div>

          {/* Marketplace */}
          <div>
            <h4 className="text-sm font-semibold text-white">Marketplace</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('marketplace', { category: 'All' })} className="hover:text-white transition-colors cursor-pointer">
                  Browse Listings
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('detail', { productId: 'evora' })} className="hover:text-white transition-colors cursor-pointer">
                  Evora (Free App)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('marketplace', { category: 'AI' })} className="hover:text-white transition-colors cursor-pointer">
                  AI Tools
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('marketplace', { category: 'Developer Tools' })} className="hover:text-white transition-colors cursor-pointer">
                  Developer Tools
                </button>
              </li>
            </ul>
          </div>

          {/* Platform & Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white">Platform &amp; Support</h4>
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
                  Pricing (PKR)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (currentUser ? navigate('dashboard') : setAuthModalOpen(true))}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {currentUser ? 'Your Dashboard' : 'Sign in'}
                </button>
              </li>
              <li>
                <a
                  href={buildContactMailto('SOFTIVANZA Support & Payment Details')}
                  className="hover:text-white transition-colors"
                >
                  Contact Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>© 2026 SOFTIVANZA. All rights reserved.</span>
          <span>
            Manual payment &amp; order support:{' '}
            <a
              href={buildContactMailto('SOFTIVANZA Manual Payment Details')}
              className="text-slate-300 underline decoration-white/20 underline-offset-2 hover:text-white"
            >
              {CONTACT_EMAIL}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};
