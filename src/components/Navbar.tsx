import React, { useState } from 'react';
import {
  LayoutDashboard,
  Menu,
  ShoppingBag,
  UserCircle2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Role, RouteView } from '../types';

export const Navbar: React.FC = () => {
  const {
    view,
    navigate,
    role,
    switchRole,
    cartCount,
    setCartOpen,
    setAuthModalOpen,
    currentUser,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; target: RouteView }[] = [
    { label: 'Marketplace', target: 'marketplace' },
    { label: 'Custom Dev', target: 'custom' },
    { label: 'Pricing', target: 'pricing' },
    { label: 'Upload', target: 'upload' },
  ];

  const roles: { id: Role; label: string }[] = [
    { id: 'buyer', label: 'Buyer' },
    { id: 'seller', label: 'Seller' },
    { id: 'admin', label: 'Admin' },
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

        {/* Actions: Role Switcher + Dashboard + Cart + Auth */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Demo Role Switcher */}
          <div
            className="hidden md:flex items-center rounded-lg border border-white/[0.08] bg-[#121622] p-0.5"
            role="group"
            aria-label="Switch demo role"
          >
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => switchRole(r.id, true)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  role === r.id
                    ? 'bg-[#795BFF] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Dashboard quick link */}
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            title={`Open ${role} dashboard`}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'dashboard'
                ? 'border-[#795BFF]/60 bg-[#795BFF]/15 text-white'
                : 'border-white/[0.08] bg-[#151925] text-slate-300 hover:text-white hover:border-white/20'
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5 text-[#9B87FF]" />
            <span className="hidden xl:inline">Dashboard</span>
          </button>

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

          {/* Auth */}
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg accent-gradient px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(121,91,255,0.28)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserCircle2 className="h-3.5 w-3.5" />
            <span className="max-w-[92px] truncate">
              {currentUser ? currentUser.name.split(' ')[0] : 'Sign in'}
            </span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#151925] text-slate-200 lg:hidden shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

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
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                view === 'dashboard'
                  ? 'bg-[#795BFF]/15 text-white'
                  : 'text-slate-300 hover:bg-white/[0.04]'
              }`}
            >
              <span>{role.charAt(0).toUpperCase() + role.slice(1)} Dashboard</span>
            </button>
          </nav>

          <div className="mt-4 border-t border-white/[0.07] pt-4">
            <div className="mb-2 text-xs text-slate-400">Switch demo role</div>
            <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-white/[0.08] bg-[#121622] p-1">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    switchRole(r.id, true);
                    setMobileOpen(false);
                  }}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    role === r.id ? 'bg-[#795BFF] text-white' : 'text-slate-400'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setAuthModalOpen(true);
                setMobileOpen(false);
              }}
              className="mt-3 w-full rounded-lg accent-gradient py-2.5 text-sm font-semibold text-white"
            >
              {currentUser ? `Account (${currentUser.name})` : 'Sign in / Sign up'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
