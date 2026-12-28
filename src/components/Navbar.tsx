import React, { useState } from 'react';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  UserCircle2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { RouteView } from '../types';

export const Navbar: React.FC = () => {
  const {
    view,
    navigate,
    cartCount,
    unreadNotificationCount,
    setCartOpen,
    setAuthModalOpen,
    currentUser,
    logout,
    isBackendConfigured,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const badgeText = unreadNotificationCount > 99 ? '99+' : String(unreadNotificationCount);
  const dashboardAriaLabel =
    unreadNotificationCount > 0
      ? `Dashboard — ${unreadNotificationCount} unread ${unreadNotificationCount === 1 ? 'notification' : 'notifications'}`
      : 'Dashboard';

  const navItems: { label: string; target: RouteView }[] = [
    { label: 'Marketplace', target: 'marketplace' },
    { label: 'Custom Dev', target: 'custom' },
    { label: 'Pricing', target: 'pricing' },
    { label: 'Upload', target: 'upload' },
  ];

  const handleNav = (target: RouteView) => {
    navigate(target);
    setMobileOpen(false);
  };

  return (
    <header className="glass-nav sticky top-0 z-40 border-b border-white/[0.07]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg accent-gradient shadow-[0_0_20px_rgba(121,91,255,0.35)]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" stroke="white" strokeWidth="2.1" strokeLinejoin="round" />
              <path d="M12 12L20 7.5M12 12V21M12 12L4 7.5" stroke="white" strokeWidth="1.8" strokeLinejoin="round" strokeOpacity="0.85" />
            </svg>
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight text-white">
            SOFTIVANZA
          </span>
        </button>

        {/* Primary Navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {navItems.map((item) => {
            const active = view === item.target;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-[2px] accent-gradient rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {currentUser && (
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              aria-label={dashboardAriaLabel}
              className={`relative hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'dashboard'
                  ? 'border-[#795BFF]/60 bg-[#795BFF]/15 text-white'
                  : 'border-white/[0.08] bg-[#151925] text-slate-300 hover:text-white hover:border-white/20'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-[#9B87FF]" />
              <span>Dashboard</span>
              {unreadNotificationCount > 0 && (
                <span className="ml-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1.5 font-mono text-[10px] font-semibold text-white tabular-nums">
                  {badgeText}
                </span>
              )}
            </button>
          )}

          {/* Cart */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#151925] text-slate-200 transition-colors hover:border-white/20 hover:text-white shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full accent-gradient px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {/* Real Auth button */}
          {currentUser ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#151925] px-2.5 py-1.5 text-xs font-medium text-white hover:border-white/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.name}
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <UserCircle2 className="h-4 w-4 text-[#9B87FF]" />
                )}
                <span className="max-w-[110px] truncate">{currentUser.name}</span>
              </button>
              <button
                type="button"
                onClick={() => logout()}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#151925] text-slate-400 hover:border-white/20 hover:text-white shrink-0 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg accent-gradient px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(121,91,255,0.28)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCircle2 className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </button>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={
              currentUser && unreadNotificationCount > 0
                ? `Toggle menu — ${unreadNotificationCount} unread notifications`
                : 'Toggle menu'
            }
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#151925] text-slate-200 lg:hidden shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            {currentUser && unreadNotificationCount > 0 && !mobileOpen && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[9px] font-bold text-white tabular-nums">
                {badgeText}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Subtle backend connection notice */}
      {!isBackendConfigured && (
        <div className="border-t border-amber-500/20 bg-amber-500/[0.07] px-4 py-1.5 text-center text-xs text-amber-200">
          Backend not connected yet — add your <span className="font-mono">VITE_FIREBASE_*</span> environment variables to enable live auth, listings, and requests.
        </div>
      )}

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#0B0E17] px-4 pb-5 pt-3 lg:hidden animate-fade-up">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNav(item.target)}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  view === item.target
                    ? 'bg-[#795BFF]/15 text-white'
                    : 'text-slate-300 hover:bg-white/[0.04]'
                }`}
              >
                {item.label}
              </button>
            ))}
            {currentUser && (
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                aria-label={dashboardAriaLabel}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  view === 'dashboard'
                    ? 'bg-[#795BFF]/15 text-white'
                    : 'text-slate-300 hover:bg-white/[0.04]'
                }`}
              >
                <span>Dashboard</span>
                {unreadNotificationCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 font-mono text-[10px] font-semibold text-white tabular-nums">
                    {badgeText}
                  </span>
                )}
              </button>
            )}
          </nav>

          <div className="mt-4 border-t border-white/[0.07] pt-4">
            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="w-full rounded-lg border border-white/[0.12] py-2.5 text-sm font-medium text-slate-200"
              >
                Sign out ({currentUser.name})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthModalOpen(true);
                  setMobileOpen(false);
                }}
                className="w-full rounded-lg accent-gradient py-2.5 text-sm font-semibold text-white"
              >
                Sign in / Sign up
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
