import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_MESSAGES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_PROPOSALS,
  INITIAL_REQUESTS,
  INITIAL_REVIEWS,
  INITIAL_USERS,
  LICENSE_OPTIONS,
} from '../data/mockData';
import {
  CartItem,
  ConfirmState,
  CustomRequest,
  Message,
  Order,
  Product,
  ProductStatus,
  Proposal,
  Review,
  Role,
  RouteView,
  Toast,
  User,
} from '../types';

const STORAGE_KEY = 'softivanza_state_v1';

interface PersistedState {
  products: Product[];
  categories: string[];
  users: User[];
  reviews: Review[];
  orders: Order[];
  requests: CustomRequest[];
  proposals: Proposal[];
  messages: Message[];
  cart: CartItem[];
  wishlist: string[];
  role: Role;
  currentUser: User | null;
}

const DEFAULT_PERSISTED: PersistedState = {
  products: INITIAL_PRODUCTS,
  categories: INITIAL_CATEGORIES,
  users: INITIAL_USERS,
  reviews: INITIAL_REVIEWS,
  orders: INITIAL_ORDERS,
  requests: INITIAL_REQUESTS,
  proposals: INITIAL_PROPOSALS,
  messages: INITIAL_MESSAGES,
  cart: [],
  wishlist: ['prod-vectorflow', 'prod-tracekit'],
  role: 'buyer',
  currentUser: INITIAL_USERS[0],
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : INITIAL_PRODUCTS,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : INITIAL_CATEGORIES,
      users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : INITIAL_USERS,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : INITIAL_REVIEWS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : INITIAL_ORDERS,
      requests: Array.isArray(parsed.requests) ? parsed.requests : INITIAL_REQUESTS,
      proposals: Array.isArray(parsed.proposals) ? parsed.proposals : INITIAL_PROPOSALS,
      messages: Array.isArray(parsed.messages) ? parsed.messages : INITIAL_MESSAGES,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export function getLicensePrice(basePrice: number, license: 'standard' | 'team' | 'extended'): number {
  if (basePrice === 0) return 0;
  const opt = LICENSE_OPTIONS.find((l) => l.id === license);
  return Math.round(basePrice * (opt?.priceMultiplier ?? 1));
}

interface StoreContextValue {
  // Navigation
  view: RouteView;
  navigate: (view: RouteView, options?: { productId?: string; category?: string; search?: string; customProductId?: string }) => void;
  selectedProductId: string | null;
  marketplaceCategory: string;
  setMarketplaceCategory: (cat: string) => void;
  marketplaceSearch: string;
  setMarketplaceSearch: (q: string) => void;
  customTargetProductId: string | null;

  // Data
  products: Product[];
  categories: string[];
  users: User[];
  reviews: Review[];
  orders: Order[];
  requests: CustomRequest[];
  proposals: Proposal[];
  messages: Message[];
  cart: CartItem[];
  wishlist: string[];
  role: Role;
  currentUser: User | null;

  // Overlays
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  toasts: Toast[];
  pushToast: (type: Toast['type'], title: string, description?: string) => void;
  dismissToast: (id: string) => void;
  confirmState: ConfirmState | null;
  requestConfirm: (opts: Omit<ConfirmState, 'isOpen'>) => void;
  closeConfirm: () => void;

  // Actions
  switchRole: (role: Role, openDashboard?: boolean) => void;
  loginMock: (name: string, email: string, role: Role) => void;
  logoutMock: () => void;
  updateCurrentUser: (patch: Partial<User>) => void;

  addToCart: (productId: string, license?: 'standard' | 'team' | 'extended') => void;
  removeFromCart: (productId: string, license: 'standard' | 'team' | 'extended') => void;
  updateCartQty: (productId: string, license: 'standard' | 'team' | 'extended', qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  toggleWishlist: (productId: string) => void;
  completeCheckout: (promoCode?: string) => Order;

  addProduct: (input: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'downloads' | 'lastUpdated' | 'status' | 'featured' | 'trending'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  moderateProduct: (id: string, status: ProductStatus) => void;
  toggleFeatured: (id: string) => void;

  addReview: (productId: string, rating: number, comment: string) => void;
  addCustomRequest: (input: Omit<CustomRequest, 'id' | 'status' | 'createdAt' | 'buyerId' | 'buyerName'>) => CustomRequest;
  sendProposal: (input: { requestId: string; price: number; timeline: string; deliverables: string }) => Proposal;
  respondToProposal: (proposalId: string, decision: 'Accepted' | 'Declined') => void;
  sendMessage: (input: { threadId: string; recipientName: string; subject: string; body: string }) => void;

  addCategory: (name: string) => void;
  deleteCategory: (name: string) => void;
  downloadProduct: (product: Product) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [view, setView] = useState<RouteView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(INITIAL_PRODUCTS[0].id);
  const [marketplaceCategory, setMarketplaceCategory] = useState<string>('All');
  const [marketplaceSearch, setMarketplaceSearch] = useState<string>('');
  const [customTargetProductId, setCustomTargetProductId] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  const pushToast = (type: Toast['type'], title: string, description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const requestConfirm = (opts: Omit<ConfirmState, 'isOpen'>) => {
    setConfirmState({ ...opts, isOpen: true });
  };

  const closeConfirm = () => setConfirmState(null);

  const navigate = (
    nextView: RouteView,
    options?: { productId?: string; category?: string; search?: string; customProductId?: string }
  ) => {
    if (options?.productId) setSelectedProductId(options.productId);
    if (options?.category !== undefined) setMarketplaceCategory(options.category);
    if (options?.search !== undefined) setMarketplaceSearch(options.search);
    if (options?.customProductId !== undefined) setCustomTargetProductId(options.customProductId);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchRole = (role: Role, openDashboard = true) => {
    const demoUser =
      role === 'buyer'
        ? state.users.find((u) => u.id === 'user-buyer-1') || INITIAL_USERS[0]
        : role === 'seller'
        ? state.users.find((u) => u.id === 'seller-1') || INITIAL_USERS[1]
        : state.users.find((u) => u.id === 'user-admin-1') || INITIAL_USERS[5];

    setState((prev) => ({ ...prev, role, currentUser: demoUser }));
    pushToast('info', `Switched to ${role.charAt(0).toUpperCase() + role.slice(1)} view`, `Viewing as ${demoUser.name}`);
    if (openDashboard) {
      setView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const loginMock = (name: string, email: string, role: Role) => {
    const newUser: User = {
      id: role === 'seller' ? 'seller-1' : role === 'admin' ? 'user-admin-1' : 'user-buyer-1',
      name: name.trim() || (role === 'seller' ? 'Marcus Chen' : 'Elena Rostova'),
      email: email.trim(),
      role,
      company: role === 'seller' ? 'Independent Studio' : 'Product Team',
      joinedDate: new Date().toISOString().slice(0, 10),
      verified: true,
      plan: role === 'seller' ? 'Pro' : 'Starter',
    };
    setState((prev) => ({
      ...prev,
      role,
      currentUser: newUser,
      users: prev.users.some((u) => u.email === newUser.email) ? prev.users : [newUser, ...prev.users],
    }));
    setAuthModalOpen(false);
    pushToast('success', `Welcome, ${newUser.name}`, `Signed in to your ${role} account.`);
    setView('dashboard');
  };

  const logoutMock = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
    pushToast('info', 'Signed out', 'You can keep browsing or switch demo roles anytime.');
  };

  const updateCurrentUser = (patch: Partial<User>) => {
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updated = { ...prev.currentUser, ...patch };
      return {
        ...prev,
        currentUser: updated,
        users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
      };
    });
    pushToast('success', 'Settings saved', 'Your profile preferences were updated.');
  };

  const addToCart = (productId: string, license: 'standard' | 'team' | 'extended' = 'standard') => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    setState((prev) => {
      const existing = prev.cart.find((item) => item.productId === productId && item.license === license);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((item) =>
            item.productId === productId && item.license === license
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return { ...prev, cart: [...prev.cart, { productId, license, quantity: 1 }] };
    });

    pushToast('success', 'Added to cart', `${product.name} (${license.charAt(0).toUpperCase() + license.slice(1)})`);
  };

  const removeFromCart = (productId: string, license: 'standard' | 'team' | 'extended') => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => !(item.productId === productId && item.license === license)),
    }));
  };

  const updateCartQty = (productId: string, license: 'standard' | 'team' | 'extended', qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, license);
      return;
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((item) =>
        item.productId === productId && item.license === license ? { ...item, quantity: qty } : item
      ),
    }));
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotal = useMemo(() => {
    return state.cart.reduce((sum, item) => {
      const prod = state.products.find((p) => p.id === item.productId);
      if (!prod) return sum;
      return sum + getLicensePrice(prod.price, item.license) * item.quantity;
    }, 0);
  }, [state.cart, state.products]);

  const toggleWishlist = (productId: string) => {
    const product = state.products.find((p) => p.id === productId);
    setState((prev) => {
      const exists = prev.wishlist.includes(productId);
      pushToast(
        'info',
        exists ? 'Removed from wishlist' : 'Saved to wishlist',
        product?.name
      );
      return {
        ...prev,
        wishlist: exists ? prev.wishlist.filter((id) => id !== productId) : [productId, ...prev.wishlist],
      };
    });
  };

  const completeCheckout = (promoCode?: string): Order => {
    const items = state.cart.map((item) => {
      const prod = state.products.find((p) => p.id === item.productId)!;
      return {
        productId: prod.id,
        productName: prod.name,
        license: item.license,
        unitPrice: getLicensePrice(prod.price, item.license),
        quantity: item.quantity,
      };
    });
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const appliedPromo = promoCode?.trim().toUpperCase() === 'SOFT20' ? 'SOFT20' : undefined;
    const discount = appliedPromo ? Number((subtotal * 0.2).toFixed(2)) : 0;
    const total = Number(Math.max(0, subtotal - discount).toFixed(2));
    const firstSellerId =
      state.products.find((p) => p.id === items[0]?.productId)?.sellerId || 'seller-1';

    const order: Order = {
      id: `ORD-${Math.floor(8500 + Math.random() * 1400)}`,
      buyerId: state.currentUser?.id || 'user-buyer-1',
      buyerName: state.currentUser?.name || 'Guest Buyer',
      sellerId: firstSellerId,
      items,
      subtotal,
      discount,
      promoCode: appliedPromo,
      total,
      status: 'Completed',
      date: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      cart: [],
      products: prev.products.map((p) => {
        const bought = items.find((i) => i.productId === p.id);
        return bought ? { ...p, downloads: p.downloads + bought.quantity } : p;
      }),
    }));

    return order;
  };

  const addProduct = (
    input: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'downloads' | 'lastUpdated' | 'status' | 'featured' | 'trending'>
  ): Product => {
    const newProduct: Product = {
      ...input,
      id: `prod-${Date.now().toString(36)}`,
      rating: 5.0,
      reviewCount: 0,
      downloads: 0,
      lastUpdated: new Date().toISOString().slice(0, 10),
      status: 'approved', // Immediately visible in Marketplace & Seller dashboard for instant demo feedback
      featured: false,
      trending: true,
    };
    setState((prev) => ({ ...prev, products: [newProduct, ...prev.products] }));
    pushToast('success', 'Software published', `${newProduct.name} is now live in the Marketplace.`);
    return newProduct;
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, ...patch, lastUpdated: new Date().toISOString().slice(0, 10) } : p
      ),
    }));
    pushToast('success', 'Listing updated');
  };

  const deleteProduct = (id: string) => {
    const prod = state.products.find((p) => p.id === id);
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      wishlist: prev.wishlist.filter((wid) => wid !== id),
      cart: prev.cart.filter((c) => c.productId !== id),
    }));
    pushToast('info', 'Listing removed', prod?.name);
  };

  const moderateProduct = (id: string, status: ProductStatus) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
    pushToast(
      status === 'approved' ? 'success' : 'info',
      status === 'approved' ? 'Product approved' : 'Product rejected'
    );
  };

  const toggleFeatured = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)),
    }));
    pushToast('info', 'Featured status updated');
  };

  const addReview = (productId: string, rating: number, comment: string) => {
    const review: Review = {
      id: `rev-${Date.now().toString(36)}`,
      productId,
      authorName: state.currentUser?.name || 'Elena Rostova',
      authorRole: state.currentUser?.company || 'Verified Buyer',
      rating,
      comment: comment.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => {
      const nextReviews = [review, ...prev.reviews];
      const prodReviews = nextReviews.filter((r) => r.productId === productId);
      const avg = prodReviews.reduce((s, r) => s + r.rating, 0) / prodReviews.length;
      return {
        ...prev,
        reviews: nextReviews,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, rating: Number(avg.toFixed(1)), reviewCount: p.reviewCount + 1 }
            : p
        ),
      };
    });
    pushToast('success', 'Review submitted', 'Thanks for sharing feedback with the community.');
  };

  const addCustomRequest = (
    input: Omit<CustomRequest, 'id' | 'status' | 'createdAt' | 'buyerId' | 'buyerName'>
  ): CustomRequest => {
    const req: CustomRequest = {
      ...input,
      id: `REQ-${Math.floor(2100 + Math.random() * 890)}`,
      buyerId: state.currentUser?.id || 'user-buyer-1',
      buyerName: state.currentUser?.name || 'Elena Rostova',
      sellerId: input.sellerId || 'seller-1',
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, requests: [req, ...prev.requests] }));
    pushToast('success', `Request ${req.id} submitted`, 'Sellers can now review your scope and send proposals.');
    return req;
  };

  const sendProposal = (input: {
    requestId: string;
    price: number;
    timeline: string;
    deliverables: string;
  }): Proposal => {
    const targetReq = state.requests.find((r) => r.id === input.requestId);
    const proposal: Proposal = {
      id: `PROP-${Math.floor(520 + Math.random() * 470)}`,
      requestId: input.requestId,
      requestTitle: targetReq?.title || 'Customization request',
      sellerId: 'seller-1',
      sellerName: state.role === 'seller' && state.currentUser ? state.currentUser.name : 'Marcus Chen',
      buyerId: targetReq?.buyerId || 'user-buyer-1',
      price: input.price,
      timeline: input.timeline,
      deliverables: input.deliverables,
      status: 'Pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      proposals: [proposal, ...prev.proposals],
      requests: prev.requests.map((r) =>
        r.id === input.requestId ? { ...r, status: 'Proposal Sent' } : r
      ),
      messages: [
        {
          id: `msg-${Date.now().toString(36)}`,
          threadId: input.requestId,
          senderName: proposal.sellerName,
          senderRole: 'seller',
          recipientName: targetReq?.buyerName || 'Elena Rostova',
          subject: `New proposal ${proposal.id}: ${proposal.requestTitle}`,
          body: `Sent a proposal for $${proposal.price.toLocaleString()} (${proposal.timeline}). Deliverables: ${proposal.deliverables}`,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          read: false,
        },
        ...prev.messages,
      ],
    }));
    pushToast('success', `Proposal ${proposal.id} sent`, 'The buyer will see it in their dashboard.');
    return proposal;
  };

  const respondToProposal = (proposalId: string, decision: 'Accepted' | 'Declined') => {
    const prop = state.proposals.find((p) => p.id === proposalId);
    setState((prev) => ({
      ...prev,
      proposals: prev.proposals.map((p) => (p.id === proposalId ? { ...p, status: decision } : p)),
      requests: prop
        ? prev.requests.map((r) =>
            r.id === prop.requestId
              ? { ...r, status: decision === 'Accepted' ? 'In Progress' : 'Open' }
              : r
          )
        : prev.requests,
    }));
    pushToast(
      decision === 'Accepted' ? 'success' : 'info',
      `Proposal ${decision.toLowerCase()}`,
      prop ? `${prop.id} — ${prop.requestTitle}` : undefined
    );
  };

  const sendMessage = (input: { threadId: string; recipientName: string; subject: string; body: string }) => {
    const msg: Message = {
      id: `msg-${Date.now().toString(36)}`,
      threadId: input.threadId,
      senderName: state.currentUser?.name || (state.role === 'seller' ? 'Marcus Chen' : 'Elena Rostova'),
      senderRole: state.role,
      recipientName: input.recipientName,
      subject: input.subject,
      body: input.body.trim(),
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      read: true,
    };
    setState((prev) => ({ ...prev, messages: [msg, ...prev.messages] }));
    pushToast('success', 'Message sent', `Delivered to ${input.recipientName}`);
  };

  const addCategory = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (state.categories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      pushToast('error', 'Category already exists');
      return;
    }
    setState((prev) => ({ ...prev, categories: [...prev.categories, clean] }));
    pushToast('success', 'Category added', clean);
  };

  const deleteCategory = (name: string) => {
    setState((prev) => ({ ...prev, categories: prev.categories.filter((c) => c !== name) }));
    pushToast('info', 'Category removed', name);
  };

  const downloadProduct = (product: Product) => {
    const blob = new Blob(
      [
        `SOFTIVANZA Package Receipt\n`,
        `Product: ${product.name} v${product.version}\n`,
        `Category: ${product.category}\n`,
        `Seller: ${product.sellerName} (${product.sellerTitle})\n`,
        `Stack: ${product.techStack.join(', ')}\n`,
        `License: ${product.isFree ? 'Free / Commercial Friendly' : 'Verified SOFTIVANZA License'}\n`,
        `Note: This is a prototype download package generated for demo verification.\n`,
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v${product.version}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === product.id ? { ...p, downloads: p.downloads + 1 } : p
      ),
    }));
    pushToast('success', 'Download started', `${product.name} v${product.version}`);
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_PERSISTED);
    pushToast('info', 'Demo data reset', 'Restored original SOFTIVANZA sample catalog.');
  };

  return (
    <StoreContext.Provider
      value={{
        view,
        navigate,
        selectedProductId,
        marketplaceCategory,
        setMarketplaceCategory,
        marketplaceSearch,
        setMarketplaceSearch,
        customTargetProductId,
        products: state.products,
        categories: state.categories,
        users: state.users,
        reviews: state.reviews,
        orders: state.orders,
        requests: state.requests,
        proposals: state.proposals,
        messages: state.messages,
        cart: state.cart,
        wishlist: state.wishlist,
        role: state.role,
        currentUser: state.currentUser,
        authModalOpen,
        setAuthModalOpen,
        cartOpen,
        setCartOpen,
        checkoutOpen,
        setCheckoutOpen,
        toasts,
        pushToast,
        dismissToast,
        confirmState,
        requestConfirm,
        closeConfirm,
        switchRole,
        loginMock,
        logoutMock,
        updateCurrentUser,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartCount,
        cartSubtotal,
        toggleWishlist,
        completeCheckout,
        addProduct,
        updateProduct,
        deleteProduct,
        moderateProduct,
        toggleFeatured,
        addReview,
        addCustomRequest,
        sendProposal,
        respondToProposal,
        sendMessage,
        addCategory,
        deleteCategory,
        downloadProduct,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
