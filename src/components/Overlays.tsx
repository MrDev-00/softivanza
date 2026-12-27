import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { getLicensePrice, useStore } from '../context/StoreContext';
import { Order, Role } from '../types';
import { ProductVisual } from './ProductVisual';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[70] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto animate-fade-up flex items-start gap-3 rounded-xl border border-white/[0.1] bg-[#151925]/95 p-3.5 shadow-2xl backdrop-blur-xl"
        >
          {toast.type === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />}
          {toast.type === 'error' && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />}
          {toast.type === 'info' && <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9B87FF]" />}
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-white">{toast.title}</div>
            {toast.description && (
              <div className="mt-0.5 text-xs text-slate-400">{toast.description}</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-slate-500 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const ConfirmDialog: React.FC = () => {
  const { confirmState, closeConfirm } = useStore();
  if (!confirmState?.isOpen) return null;

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="surface-card w-full max-w-md rounded-2xl p-6 shadow-2xl animate-fade-up">
        <h3 className="text-lg font-semibold text-white">{confirmState.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{confirmState.message}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={closeConfirm}
            className="rounded-lg border border-white/[0.1] px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/[0.05] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              confirmState.onConfirm();
              closeConfirm();
            }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white cursor-pointer ${
              confirmState.variant === 'danger'
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'accent-gradient hover:opacity-90'
            }`}
          >
            {confirmState.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    products,
    removeFromCart,
    updateCartQty,
    cartSubtotal,
    setCheckoutOpen,
    navigate,
  } = useStore();

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={() => setCartOpen(false)} />
      <aside className="relative flex h-full w-full max-w-md flex-col border-l border-white/[0.08] bg-[#0D1019] shadow-2xl animate-slide-right">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#9B87FF]" />
            <h2 className="text-base font-semibold text-white">Your Cart</h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">({cart.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-[#151925] text-slate-400">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-white">Your cart is empty</h3>
              <p className="mt-1 max-w-[240px] text-xs text-slate-400">
                Browse ready-made SaaS kits, AI workflows, and developer tools to add licenses.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('marketplace');
                }}
                className="mt-5 rounded-lg accent-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Explore Marketplace
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const unitPrice = getLicensePrice(product.price, item.license);
                return (
                  <div
                    key={`${item.productId}-${item.license}`}
                    className="flex gap-3.5 rounded-xl border border-white/[0.07] bg-[#151925] p-3"
                  >
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                      <ProductVisual product={product} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="truncate text-sm font-medium text-white">{product.name}</h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.license)}
                          aria-label="Remove item"
                          className="text-slate-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400 capitalize">{item.license} license</div>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#0D1019] p-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, item.license, item.quantity - 1)}
                            className="flex h-6 w-6 items-center justify-center rounded text-slate-300 hover:bg-white/[0.07] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs text-white tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, item.license, item.quantity + 1)}
                            className="flex h-6 w-6 items-center justify-center rounded text-slate-300 hover:bg-white/[0.07] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold text-white tabular-nums">
                          {unitPrice === 0 ? 'FREE' : `$${(unitPrice * item.quantity).toLocaleString()}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-white/[0.07] bg-[#0A0D16] px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Subtotal</span>
              <span className="font-mono text-base font-semibold text-white tabular-nums">
                ${cartSubtotal.toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Use code <span className="font-mono text-[#9B87FF]">SOFT20</span> at checkout for 20% off.
            </p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="mt-4 w-full rounded-lg accent-gradient py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(121,91,255,0.3)] hover:opacity-90 transition-opacity cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export const CheckoutModal: React.FC = () => {
  const {
    checkoutOpen,
    setCheckoutOpen,
    cart,
    products,
    cartSubtotal,
    completeCheckout,
    pushToast,
    navigate,
    switchRole,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [cardName, setCardName] = useState('Elena Rostova');
  const [cardEmail, setCardEmail] = useState('elena@northline.io');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!checkoutOpen) return null;

  const discount = appliedPromo === 'SOFT20' ? Number((cartSubtotal * 0.2).toFixed(2)) : 0;
  const total = Number(Math.max(0, cartSubtotal - discount).toFixed(2));

  const applyPromo = () => {
    if (promoInput.trim().toUpperCase() === 'SOFT20') {
      setAppliedPromo('SOFT20');
      pushToast('success', 'Promo code applied', 'SOFT20 took 20% off your order.');
    } else {
      pushToast('error', 'Invalid promo code', 'Try SOFT20 for 20% off in this demo.');
    }
  };

  const handleClose = () => {
    setCheckoutOpen(false);
    setCompletedOrder(null);
    setPromoInput('');
    setAppliedPromo(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardName.trim() || !cardEmail.includes('@')) {
      pushToast('error', 'Complete billing details', 'Please provide your name and a valid email.');
      return;
    }
    const order = completeCheckout(appliedPromo || undefined);
    setCompletedOrder(order);
    pushToast('success', `Order ${order.id} confirmed`, 'Your software licenses are ready in Buyer Dashboard.');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="surface-card relative w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl animate-fade-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
          <h2 className="text-base font-semibold text-white">
            {completedOrder ? 'Order Confirmed' : 'Checkout'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {completedOrder ? (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-xl font-semibold text-white">
              Thank you — {completedOrder.id} is complete
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Your source code links and commercial license receipts have been added to your Buyer Dashboard.
            </p>
            <div className="mx-auto mt-6 max-w-sm rounded-xl border border-white/[0.07] bg-[#0D1019] p-4 text-left text-xs space-y-2">
              {completedOrder.items.map((i, idx) => (
                <div key={idx} className="flex justify-between text-slate-300">
                  <span>{i.productName} ({i.license}) × {i.quantity}</span>
                  <span className="font-mono text-white tabular-nums">${(i.unitPrice * i.quantity).toFixed(2)}</span>
                </div>
              ))}
              {completedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo ({completedOrder.promoCode})</span>
                  <span className="font-mono tabular-nums">-${completedOrder.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/[0.08] pt-2 text-sm font-semibold text-white">
                <span>Total Paid</span>
                <span className="font-mono tabular-nums">${completedOrder.total.toFixed(2)}</span>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  switchRole('buyer', true);
                }}
                className="rounded-lg accent-gradient px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Go to Downloads
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('marketplace');
                }}
                className="rounded-lg border border-white/[0.1] px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-6 p-6 md:grid-cols-5">
            <div className="space-y-4 md:col-span-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Full name</label>
                <input
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Receipt email</label>
                <input
                  type="email"
                  value={cardEmail}
                  onChange={(e) => setCardEmail(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Mock card number</label>
                <input
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 font-mono text-sm text-white focus:border-[#795BFF] focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2.5 text-xs text-emerald-300">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Prototype checkout — no real payment is charged.
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#0D1019] p-4 md:col-span-2">
              <div>
                <div className="text-xs font-semibold text-white">Order summary</div>
                <div className="mt-3 max-h-36 space-y-2 overflow-y-auto text-xs">
                  {cart.map((item) => {
                    const p = products.find((prod) => prod.id === item.productId);
                    if (!p) return null;
                    const u = getLicensePrice(p.price, item.license);
                    return (
                      <div key={`${item.productId}-${item.license}`} className="flex justify-between gap-2 text-slate-300">
                        <span className="truncate">{p.name} ×{item.quantity}</span>
                        <span className="font-mono text-white tabular-nums shrink-0">${(u * item.quantity).toFixed(0)}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Promo code */}
                <div className="mt-4 border-t border-white/[0.07] pt-3">
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                      <input
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="SOFT20"
                        className="w-full rounded-lg border border-white/[0.09] bg-[#151925] py-1.5 pl-8 pr-2 font-mono text-xs uppercase text-white placeholder:text-slate-500 focus:border-[#795BFF] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyPromo}
                      className="rounded-lg border border-white/[0.1] bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/[0.1] cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-white/[0.07] pt-3 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">${cartSubtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>SOFT20 (20%)</span>
                      <span className="font-mono tabular-nums">-${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1.5 text-sm font-semibold text-white">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={cart.length === 0}
                className="mt-5 w-full rounded-lg accent-gradient py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
              >
                Complete Order
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, loginMock, logoutMock, currentUser } = useStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<Role>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!authModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMock(
      mode === 'signup' ? name : selectedRole === 'seller' ? 'Marcus Chen' : 'Elena Rostova',
      email || (selectedRole === 'seller' ? 'marcus@kinetix.dev' : 'elena@northline.io'),
      selectedRole
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="surface-card w-full max-w-md rounded-2xl p-6 shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {mode === 'login' ? 'Sign in to SOFTIVANZA' : 'Create your account'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Prototype auth — switch roles freely anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Login / Signup toggle */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg border border-white/[0.08] bg-[#0D1019] p-1">
          {(['login', 'signup'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMode(tab)}
              className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                mode === tab ? 'bg-[#795BFF] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Account role</label>
            <div className="grid grid-cols-2 gap-2">
              {(['buyer', 'seller'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedRole(r)}
                  className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    selectedRole === r
                      ? 'border-[#795BFF] bg-[#795BFF]/15 text-white'
                      : 'border-white/[0.08] bg-[#0D1019] text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-semibold capitalize">{r}</div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    {r === 'buyer' ? 'Buy & request custom builds' : 'Sell & send proposals'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Full name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Taylor"
                className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg accent-gradient py-2.5 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {currentUser && (
          <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 text-xs text-slate-400">
            <span>Signed in as {currentUser.name}</span>
            <button
              type="button"
              onClick={() => {
                logoutMock();
                setAuthModalOpen(false);
              }}
              className="text-rose-400 hover:underline cursor-pointer"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
