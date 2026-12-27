import React, { useEffect, useState } from 'react';
import {
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';

type SellerTab = 'listings' | 'requests' | 'orders' | 'settings';

export const SellerDashboard: React.FC = () => {
  const {
    products,
    sellerOrders,
    sellerRequests,
    currentUser,
    updateCurrentUser,
    deleteProduct,
    requestConfirm,
    navigate,
    setAuthModalOpen,
    pushToast,
  } = useStore();

  const [tab, setTab] = useState<SellerTab>('listings');
  const [name, setName] = useState(currentUser?.name || '');
  const [company, setCompany] = useState(currentUser?.company || '');
  const [payoutNote, setPayoutNote] = useState(currentUser?.payoutNote || '');
  const [role, setRole] = useState<UserRole>(currentUser?.role || 'seller');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(currentUser?.name || '');
    setCompany(currentUser?.company || '');
    setPayoutNote(currentUser?.payoutNote || '');
    setRole(currentUser?.role || 'seller');
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white">Sign in to open your Seller Studio</h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage your published listings and view incoming customization requests.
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

  const myProducts = products.filter((p) => p.sellerId === currentUser.uid);
  const totalDownloads = myProducts.reduce((s, p) => s + p.downloads, 0);

  const tabs: { id: SellerTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'listings', label: 'My Listings', icon: <Package className="h-4 w-4" />, count: myProducts.length },
    { id: 'requests', label: 'Custom Requests', icon: <Wrench className="h-4 w-4" />, count: sellerRequests.length },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="h-4 w-4" />, count: sellerOrders.length },
    { id: 'settings', label: 'Store Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCurrentUser({ name, company, payoutNote, role });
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
          <div className="text-xs font-medium text-[#9B87FF]">Seller Studio</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            {currentUser.company || currentUser.name}
          </h1>
          <p className="mt-1 text-xs text-slate-400">{currentUser.email}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('upload')}
          className="inline-flex items-center gap-1.5 rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Upload Software
        </button>
      </div>

      {/* Live KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[
          { label: 'Published listings', value: myProducts.length },
          { label: 'Recorded downloads', value: totalDownloads.toLocaleString() },
          { label: 'Incoming requests', value: sellerRequests.length },
        ].map((k) => (
          <div key={k.label} className="surface-card rounded-xl p-5">
            <div className="text-xs text-slate-400">{k.label}</div>
            <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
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
              {t.count !== undefined && (
                <span className="font-mono text-xs opacity-70 tabular-nums">{t.count}</span>
              )}
            </button>
          ))}
        </aside>

        <div className="min-w-0 space-y-6">
          {tab === 'listings' && (
            myProducts.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center">
                <h3 className="text-sm font-semibold text-white">No listings yet</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Publish your first free or paid software listing to appear in the Marketplace.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('upload')}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Upload software
                </button>
              </div>
            ) : (
              <div className="surface-card overflow-hidden rounded-xl">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                        <th className="px-5 py-3 font-medium">Listing</th>
                        <th className="px-5 py-3 font-medium">Price</th>
                        <th className="px-5 py-3 font-medium">Downloads</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {myProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3.5">
                            <button
                              type="button"
                              onClick={() => navigate('detail', { productId: p.id })}
                              className="font-medium text-white hover:text-[#B8AAFF] cursor-pointer"
                            >
                              {p.name}
                            </button>
                            <div className="text-xs text-slate-500">{p.category} · v{p.version}</div>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-white tabular-nums">
                            {p.isFree ? <span className="text-emerald-400">FREE</span> : `$${p.price}`}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-300 tabular-nums">
                            {p.downloads.toLocaleString()}
                          </td>
                          <td className="px-5 py-3.5 text-xs capitalize text-emerald-400">{p.status}</td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                requestConfirm({
                                  title: `Delete ${p.name}?`,
                                  message: 'This permanently deletes your listing from Firestore.',
                                  confirmLabel: 'Delete listing',
                                  variant: 'danger',
                                  onConfirm: () => {
                                    deleteProduct(p.id).catch((err) =>
                                      pushToast('error', 'Delete failed', err instanceof Error ? err.message : undefined)
                                    );
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}

          {tab === 'requests' && (
            sellerRequests.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center">
                <h3 className="text-sm font-semibold text-white">No customization requests yet</h3>
                <p className="mt-1 text-xs text-slate-400">
                  When buyers submit a customization request on one of your listings, it appears here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sellerRequests.map((req) => (
                  <div key={req.id} className="surface-card rounded-xl p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono text-[#B8AAFF]">{req.id.slice(0, 8)}</span>
                          <span>·</span>
                          <span>From {req.buyerName}</span>
                          {req.buyerEmail && (
                            <>
                              <span>·</span>
                              <span>{req.buyerEmail}</span>
                            </>
                          )}
                        </div>
                        <h3 className="mt-1 text-base font-semibold text-white">{req.title}</h3>
                      </div>
                      <span className="text-xs font-medium text-emerald-400">{req.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">{req.description}</p>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                      <span>Budget: <strong className="text-white">{req.budget}</strong></span>
                      <span>Timeline: <strong className="text-white">{req.timeline}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'orders' && (
            sellerOrders.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center">
                <h3 className="text-sm font-semibold text-white">No orders or earnings yet</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Online checkout and seller payouts are coming soon.
                </p>
              </div>
            ) : (
              <div className="surface-card overflow-hidden rounded-xl">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                        <th className="px-5 py-3 font-medium">Order</th>
                        <th className="px-5 py-3 font-medium">Buyer</th>
                        <th className="px-5 py-3 font-medium">Items</th>
                        <th className="px-5 py-3 text-right font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {sellerOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="px-5 py-3.5 font-mono text-xs text-[#B8AAFF]">{o.id}</td>
                          <td className="px-5 py-3.5 text-slate-300">{o.buyerName}</td>
                          <td className="px-5 py-3.5 text-white">{o.items.map((i) => i.productName).join(', ')}</td>
                          <td className="px-5 py-3.5 text-right font-mono text-white tabular-nums">${o.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}

          {tab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="surface-card max-w-xl rounded-xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-white">Store settings</h3>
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
                <label className="mb-1.5 block text-xs text-slate-400">Studio / company name</label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Payout note (coming soon)</label>
                <input
                  value={payoutNote}
                  onChange={(e) => setPayoutNote(e.target.value)}
                  placeholder="Optional reference — payouts not live yet"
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
                  <option value="seller">Seller</option>
                  <option value="buyer">Buyer</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg accent-gradient px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save store settings'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
