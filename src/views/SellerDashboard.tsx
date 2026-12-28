import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Mail,
  MessageSquare,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Wrench,
} from 'lucide-react';
import { RequestThreadPanel } from '../components/RequestThreadPanel';
import { useStore } from '../context/StoreContext';
import {
  buildContactMailto,
  CONTACT_EMAIL,
  formatPKR,
  MANUAL_PAYMENT_NOTICE,
} from '../data/catalog';
import { RequestStatus, UserRole } from '../types';

type SellerTab = 'listings' | 'requests' | 'orders' | 'settings';

export const SellerDashboard: React.FC = () => {
  const {
    products,
    sellerOrders,
    sellerRequests,
    sellerUnreadCount,
    currentUser,
    updateCurrentUser,
    updateRequestStatus,
    deleteProduct,
    requestConfirm,
    navigate,
    setAuthModalOpen,
    pushToast,
  } = useStore();

  const [tab, setTab] = useState<SellerTab>(sellerUnreadCount > 0 ? 'requests' : 'listings');
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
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
          Manage your published listings and reply to incoming customization requests.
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
  const unreadLabel = sellerUnreadCount > 99 ? '99+' : String(sellerUnreadCount);

  const tabs: {
    id: SellerTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
    unread?: number;
  }[] = [
    { id: 'listings', label: 'My Listings', icon: <Package className="h-4 w-4" />, count: myProducts.length },
    {
      id: 'requests',
      label: 'Custom Requests',
      icon: <Wrench className="h-4 w-4" />,
      count: sellerRequests.length,
      unread: sellerUnreadCount,
    },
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
          { label: 'Unread requests & replies', value: sellerUnreadCount },
        ].map((k) => (
          <div key={k.label} className="surface-card rounded-xl p-5">
            <div className="text-xs text-slate-400">{k.label}</div>
            <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">{k.value}</div>
          </div>
        ))}
      </div>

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

        <div className="min-w-0 space-y-6">
          {tab === 'listings' && (
            myProducts.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center">
                <h3 className="text-sm font-semibold text-white">No listings yet</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Publish your first free or paid PKR software listing to appear in the Marketplace.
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
                            {p.isFree ? <span className="text-emerald-400">FREE (Rs 0)</span> : formatPKR(p.price)}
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
                  When buyers submit a customization request on one of your listings, it appears here with a live chat thread. Need help? Contact{' '}
                  <a href={buildContactMailto('SOFTIVANZA Seller Support')} className="text-[#B8AAFF] underline">
                    {CONTACT_EMAIL}
                  </a>.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sellerRequests.map((req) => {
                  const isOpen = openThreadId === req.id;
                  const unread = req.unreadForSeller ?? 0;
                  return (
                    <div key={req.id} className="surface-card rounded-xl p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span className="font-mono text-[#B8AAFF]">{req.id.slice(0, 8)}</span>
                            <span>·</span>
                            <span>From {req.buyerName}</span>
                            {req.buyerEmail && (
                              <>
                                <span>·</span>
                                <span>{req.buyerEmail}</span>
                              </>
                            )}
                            {unread > 0 && (
                              <span className="rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-300 tabular-nums">
                                {unread > 99 ? '99+' : unread} unread
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 text-base font-semibold text-white">{req.title}</h3>
                        </div>
                        <select
                          value={req.status}
                          aria-label="Request status"
                          onChange={(e) => {
                            const nextStatus = e.target.value as RequestStatus;
                            updateRequestStatus(req.id, nextStatus).catch((err) =>
                              pushToast('error', 'Status update failed', err instanceof Error ? err.message : undefined)
                            );
                          }}
                          className="rounded-lg border border-white/[0.1] bg-[#0D1019] px-2.5 py-1 text-xs font-medium text-emerald-300 focus:border-[#795BFF] focus:outline-none cursor-pointer"
                        >
                          <option value="Open">Open</option>
                          <option value="In Review">In Review</option>
                          <option value="Completed">Completed</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                      <p className="mt-2 text-sm text-slate-400">{req.description}</p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                          <span>Budget: <strong className="text-white">{req.budget}</strong></span>
                          <span>Timeline: <strong className="text-white">{req.timeline}</strong></span>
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
                          <span>{isOpen ? 'Hide thread' : 'Reply in thread'}</span>
                          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                      </div>

                      <RequestThreadPanel
                        request={req}
                        viewerRole="seller"
                        isOpen={isOpen}
                      />
                    </div>
                  );
                })}
              </div>
            )
          )}

          {tab === 'orders' && (
            sellerOrders.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center">
                <h3 className="text-sm font-semibold text-white">No automated orders yet</h3>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
                  {MANUAL_PAYMENT_NOTICE}
                </p>
                <a
                  href={buildContactMailto('SOFTIVANZA Seller Payout & Support')}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#0D1019] px-4 py-2 text-xs font-semibold text-[#B8AAFF] hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {CONTACT_EMAIL}
                </a>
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
                          <td className="px-5 py-3.5 text-right font-mono text-white tabular-nums">{formatPKR(o.total)}</td>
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
                <label className="mb-1.5 block text-xs text-slate-400">Manual payment instructions note (optional)</label>
                <input
                  value={payoutNote}
                  onChange={(e) => setPayoutNote(e.target.value)}
                  placeholder="Optional internal note — share account details privately with buyers"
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
