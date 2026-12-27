import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { CATEGORIES, LICENSE_OPTIONS } from '../data/catalog';
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  CreateCustomRequestInput,
  CreateListingInput,
  createCustomRequestDoc,
  createListing,
  deleteCustomRequestDoc,
  getUserProfile,
  recordListingDownload,
  removeListing,
  subscribeBuyerOrders,
  subscribeBuyerRequests,
  subscribePublishedListings,
  subscribeSellerOrders,
  subscribeSellerRequests,
  updateUserProfileFields,
  upsertUserProfile,
} from '../lib/firestoreService';
import {
  CartItem,
  ConfirmState,
  CustomRequest,
  Order,
  Product,
  RouteView,
  Toast,
  UserProfile,
  UserRole,
} from '../types';

const CART_STORAGE_KEY = 'softivanza_cart_v2';
const WISHLIST_STORAGE_KEY = 'softivanza_wishlist_v2';

function loadJsonArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getLicensePrice(basePrice: number, license: 'standard' | 'team' | 'extended'): number {
  if (basePrice === 0) return 0;
  const opt = LICENSE_OPTIONS.find((l) => l.id === license);
  return Math.round(basePrice * (opt?.priceMultiplier ?? 1));
}

interface StoreContextValue {
  // Backend readiness
  isBackendConfigured: boolean;
  authReady: boolean;
  listingsLoading: boolean;
  listingsError: string | null;

  // Navigation
  view: RouteView;
  navigate: (
    view: RouteView,
    options?: { productId?: string; category?: string; search?: string; customProductId?: string }
  ) => void;
  selectedProductId: string | null;
  marketplaceCategory: string;
  setMarketplaceCategory: (cat: string) => void;
  marketplaceSearch: string;
  setMarketplaceSearch: (q: string) => void;
  customTargetProductId: string | null;

  // Real Data
  products: Product[];
  categories: string[];
  buyerOrders: Order[];
  sellerOrders: Order[];
  buyerRequests: CustomRequest[];
  sellerRequests: CustomRequest[];
  cart: CartItem[];
  wishlist: string[];
  currentUser: UserProfile | null;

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

  // Auth actions
  signInWithGoogle: (preferredRole?: UserRole) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  updateCurrentUser: (patch: Partial<Pick<UserProfile, 'name' | 'company' | 'bio' | 'role' | 'payoutNote'>>) => Promise<void>;

