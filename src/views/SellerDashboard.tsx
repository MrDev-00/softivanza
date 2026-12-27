import React, { useState } from 'react';
import {
  BarChart3,
  DollarSign,
  Package,
  Plus,
  Send,
  Settings,
  ShoppingBag,
  Star,
  Trash2,
  Wallet,
  Wrench,
} from 'lucide-react';
import { EarningsChart } from '../components/EarningsChart';
import { useStore } from '../context/StoreContext';

type SellerTab = 'overview' | 'products' | 'orders' | 'requests' | 'reviews' | 'payouts' | 'settings';

export const SellerDashboard: React.FC = () => {
  const {
    products,
    orders,
    requests,
    proposals,
    reviews,
    currentUser,
    updateCurrentUser,
    deleteProduct,
    requestConfirm,
    sendProposal,
    pushToast,
    navigate,
  } = useStore();

  const [tab, setTab] = useState<SellerTab>('overview');
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);
  const [propPrice, setPropPrice] = useState('1850');
  const [propTimeline, setPropTimeline] = useState('10 business days');
  const [propDeliverables, setPropDeliverables] = useState('');
  const [storeName, setStoreName] = useState(currentUser?.company || 'Kinetix Studio');
  const [payoutMethod, setPayoutMethod] = useState(currentUser?.payoutMethod || 'Stripe Connect · •••• 4821');
  const [availableBalance, setAvailableBalance] = useState(4280);

  const myProducts = products.filter((p) => p.sellerId === 'seller-1');
  const myOrders = orders.filter((o) => o.sellerId === 'seller-1');
  const myReviews = reviews.filter((r) => myProducts.some((p) => p.id === r.productId));
  const totalSales = myOrders.reduce((s, o) => s + o.total, 0);

  const tabs: { id: SellerTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Earnings', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'products', label: 'My Products', icon: <Package className="h-4 w-4" />, count: myProducts.length },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="h-4 w-4" />, count: myOrders.length },
    { id: 'requests', label: 'Custom Requests', icon: <Wrench className="h-4 w-4" />, count: requests.length },
    { id: 'reviews', label: 'Reviews', icon: <Star className="h-4 w-4" />, count: myReviews.length },
    { id: 'payouts', label: 'Payouts', icon: <Wallet className="h-4 w-4" /> },
    { id: 'settings', label: 'Store Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const handleSendProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequestId || !propDeliverables.trim()) {
      pushToast('error', 'Describe deliverables', 'Add clear scope notes before sending a proposal.');
      return;
    }
    sendProposal({
      requestId: activeRequestId,
      price: Number(propPrice) || 1500,
      timeline: propTimeline,
      deliverables: propDeliverables.trim(),
    });
    setActiveRequestId(null);
    setPropDeliverables('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <div className="text-xs font-medium text-[#9B87FF]">Seller Studio</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            {currentUser?.company || 'Kinetix Studio'}
          </h1>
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

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Active listings', value: myProducts.length },
          { label: 'Recent order rev', value: `$${totalSales.toLocaleString()}` },
          { label: 'Total downloads', value: myProducts.reduce((s, p) => s + p.downloads, 0).toLocaleString() },
          { label: 'Proposals sent', value: proposals.length },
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
          {tab === 'overview' && <EarningsChart />}

          {tab === 'products' && (
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="border-b border-white/[0.07] px-5 py-4 text-sm font-semibold text-white">
                Published software ({myProducts.length})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                      <th className="px-5 py-3 font-medium">Product</th>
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
                                message: 'This removes the listing from your studio and the Marketplace in this browser session.',
                                confirmLabel: 'Delete listing',
                                variant: 'danger',
                                onConfirm: () => deleteProduct(p.id),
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
          )}

          {tab === 'orders' && (
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="border-b border-white/[0.07] px-5 py-4 text-sm font-semibold text-white">
                Customer orders
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                      <th className="px-5 py-3 font-medium">Order</th>
                      <th className="px-5 py-3 font-medium">Buyer</th>
                      <th className="px-5 py-3 font-medium">Product</th>
                      <th className="px-5 py-3 text-right font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {myOrders.map((o) => (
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
          )}

          {tab === 'requests' && (
            <div className="space-y-4">
              {requests.map((req) => (
                <div key={req.id} className="surface-card rounded-xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono text-[#B8AAFF]">{req.id}</span>
                        <span>·</span>
                        <span>{req.buyerName}</span>
                        <span>·</span>
                        <span>{req.budget}</span>
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-white">{req.title}</h3>
                    </div>
                    <span className="text-xs font-medium text-emerald-400">{req.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-400">{req.description}</p>

                  {activeRequestId === req.id ? (
                    <form onSubmit={handleSendProposal} className="mt-4 space-y-3 rounded-xl border border-[#795BFF]/30 bg-[#0D1019] p-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs text-slate-400">Fixed price (USD)</label>
                          <input
                            type="number"
                            value={propPrice}
                            onChange={(e) => setPropPrice(e.target.value)}
                            className="w-full rounded-lg border border-white/[0.1] bg-[#151925] px-3 py-2 font-mono text-sm text-white focus:border-[#795BFF] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-400">Delivery timeline</label>
                          <input
                            value={propTimeline}
                            onChange={(e) => setPropTimeline(e.target.value)}
                            className="w-full rounded-lg border border-white/[0.1] bg-[#151925] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-slate-400">Deliverables &amp; milestones</label>
                        <textarea
                          rows={2}
                          value={propDeliverables}
                          onChange={(e) => setPropDeliverables(e.target.value)}
                          placeholder="Outline what is included, testing plan, and handover..."
                          className="w-full rounded-lg border border-white/[0.1] bg-[#151925] p-2.5 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                          required
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Send Proposal
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveRequestId(null)}
                          className="rounded-lg border border-white/[0.1] px-4 py-2 text-xs text-slate-300 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setActiveRequestId(req.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#795BFF]/40 bg-[#795BFF]/12 px-3.5 py-1.5 text-xs font-semibold text-[#D6CEFF] hover:bg-[#795BFF]/25 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Proposal
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-4">
              {myReviews.map((r) => (
                <div key={r.id} className="surface-card rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-white">{r.authorName}</div>
                    <div className="text-xs text-amber-400">★ {r.rating}.0</div>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">{r.comment}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'payouts' && (
            <div className="surface-card rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-400">Available for payout</div>
                  <div className="mt-1 font-display text-3xl font-bold text-white tabular-nums">
                    ${availableBalance.toLocaleString()}.00
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{payoutMethod}</div>
                </div>
                <button
                  type="button"
                  disabled={availableBalance === 0}
                  onClick={() => {
                    pushToast('success', 'Payout initiated', `$${availableBalance.toLocaleString()} queued to ${payoutMethod}.`);
                    setAvailableBalance(0);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#090B12] hover:bg-emerald-400 disabled:opacity-40 cursor-pointer"
                >
                  <DollarSign className="h-4 w-4" />
                  Withdraw balance
                </button>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateCurrentUser({ company: storeName, payoutMethod });
              }}
              className="surface-card max-w-xl rounded-xl p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-white">Store settings</h3>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Studio / seller display name</label>
                <input
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Payout destination</label>
                <input
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg accent-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Save store settings
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
