import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  Heart,
  MessageSquare,
  Settings,
  ShoppingBag,
  Trash2,
  Wrench,
} from 'lucide-react';
import { ManualPaymentBox } from '../components/ManualPaymentBox';
import { ProductCard } from '../components/ProductCard';
import { RequestThreadPanel } from '../components/RequestThreadPanel';
import { UpdatePromptBanner } from '../components/UpdatePromptBanner';
import { useStore } from '../context/StoreContext';
import {
  buildContactMailto,
  CONTACT_EMAIL,
  formatPKR,
} from '../data/catalog';
import { UserRole } from '../types';

type BuyerTab = 'orders' | 'requests' | 'wishlist' | 'settings';

export const BuyerDashboard: React.FC = () => {
  const {
    buyerOrders,
    buyerRequests,
    buyerUnreadCount,
    products,
    wishlist,
    currentUser,
    updateCurrentUser,
    deleteCustomRequest,
    requestConfirm,
    navigate,
    setAuthModalOpen,
    pushToast,
    checkListingForUpdates,
    isListingUpdateDismissed,
  } = useStore();

  const [tab, setTab] = useState<BuyerTab>('requests');
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [name, setName] = useState(currentUser?.name || '');
  const [company, setCompany] = useState(currentUser?.company || '');
  const [role, setRole] = useState<UserRole>(currentUser?.role || 'buyer');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(currentUser?.name || '');
    setCompany(currentUser?.company || '');
    setRole(currentUser?.role || 'buyer');
  }, [currentUser]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  // Tracked products: wishlisted or linked to buyer's custom requests
  const trackedProducts = useMemo(() => {
    const reqProdIds = new Set(
      buyerRequests.map((r) => r.productId).filter((id): id is string => Boolean(id))
    );
    return products.filter(
      (p) => p.githubRepoUrl && (wishlist.includes(p.id) || reqProdIds.has(p.id))
    );
  }, [products, wishlist, buyerRequests]);

  // Auto-check GitHub releases (throttled every 6 hours) for buyer's tracked listings
  useEffect(() => {
    if (!currentUser || trackedProducts.length === 0) return;
    trackedProducts.forEach((p) => {
      checkListingForUpdates(p, false).catch(() => {
        // Non-fatal
      });
    });
  }, [currentUser?.uid, trackedProducts, checkListingForUpdates]);

  const pendingUpdates = useMemo(
    () =>
      trackedProducts.filter(
        (p) => p.updateAvailable && !isListingUpdateDismissed(p)
      ),
    [trackedProducts, isListingUpdateDismissed]
  );

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">Sign in to view your dashboard</h1>
        <p className="mt-2 text-sm text-slate-400">
          Your orders, saved wishlist, and customization requests are tied to your account.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="mt-6 rounded-xl accent-gradient px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          Sign in
        </button>
      </div>
    );
  }

  const unreadLabel = buyerUnreadCount > 99 ? '99+' : String(buyerUnreadCount);

  const tabs: {
    id: BuyerTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
    unread?: number;
  }[] = [
    {
      id: 'requests',
      label: 'Custom Requests',
      icon: <Wrench className="h-4 w-4" />,
      count: buyerRequests.length,
      unread: buyerUnreadCount,
    },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="h-4 w-4" />, count: buyerOrders.length },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart className="h-4 w-4" />, count: wishlistProducts.length },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCurrentUser({ name, company, role });
    } catch (err) {
      pushToast('error', 'Failed to save settings', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <div className="text-xs font-medium text-[#9B87FF]">Buyer Dashboard</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            {currentUser.name}
          </h1>
          <p className="mt-1 text-xs text-slate-400">{currentUser.email}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('custom')}
            className="rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            New Custom Request
          </button>
          <button
            type="button"
            onClick={() => navigate('marketplace')}
            className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
          >
            Browse Marketplace
          </button>
        </div>
      </div>

      {/* Live KPI Summary */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[
          { label: 'Custom requests', value: buyerRequests.length },
          { label: 'Unread replies', value: buyerUnreadCount },
          { label: 'Wishlist items', value: wishlistProducts.length },
        ].map((k) => (
          <div key={k.label} className="surface-card rounded-xl p-5">
            <div className="text-xs text-slate-400">{k.label}</div>
            <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Software Updates for Tracked / Wishlisted Listings */}
      {pendingUpdates.length > 0 && (
        <div className="mt-6 space-y-3">
          {pendingUpdates.map((prod) => (
            <div key={prod.id}>
              <div className="mb-1.5 flex items-center justify-between text-xs text-slate-300">
                <span>
                  New release for <strong className="text-white">{prod.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => navigate('detail', { productId: prod.id })}
                  className="text-[#B8AAFF] underline cursor-pointer"
                >
                  Open listing
                </button>
              </div>
              <UpdatePromptBanner product={prod} />
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-label={
                t.unread && t.unread > 0
                  ? `${t.label} — ${t.unread} unread`
                  : t.label
              }
              className={`flex items-center justify-between gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-[#795BFF]/18 text-white'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                {t.icon}
                {t.label}
              </span>
              <span className="inline-flex items-center gap-1.5">
                {t.unread !== undefined && t.unread > 0 && (
                  <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1.5 font-mono text-[10px] font-semibold text-white tabular-nums">
                    {unreadLabel}
                  </span>
                )}
                {t.count !== undefined && (
                  <span className="font-mono text-xs opacity-70 tabular-nums">{t.count}</span>
                )}
              </span>
            </button>
          ))}
        </aside>

        <div className="min-w-0">
          {tab === 'requests' && (
            buyerRequests.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center">
                <h3 className="text-sm font-semibold text-white">No custom requests yet</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Submit a customization brief from any listing or the Custom Dev page, or email{' '}
                  <a href={buildContactMailto('SOFTIVANZA Custom Request Help')} className="text-[#B8AAFF] underline">
                    {CONTACT_EMAIL}
                  </a>.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('custom')}
                  className="mt-4 rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Create a request
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {buyerRequests.map((req) => {
                  const isOpen = openThreadId === req.id;
                  const unread = req.unreadForBuyer ?? 0;
                  return (
                    <div key={req.id} className="surface-card rounded-xl p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span className="font-mono text-[#B8AAFF]">{req.id.slice(0, 8)}</span>
                            <span>·</span>
                            <span>{req.type === 'customize' ? `Customize ${req.productName || 'listing'}` : 'New Build'}</span>
                            <span>·</span>
                            <span>{req.createdAt}</span>
                            {unread > 0 && (
                              <span className="rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-300 tabular-nums">
                                {unread > 99 ? '99+' : unread} unread
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 text-base font-semibold text-white">{req.title}</h3>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold text-emerald-400">{req.status}</span>
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: 'Delete this request?',
                                message: 'This permanently deletes your customization request from Firestore.',
                                confirmLabel: 'Delete',
                                variant: 'danger',
                                onConfirm: () => {
                                  deleteCustomRequest(req.id).catch((err) =>
                                    pushToast('error', 'Delete failed', err instanceof Error ? err.message : undefined)
                                  );
                                },
                              })
                            }
                            aria-label="Delete request"
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-slate-400">{req.description}</p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                          <span>Budget: <strong className="text-white">{req.budget}</strong></span>
                          <span>Timeline: <strong className="text-white">{req.timeline}</strong></span>
                          {req.integrations.length > 0 && (
                            <span>Integrations: <strong className="text-slate-200">{req.integrations.join(', ')}</strong></span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenThreadId(isOpen ? null : req.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            isOpen
                              ? 'border-[#795BFF] bg-[#795BFF]/18 text-white'
                              : 'border-white/[0.1] bg-[#0D1019] text-slate-200 hover:border-[#795BFF]/60'
                          }`}
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-[#9B87FF]" />
                          <span>{isOpen ? 'Hide thread' : 'Open chat thread'}</span>
                          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                      </div>

                      <RequestThreadPanel
                        request={req}
                        viewerRole="buyer"
                        isOpen={isOpen}
                      />
                    </div>
                  );
                })}
              </div>
            )
          )}

          {tab === 'orders' && (
            buyerOrders.length === 0 ? (
              <div className="surface-card rounded-xl p-6 sm:p-8 space-y-4">
                <div className="text-center">
                  <h3 className="text-sm font-semibold text-white">No orders recorded</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Orders are arranged manually with sellers outside SOFTIVANZA.
                  </p>
                </div>
                <ManualPaymentBox
                  title="5-step manual payment flow"
                  subject="SOFTIVANZA Order Payment Details"
                />
              </div>
            ) : (
              <div className="surface-card overflow-hidden rounded-xl">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                        <th className="px-5 py-3 font-medium">Order ID</th>
                        <th className="px-5 py-3 font-medium">Software</th>
                        <th className="px-5 py-3 font-medium">Date</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {buyerOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="px-5 py-3.5 font-mono text-xs text-[#B8AAFF]">{o.id}</td>
                          <td className="px-5 py-3.5 text-white">
                            {o.items.map((i) => `${i.productName} (${i.license})`).join(', ')}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">{o.date}</td>
                          <td className="px-5 py-3.5 text-xs text-emerald-400">{o.status}</td>
                          <td className="px-5 py-3.5 text-right font-mono font-medium text-white tabular-nums">
                            {formatPKR(o.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}

          {tab === 'wishlist' && (
            wishlistProducts.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-400">
                Your wishlist is empty. Save published listings using the heart icon.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {wishlistProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )
          )}

          {tab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="surface-card max-w-xl rounded-xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-white">Account settings</h3>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Display name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Company / team</label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Dashboard mode</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                >
                  <option value="buyer">Buyer</option>
                  <option value="seller">Seller</option>
                </select>
                <p className="mt-1 text-[11px] text-slate-500">
                  Saved to your Firestore profile so you can buy or sell with one account.
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg accent-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
