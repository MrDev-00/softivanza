import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Mail,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { getLicensePrice, useStore } from '../context/StoreContext';
import {
  buildContactMailto,
  CONTACT_EMAIL,
  formatPKR,
  MANUAL_PAYMENT_WARNING,
} from '../data/catalog';
import { UserRole } from '../types';
import { ManualPaymentBox } from './ManualPaymentBox';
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
            <h2 className="text-base font-semibold text-white">Saved Cart</h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              ({cart.reduce((s, i) => s + i.quantity, 0)})
            </span>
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
                Items you save to your cart are stored locally in your browser.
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
                if (!product) {
                  return (
                    <div
                      key={`${item.productId}-${item.license}`}
                      className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#151925] p-3 text-xs text-slate-400"
                    >
                      <span>Listing unavailable</span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.license)}
                        className="text-rose-400 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  );
                }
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
                          {unitPrice === 0 ? 'FREE' : formatPKR(unitPrice * item.quantity)}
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
              <span className="text-slate-400">Estimated subtotal (PKR)</span>
              <span className="font-mono text-base font-semibold text-white tabular-nums">
                {formatPKR(cartSubtotal)}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-amber-200/90">
              {MANUAL_PAYMENT_WARNING}
            </p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="mt-4 w-full rounded-lg accent-gradient py-2.5 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
            >
              View Manual Payment Steps
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export const CheckoutModal: React.FC = () => {
  const { checkoutOpen, setCheckoutOpen, navigate, cart, products, cartSubtotal } = useStore();
  if (!checkoutOpen) return null;

  const summaryLines = cart
    .map((item) => {
      const p = products.find((prod) => prod.id === item.productId);
      if (!p) return null;
      return `- ${p.name} (${item.license} license x${item.quantity}): ${formatPKR(
        getLicensePrice(p.price, item.license) * item.quantity
      )}`;
    })
    .filter(Boolean)
    .join('\n');

  const mailtoUrl = buildContactMailto(
    'SOFTIVANZA Purchase — Request Manual Payment Details',
    `Hello,\n\nI would like manual payment details for:\n${summaryLines || '- Software listing'}\n\nEstimated total: ${formatPKR(cartSubtotal)}`
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="surface-card max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6 shadow-2xl animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#795BFF]/40 bg-[#795BFF]/15 text-[#B8AAFF]">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Manual Payment Guide</h2>
              <p className="text-xs text-slate-400">
                Estimated total: <span className="font-mono text-white">{formatPKR(cartSubtotal)}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCheckoutOpen(false)}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <ManualPaymentBox
            subject="SOFTIVANZA Purchase — Request Manual Payment Details"
            body={`Hello,\n\nI would like manual payment details for:\n${summaryLines || '- Software listing'}\n\nEstimated total: ${formatPKR(cartSubtotal)}`}
            showMailButton={false}
          />
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={mailtoUrl}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg accent-gradient px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            <Mail className="h-4 w-4" />
            Contact seller via email
          </a>
          <button
            type="button"
            onClick={() => {
              setCheckoutOpen(false);
              navigate('custom');
            }}
            className="rounded-lg border border-white/[0.12] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.05] cursor-pointer"
          >
            Open Custom Request
          </button>
        </div>
      </div>
    </div>
  );
};

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    isBackendConfigured,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    logout,
    currentUser,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!isBackendConfigured) {
      setFormError('Backend not connected yet. Add your VITE_FIREBASE_* variables in .env.');
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else {
        if (password.length < 6) {
          setFormError('Password must be at least 6 characters.');
          setSubmitting(false);
          return;
        }
        await signUpWithEmail(name, email, password, selectedRole);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setFormError(null);
    if (!isBackendConfigured) {
      setFormError('Backend not connected yet. Add your VITE_FIREBASE_* variables in .env.');
      return;
    }
    setSubmitting(true);
    try {
      await signInWithGoogle(selectedRole);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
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
              Secured with Firebase Authentication (Google &amp; Email).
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

        {!isBackendConfigured && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-200">
            Backend not connected yet. Follow <span className="font-mono">FIREBASE_SETUP.md</span> to connect your free Firebase Spark project and enable login. Need help? Email{' '}
            <a href={buildContactMailto('SOFTIVANZA Account Help')} className="underline">
              {CONTACT_EMAIL}
            </a>.
          </div>
        )}

        {/* Login / Signup toggle */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg border border-white/[0.08] bg-[#0D1019] p-1">
          {(['login', 'signup'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setFormError(null);
              }}
              className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                mode === tab ? 'bg-[#795BFF] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {mode === 'signup' && (
          <div className="mt-4">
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
                    {r === 'buyer' ? 'Browse & request builds' : 'Publish & list software'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogle}
          disabled={submitting || !isBackendConfigured}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.04] py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.08] disabled:opacity-50 cursor-pointer"
        >
          <span>Continue with Google</span>
        </button>

        <div className="my-4 flex items-center gap-3 text-[11px] text-slate-500">
          <span className="h-px flex-1 bg-white/[0.08]" />
          <span>or use email</span>
          <span className="h-px flex-1 bg-white/[0.08]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Full name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg border border-white/[0.09] bg-[#0D1019] px-3 py-2 text-sm text-white focus:border-[#795BFF] focus:outline-none"
              required
            />
          </div>

          {formError && (
            <p className="text-xs text-rose-400">{formError}</p>
          )}

          <button
            type="submit"
            disabled={submitting || !isBackendConfigured}
            className="w-full rounded-lg accent-gradient py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {currentUser && (
          <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 text-xs text-slate-400">
            <span className="truncate">Signed in as {currentUser.name}</span>
            <button
              type="button"
              onClick={() => {
                logout();
                setAuthModalOpen(false);
              }}
              className="text-rose-400 hover:underline shrink-0 cursor-pointer"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
