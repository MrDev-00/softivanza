import React, { useState } from 'react';
import {
  Check,
  Download,
  Heart,
  MessageSquare,
  Package,
  Send,
  Settings,
  ShoppingBag,
  Wrench,
  X,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

type BuyerTab = 'purchases' | 'downloads' | 'wishlist' | 'requests' | 'proposals' | 'messages' | 'settings';

export const BuyerDashboard: React.FC = () => {
  const {
    orders,
    products,
    wishlist,
    requests,
    proposals,
    messages,
    currentUser,
    updateCurrentUser,
    downloadProduct,
    respondToProposal,
    sendMessage,
    navigate,
  } = useStore();

  const [tab, setTab] = useState<BuyerTab>('purchases');
  const [replyText, setReplyText] = useState('');
  const [settingsName, setSettingsName] = useState(currentUser?.name || 'Elena Rostova');
  const [settingsEmail, setSettingsEmail] = useState(currentUser?.email || 'elena@northline.io');
  const [settingsCompany, setSettingsCompany] = useState(currentUser?.company || 'Northline Labs');

  const buyerOrders = orders.filter((o) => o.buyerId === (currentUser?.id || 'user-buyer-1'));
  const purchasedIds = Array.from(
    new Set(buyerOrders.flatMap((o) => o.items.map((i) => i.productId)))
  );
  const downloadableProducts = products.filter(
    (p) => purchasedIds.includes(p.id) || p.isFree
  );
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const buyerRequests = requests.filter((r) => r.buyerId === (currentUser?.id || 'user-buyer-1'));
  const buyerProposals = proposals.filter((p) => p.buyerId === (currentUser?.id || 'user-buyer-1'));

  const tabs: { id: BuyerTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'purchases', label: 'Purchases', icon: <ShoppingBag className="h-4 w-4" />, count: buyerOrders.length },
    { id: 'downloads', label: 'Downloads', icon: <Download className="h-4 w-4" />, count: downloadableProducts.length },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart className="h-4 w-4" />, count: wishlistProducts.length },
    { id: 'requests', label: 'Requests', icon: <Wrench className="h-4 w-4" />, count: buyerRequests.length },
    { id: 'proposals', label: 'Proposals', icon: <Package className="h-4 w-4" />, count: buyerProposals.length },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="h-4 w-4" />, count: messages.length },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    sendMessage({
      threadId: 'REQ-2041',
      recipientName: 'Marcus Chen',
      subject: 'Re: Okta SSO & Confluence sync scope',
      body: replyText,
    });
    setReplyText('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <div className="text-xs font-medium text-[#9B87FF]">Buyer Workspace</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Welcome back, {currentUser?.name.split(' ')[0] || 'Elena'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('custom')}
          className="rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
        >
          New Custom Request
        </button>
      </div>

      {/* KPI Summary */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total orders', value: buyerOrders.length },
          { label: 'Total spent', value: `$${buyerOrders.reduce((s, o) => s + o.total, 0).toFixed(0)}` },
          { label: 'Active requests', value: buyerRequests.length },
          { label: 'Pending proposals', value: buyerProposals.filter((p) => p.status === 'Pending').length },
        ].map((k) => (
          <div key={k.label} className="surface-card rounded-xl p-5">
            <div className="text-xs text-slate-400">{k.label}</div>
            <div className="mt-2 font-display text-2xl font-bold text-white tabular-nums">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Layout */}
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
          {tab === 'purchases' && (
            <div className="surface-card overflow-hidden rounded-xl">
              <div className="border-b border-white/[0.07] px-5 py-4 text-sm font-semibold text-white">
                Order history
              </div>
              {buyerOrders.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  No purchases yet. Explore the marketplace to add licenses.
                </div>
              ) : (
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
                        <tr key={o.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3.5 font-mono text-xs text-[#B8AAFF]">{o.id}</td>
                          <td className="px-5 py-3.5 text-white">
                            {o.items.map((i) => `${i.productName} (${i.license})`).join(', ')}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">{o.date}</td>
                          <td className="px-5 py-3.5 text-xs text-emerald-400">{o.status}</td>
                          <td className="px-5 py-3.5 text-right font-mono font-medium text-white tabular-nums">
                            ${o.total.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'downloads' && (
            <div className="space-y-3">
              {downloadableProducts.map((p) => (
                <div key={p.id} className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-5">
                  <div>
                    <div className="text-sm font-semibold text-white">{p.name}</div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      v{p.version} · {p.category} · {p.isFree ? 'Free license' : 'Purchased license'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadProduct(p)}
                    className="inline-flex items-center gap-1.5 rounded-lg accent-gradient px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download package
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'wishlist' && (
            wishlistProducts.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-400">
                Your wishlist is empty. Click the heart icon on any software card to save it here.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {wishlistProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )
          )}

          {tab === 'requests' && (
            <div className="space-y-4">
              {buyerRequests.map((req) => (
                <div key={req.id} className="surface-card rounded-xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono text-[#B8AAFF]">{req.id}</span>
                        <span>·</span>
                        <span>{req.type === 'customize' ? `Customize ${req.productName}` : 'New Build'}</span>
                        <span>·</span>
                        <span>{req.createdAt}</span>
                      </div>
                      <h3 className="mt-1.5 text-base font-semibold text-white">{req.title}</h3>
                    </div>
                    <span className="text-xs font-semibold text-emerald-400">{req.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-400">{req.description}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span>Budget: <strong className="text-white">{req.budget}</strong></span>
                    <span>Timeline: <strong className="text-white">{req.timeline}</strong></span>
                    <span>Integrations: <strong className="text-slate-200">{req.integrations.join(', ')}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'proposals' && (
            <div className="space-y-4">
              {buyerProposals.length === 0 ? (
                <div className="surface-card rounded-xl p-10 text-center text-sm text-slate-400">
                  No proposals received yet. Switch to Seller role to send a proposal to an open request.
                </div>
              ) : (
                buyerProposals.map((prop) => (
                  <div key={prop.id} className="surface-card rounded-xl p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono text-[#B8AAFF]">{prop.id}</span>
                          <span>·</span>
                          <span>From {prop.sellerName}</span>
                          <span>·</span>
                          <span>{prop.timeline}</span>
                        </div>
                        <h3 className="mt-1.5 text-base font-semibold text-white">{prop.requestTitle}</h3>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-xl font-bold text-white tabular-nums">
                          ${prop.price.toLocaleString()}
                        </div>
                        <div
                          className={`text-xs font-medium ${
                            prop.status === 'Accepted'
                              ? 'text-emerald-400'
                              : prop.status === 'Declined'
                              ? 'text-rose-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {prop.status}
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{prop.deliverables}</p>
                    {prop.status === 'Pending' && (
                      <div className="mt-5 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => respondToProposal(prop.id, 'Accepted')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#090B12] hover:bg-emerald-400 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept Proposal
                        </button>
                        <button
                          type="button"
                          onClick={() => respondToProposal(prop.id, 'Declined')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'messages' && (
            <div className="surface-card rounded-xl p-5 space-y-5">
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <div key={msg.id} className="rounded-xl border border-white/[0.06] bg-[#0D1019] p-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white">
                        {msg.senderName} <span className="font-normal text-slate-500">→ {msg.recipientName}</span>
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">{msg.timestamp}</span>
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#B8AAFF]">{msg.subject}</div>
                    <p className="mt-1.5 text-sm text-slate-300">{msg.body}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendReply} className="flex gap-2 border-t border-white/[0.07] pt-4">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Send a reply to Marcus Chen..."
                  className="flex-1 rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateCurrentUser({
                  name: settingsName,
                  email: settingsEmail,
                  company: settingsCompany,
                });
              }}
              className="surface-card max-w-xl rounded-xl p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-white">Account settings</h3>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Display name</label>
                <input
                  value={settingsName}
                  onChange={(e) => setSettingsName(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Email</label>
                <input
                  type="email"
                  value={settingsEmail}
                  onChange={(e) => setSettingsEmail(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Company</label>
                <input
                  value={settingsCompany}
                  onChange={(e) => setSettingsCompany(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg accent-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Save changes
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
