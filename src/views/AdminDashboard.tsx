import React, { useState } from 'react';
import {
  Check,
  CreditCard,
  FolderPlus,
  Layers,
  ShieldAlert,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

type AdminTab = 'moderation' | 'featured' | 'users' | 'sellers' | 'orders' | 'categories';

export const AdminDashboard: React.FC = () => {
  const {
    products,
    users,
    orders,
    categories,
    moderateProduct,
    toggleFeatured,
    addCategory,
    deleteCategory,
    requestConfirm,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('moderation');
  const [newCategory, setNewCategory] = useState('');

  const pendingCount = products.filter((p) => p.status === 'pending').length;
  const gmv = orders.reduce((s, o) => s + o.total, 0);
  const sellers = users.filter((u) => u.role === 'seller');

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'moderation', label: 'Moderation', icon: <ShieldAlert className="h-4 w-4" />, count: pendingCount },
    { id: 'featured', label: 'Featured', icon: <Star className="h-4 w-4" /> },
    { id: 'users', label: 'Users', icon: <Users className="h-4 w-4" />, count: users.length },
    { id: 'sellers', label: 'Sellers', icon: <Store className="h-4 w-4" />, count: sellers.length },
    { id: 'orders', label: 'Orders & Txns', icon: <CreditCard className="h-4 w-4" />, count: orders.length },
    { id: 'categories', label: 'Categories', icon: <Layers className="h-4 w-4" />, count: categories.length },
  ];

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    addCategory(newCategory);
    setNewCategory('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/[0.07] pb-6">
        <div className="text-xs font-medium text-[#9B87FF]">Admin Console</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">Marketplace Operations</h1>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total products', value: products.length },
          { label: 'Pending review', value: pendingCount },
          { label: 'Registered users', value: users.length },
          { label: 'Gross volume', value: `$${gmv.toFixed(0)}` },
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

        <div className="min-w-0">
          {tab === 'moderation' && (
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="border-b border-white/[0.07] px-5 py-4 text-sm font-semibold text-white">
                Product moderation queue
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[660px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                      <th className="px-5 py-3 font-medium">Listing</th>
                      <th className="px-5 py-3 font-medium">Seller</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-white">{p.name}</div>
                          <div className="text-xs text-slate-500">{p.category} · {p.isFree ? 'FREE' : `$${p.price}`}</div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-300">{p.sellerName}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`text-xs font-medium capitalize ${
                              p.status === 'approved'
                                ? 'text-emerald-400'
                                : p.status === 'pending'
                                ? 'text-amber-400'
                                : 'text-rose-400'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {p.status !== 'approved' && (
                              <button
                                type="button"
                                onClick={() => moderateProduct(p.id, 'approved')}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Approve
                              </button>
                            )}
                            {p.status !== 'rejected' && (
                              <button
                                type="button"
                                onClick={() =>
                                  requestConfirm({
                                    title: `Reject ${p.name}?`,
                                    message: 'Rejected listings are hidden from public Marketplace search until re-approved.',
                                    confirmLabel: 'Reject listing',
                                    variant: 'danger',
                                    onConfirm: () => moderateProduct(p.id, 'rejected'),
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 border border-rose-500/30 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'featured' && (
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="border-b border-white/[0.07] px-5 py-4 text-sm font-semibold text-white">
                Homepage featured products
              </div>
              <div className="divide-y divide-white/[0.05]">
                {products.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div>
                      <div className="text-sm font-medium text-white">{p.name}</div>
                      <div className="text-xs text-slate-400">{p.category} · {p.downloads.toLocaleString()} downloads</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFeatured(p.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        p.featured
                          ? 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                          : 'border-white/[0.1] bg-[#0D1019] text-slate-400 hover:text-white'
                      }`}
                    >
                      <Star className={`h-3.5 w-3.5 ${p.featured ? 'fill-amber-400' : ''}`} />
                      {p.featured ? 'Featured' : 'Set featured'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="border-b border-white/[0.07] px-5 py-4 text-sm font-semibold text-white">
                All users ({users.length})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                      <th className="px-5 py-3 font-medium">Name</th>
                      <th className="px-5 py-3 font-medium">Email</th>
                      <th className="px-5 py-3 font-medium">Role</th>
                      <th className="px-5 py-3 font-medium">Plan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-5 py-3.5 font-medium text-white">{u.name}</td>
                        <td className="px-5 py-3.5 text-slate-400">{u.email}</td>
                        <td className="px-5 py-3.5 capitalize text-[#B8AAFF]">{u.role}</td>
                        <td className="px-5 py-3.5 text-slate-300">{u.plan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'sellers' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {sellers.map((s) => (
                <div key={s.id} className="surface-card rounded-xl p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-semibold text-white">{s.name}</div>
                      <div className="text-xs text-slate-400">{s.company}</div>
                    </div>
                    <span className={`text-xs font-medium ${s.verified ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {s.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs text-slate-400">
                    <span>Total earned</span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      ${(s.totalEarned || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'orders' && (
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="flex items-center gap-2 border-b border-white/[0.07] px-5 py-4 text-sm font-semibold text-white">
                <ShoppingBag className="h-4 w-4 text-[#9B87FF]" />
                Orders &amp; transactions
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-xs text-slate-400">
                      <th className="px-5 py-3 font-medium">Order</th>
                      <th className="px-5 py-3 font-medium">Buyer</th>
                      <th className="px-5 py-3 font-medium">Date</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 text-right font-medium">Gross</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#B8AAFF]">{o.id}</td>
                        <td className="px-5 py-3.5 text-slate-300">{o.buyerName}</td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">{o.date}</td>
                        <td className="px-5 py-3.5 text-xs text-emerald-400">{o.status}</td>
                        <td className="px-5 py-3.5 text-right font-mono text-white tabular-nums">${o.total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="surface-card rounded-xl p-6 space-y-5">
              <form onSubmit={handleAddCategory} className="flex gap-2.5">
                <input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Add new category (e.g. FinTech)"
                  className="flex-1 rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              <div className="divide-y divide-white/[0.05] rounded-xl border border-white/[0.06] bg-[#0D1019]">
                {categories.map((cat) => (
                  <div key={cat} className="flex items-center justify-between px-4 py-3 text-sm">
                    <span className="font-medium text-white">{cat}</span>
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: `Remove "${cat}" category?`,
                          message: 'Existing products keep their label until edited.',
                          confirmLabel: 'Remove',
                          variant: 'danger',
                          onConfirm: () => deleteCategory(cat),
                        })
                      }
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                      aria-label={`Remove ${cat}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