  // Cart & Wishlist (localStorage only)
  addToCart: (productId: string, license?: 'standard' | 'team' | 'extended') => void;
  removeFromCart: (productId: string, license: 'standard' | 'team' | 'extended') => void;
  updateCartQty: (productId: string, license: 'standard' | 'team' | 'extended', qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  toggleWishlist: (productId: string) => void;

  // Real Firestore mutations
  addProduct: (input: Omit<CreateListingInput, 'sellerId' | 'sellerName' | 'sellerTitle'>) => Promise<Product>;
  deleteProduct: (id: string) => Promise<void>;
  addCustomRequest: (input: Omit<CreateCustomRequestInput, 'buyerId' | 'buyerName' | 'buyerEmail'>) => Promise<CustomRequest>;
  deleteCustomRequest: (id: string) => Promise<void>;
  downloadListing: (product: Product) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [view, setView] = useState<RouteView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [marketplaceCategory, setMarketplaceCategory] = useState<string>('All');
  const [marketplaceSearch, setMarketplaceSearch] = useState<string>('');
  const [customTargetProductId, setCustomTargetProductId] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [listingsLoading, setListingsLoading] = useState<boolean>(isFirebaseConfigured);
  const [listingsError, setListingsError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);

  const [buyerOrders, setBuyerOrders] = useState<Order[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [buyerRequests, setBuyerRequests] = useState<CustomRequest[]>([]);
  const [sellerRequests, setSellerRequests] = useState<CustomRequest[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => loadJsonArray<CartItem>(CART_STORAGE_KEY));
  const [wishlist, setWishlist] = useState<string[]>(() => loadJsonArray<string>(WISHLIST_STORAGE_KEY));

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  // Persist only cart and wishlist locally
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore quota errors
    }
  }, [wishlist]);

  // Real-time connection check + public published listings subscription
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setListingsLoading(false);
      setProducts([]);
      return;
    }
    testFirestoreConnection();
    setListingsLoading(true);
    const unsub = subscribePublishedListings(
      (items) => {
        setProducts(items);
        setListingsError(null);
        setListingsLoading(false);
      },
      (errMessage) => {
        setListingsError(errMessage);
        setListingsLoading(false);
      }
    );
    return unsub;
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setAuthReady(true);
        return;
      }
      try {
        const existing = await getUserProfile(fbUser.uid);
        if (existing) {
          setCurrentUser(existing);
        } else {
          const fresh: UserProfile = {
            uid: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Member',
            email: fbUser.email || '',
            role: 'buyer',
            company: '',
            photoURL: fbUser.photoURL || undefined,
            joinedDate: new Date().toISOString().slice(0, 10),
          };
          await upsertUserProfile(fresh);
          setCurrentUser(fresh);
        }
      } catch (err) {
        console.error('Failed to load user profile:', err);
        setCurrentUser({
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Member',
          email: fbUser.email || '',
          role: 'buyer',
          company: '',
          photoURL: fbUser.photoURL || undefined,
          joinedDate: new Date().toISOString().slice(0, 10),
        });
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Authenticated user's real-time requests & read-only orders
  useEffect(() => {
    if (!isFirebaseConfigured || !authReady || !currentUser?.uid) {
      setBuyerRequests([]);
      setSellerRequests([]);
      setBuyerOrders([]);
      setSellerOrders([]);
      return;
    }
    const uid = currentUser.uid;
    const unsubs = [
      subscribeBuyerRequests(uid, setBuyerRequests),
      subscribeSellerRequests(uid, setSellerRequests),
      subscribeBuyerOrders(uid, setBuyerOrders),
      subscribeSellerOrders(uid, setSellerOrders),
    ];
    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, currentUser?.uid]);

  const pushToast = (type: Toast['type'], title: string, description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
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
    if (options?.productId !== undefined) setSelectedProductId(options.productId);
    if (options?.category !== undefined) setMarketplaceCategory(options.category);
    if (options?.search !== undefined) setMarketplaceSearch(options.search);
    if (options?.customProductId !== undefined) setCustomTargetProductId(options.customProductId);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ---------------- Auth Actions ----------------

  const signInWithGoogle = async (preferredRole: UserRole = 'buyer') => {
    if (!auth || !googleProvider) {
      pushToast('error', 'Backend not connected yet', 'Configure VITE_FIREBASE_* in .env to enable sign-in.');
      return;
    }
    const cred = await signInWithPopup(auth, googleProvider);
    const existing = await getUserProfile(cred.user.uid);
    if (!existing) {
      const profile: UserProfile = {
        uid: cred.user.uid,
        name: cred.user.displayName || cred.user.email?.split('@')[0] || 'Member',
        email: cred.user.email || '',
        role: preferredRole,
        company: '',
        photoURL: cred.user.photoURL || undefined,
        joinedDate: new Date().toISOString().slice(0, 10),
      };
      await upsertUserProfile(profile);
      setCurrentUser(profile);
    } else {
      setCurrentUser(existing);
    }
    setAuthModalOpen(false);
    pushToast('success', 'Signed in', `Welcome, ${cred.user.displayName || cred.user.email}`);
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!auth) {
      pushToast('error', 'Backend not connected yet', 'Configure VITE_FIREBASE_* in .env to enable sign-in.');
      return;
    }
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const profile = await getUserProfile(cred.user.uid);
    if (profile) setCurrentUser(profile);
    setAuthModalOpen(false);
    pushToast('success', 'Signed in', cred.user.email || undefined);
  };

  const signUpWithEmail = async (name: string, email: string, password: string, role: UserRole) => {
    if (!auth) {
      pushToast('error', 'Backend not connected yet', 'Configure VITE_FIREBASE_* in .env to enable sign-up.');
      return;
    }
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    const profile: UserProfile = {
      uid: cred.user.uid,
      name: name.trim() || email.split('@')[0],
      email: email.trim(),
      role,
      company: '',
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    await upsertUserProfile(profile);
    setCurrentUser(profile);
    setAuthModalOpen(false);
    pushToast('success', 'Account created', `Welcome to SOFTIVANZA, ${profile.name}.`);
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setCurrentUser(null);
    setView('home');
    pushToast('info', 'Signed out');
  };

  const updateCurrentUser = async (
    patch: Partial<Pick<UserProfile, 'name' | 'company' | 'bio' | 'role' | 'payoutNote'>>
  ) => {
    if (!currentUser) return;
    await updateUserProfileFields(currentUser.uid, patch);
    setCurrentUser((prev) => (prev ? { ...prev, ...patch } : prev));
    pushToast('success', 'Profile updated');
  };

  // ---------------- Cart & Wishlist (localStorage only) ----------------

  const addToCart = (productId: string, license: 'standard' | 'team' | 'extended' = 'standard') => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId && item.license === license);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId && item.license === license
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId, license, quantity: 1 }];
    });

    pushToast('success', 'Saved to cart', `${product.name} (${license.charAt(0).toUpperCase() + license.slice(1)})`);
  };

  const removeFromCart = (productId: string, license: 'standard' | 'team' | 'extended') => {
    setCart((prev) => prev.filter((item) => !(item.productId === productId && item.license === license)));
  };

  const updateCartQty = (productId: string, license: 'standard' | 'team' | 'extended', qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, license);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.license === license ? { ...item, quantity: qty } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) return sum;
      return sum + getLicensePrice(prod.price, item.license) * item.quantity;
    }, 0);
  }, [cart, products]);

  const toggleWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      pushToast('info', exists ? 'Removed from wishlist' : 'Saved to wishlist', product?.name);
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  // ---------------- Firestore Mutations ----------------

  const addProduct = async (
    input: Omit<CreateListingInput, 'sellerId' | 'sellerName' | 'sellerTitle'>
  ): Promise<Product> => {
    if (!isFirebaseConfigured) {
      throw new Error('Backend not connected yet. Configure Firebase in .env to publish listings.');
    }
    if (!currentUser) {
      throw new Error('Please sign in to publish a listing.');
    }
    const created = await createListing({
      ...input,
      sellerId: currentUser.uid,
      sellerName: currentUser.name || currentUser.email,
      sellerTitle: currentUser.company || '',
    });
    pushToast('success', 'Listing published', `${created.name} is now live in the Marketplace.`);
    return created;
  };

  const deleteProduct = async (id: string) => {
    await removeListing(id);
    setCart((prev) => prev.filter((c) => c.productId !== id));
    setWishlist((prev) => prev.filter((w) => w !== id));
    pushToast('info', 'Listing deleted');
  };

  const addCustomRequest = async (
    input: Omit<CreateCustomRequestInput, 'buyerId' | 'buyerName' | 'buyerEmail'>
  ): Promise<CustomRequest> => {
    if (!isFirebaseConfigured) {
      throw new Error('Backend not connected yet. Configure Firebase in .env to submit requests.');
    }
    if (!currentUser) {
      throw new Error('Please sign in to submit a customization request.');
    }
    const created = await createCustomRequestDoc({
      ...input,
      buyerId: currentUser.uid,
      buyerName: currentUser.name || currentUser.email,
      buyerEmail: currentUser.email,
    });
    pushToast('success', 'Request submitted', `Saved under ID ${created.id.slice(0, 8)}.`);
    return created;
  };

  const deleteCustomRequest = async (id: string) => {
    await deleteCustomRequestDoc(id);
    pushToast('info', 'Request deleted');
  };

  const downloadListing = (product: Product) => {
    if (!product.demoUrl) {
      pushToast('info', 'No direct download URL provided', 'Ask the creator via a customization request.');
      return;
    }
    recordListingDownload(product.id);
    window.open(product.demoUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <StoreContext.Provider
      value={{
        isBackendConfigured: isFirebaseConfigured,
        authReady,
        listingsLoading,
        listingsError,
        view,
        navigate,
        selectedProductId,
        marketplaceCategory,
        setMarketplaceCategory,
        marketplaceSearch,
        setMarketplaceSearch,
        customTargetProductId,
        products,
        categories: CATEGORIES,
        buyerOrders,
        sellerOrders,
        buyerRequests,
        sellerRequests,
        cart,
        wishlist,
        currentUser,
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
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logout,
        updateCurrentUser,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartCount,
        cartSubtotal,
        toggleWishlist,
        addProduct,
        deleteProduct,
        addCustomRequest,
        deleteCustomRequest,
        downloadListing,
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
