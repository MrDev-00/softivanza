import {
  Unsubscribe,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { CustomRequest, Order, Product, RequestMessage, RequestStatus, UserProfile, UserRole } from '../types';
import { OperationType, db, handleFirestoreError, storage } from './firebase';

const LISTINGS_COLLECTION = 'listings';
const USERS_COLLECTION = 'users';
const REQUESTS_COLLECTION = 'customRequests';
const ORDERS_COLLECTION = 'orders';

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_COVER_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function isSafeHttpUrl(raw: string): boolean {
  if (!raw.trim()) return true;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

// ---------------- Users ----------------

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!db) return null;
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, USERS_COLLECTION, uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid,
      name: String(data.name || ''),
      email: String(data.email || ''),
      role: data.role === 'seller' ? 'seller' : 'buyer',
      company: String(data.company || ''),
      bio: data.bio ? String(data.bio) : undefined,
      photoURL: data.photoURL ? String(data.photoURL) : undefined,
      joinedDate: String(data.joinedDate || new Date().toISOString().slice(0, 10)),
      payoutNote: data.payoutNote ? String(data.payoutNote) : undefined,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function upsertUserProfile(profile: UserProfile): Promise<void> {
  if (!db) throw new Error('Backend not connected yet.');
  const path = `${USERS_COLLECTION}/${profile.uid}`;
  const payload = {
    uid: profile.uid,
    name: sanitizeText(profile.name, 80),
    email: sanitizeText(profile.email, 160),
    role: (profile.role === 'seller' ? 'seller' : 'buyer') as UserRole,
    company: sanitizeText(profile.company, 100),
    bio: sanitizeText(profile.bio || '', 400),
    photoURL: profile.photoURL && isSafeHttpUrl(profile.photoURL) ? profile.photoURL : '',
    joinedDate: profile.joinedDate.slice(0, 10),
    payoutNote: sanitizeText(profile.payoutNote || '', 120),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, USERS_COLLECTION, profile.uid), payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateUserProfileFields(
  uid: string,
  patch: Partial<Pick<UserProfile, 'name' | 'company' | 'bio' | 'role' | 'payoutNote'>>
): Promise<void> {
  if (!db) throw new Error('Backend not connected yet.');
  const path = `${USERS_COLLECTION}/${uid}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.name !== undefined) clean.name = sanitizeText(patch.name, 80);
  if (patch.company !== undefined) clean.company = sanitizeText(patch.company, 100);
  if (patch.bio !== undefined) clean.bio = sanitizeText(patch.bio, 400);
  if (patch.payoutNote !== undefined) clean.payoutNote = sanitizeText(patch.payoutNote, 120);
  if (patch.role === 'buyer' || patch.role === 'seller') clean.role = patch.role;
  try {
    await updateDoc(doc(db, USERS_COLLECTION, uid), clean);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ---------------- Listings ----------------

function mapDocToProduct(id: string, data: Record<string, unknown>): Product {
  const rawPrice = Number(data.price ?? 0);
  const price = Number.isFinite(rawPrice) && rawPrice >= 0 ? Math.round(rawPrice) : 0;
  return {
    id,
    name: String(data.name || ''),
    tagline: String(data.tagline || ''),
    description: String(data.description || ''),
    category: String(data.category || 'SaaS'),
    price,
    isFree: price === 0 || Boolean(data.isFree),
    platform: Array.isArray(data.platform)
      ? (data.platform.map(String) as Product['platform'])
      : ['Web'],
    techStack: Array.isArray(data.techStack) ? data.techStack.map(String) : [],
    features: Array.isArray(data.features) ? data.features.map(String) : [],
    rating: Number(data.rating ?? 0),
    reviewCount: Number(data.reviewCount ?? 0),
    downloads: Number(data.downloads ?? 0),
    sellerId: String(data.sellerId || ''),
    sellerName: String(data.sellerName || ''),
    sellerTitle: String(data.sellerTitle || ''),
    version: String(data.version || '1.0.0'),
    lastUpdated: String(data.lastUpdated || new Date().toISOString().slice(0, 10)),
    coverImage:
      typeof data.coverImage === 'string' && isSafeHttpUrl(data.coverImage) && data.coverImage.trim()
        ? data.coverImage.trim()
        : undefined,
    visualPreset: (String(data.visualPreset || 'analytics-board') as Product['visualPreset']),
    status: data.status === 'draft' ? 'draft' : 'published',
    demoUrl:
      typeof data.demoUrl === 'string' && isSafeHttpUrl(data.demoUrl) ? data.demoUrl : '',
    customizable: data.customizable !== false,
    avgCustomDays: String(data.avgCustomDays || '5–10 days'),
  };
}

export function subscribePublishedListings(
  onData: (products: Product[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, LISTINGS_COLLECTION),
    where('status', '==', 'published'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapDocToProduct(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
      onData(items);
    },
    (err) => {
      console.error('Listings subscription error:', err);
      onError('Unable to load listings from Firestore. Check your security rules and connection.');
      onData([]);
    }
  );
}

export interface CreateListingInput {
  name: string;
  tagline: string;
  description: string;
  category: string;
  price: number;
  isFree: boolean;
  platform: Product['platform'];
  techStack: string[];
  features: string[];
  sellerId: string;
  sellerName: string;
  sellerTitle: string;
  version: string;
  coverImage?: string;
  visualPreset: Product['visualPreset'];
  demoUrl?: string;
  avgCustomDays: string;
}

export async function createListing(input: CreateListingInput): Promise<Product> {
  if (!db) throw new Error('Backend not connected yet.');
  if (input.coverImage && !isSafeHttpUrl(input.coverImage)) {
    throw new Error('Cover image URL must start with https:// or http://.');
  }
  if (input.demoUrl && !isSafeHttpUrl(input.demoUrl)) {
    throw new Error('Demo URL must start with https:// or http://.');
  }

  const today = new Date().toISOString().slice(0, 10);
  const cleanPrice = input.isFree ? 0 : Math.max(0, Math.round(Number(input.price) || 0));
  const payload = {
    name: sanitizeText(input.name, 100),
    tagline: sanitizeText(input.tagline, 180),
    description: sanitizeText(input.description, 4000),
    category: sanitizeText(input.category, 40),
    price: cleanPrice,
    isFree: cleanPrice === 0,
    platform: input.platform.slice(0, 5),
    techStack: input.techStack.map((t) => sanitizeText(t, 40)).filter(Boolean).slice(0, 12),
    features: input.features.map((f) => sanitizeText(f, 200)).filter(Boolean).slice(0, 20),
    rating: 0,
    reviewCount: 0,
    downloads: 0,
    sellerId: input.sellerId,
    sellerName: sanitizeText(input.sellerName, 80),
    sellerTitle: sanitizeText(input.sellerTitle, 100),
    version: sanitizeText(input.version, 24) || '1.0.0',
    lastUpdated: today,
    coverImage: input.coverImage ? input.coverImage.trim().slice(0, 600) : '',
    visualPreset: input.visualPreset,
    status: 'published' as const,
    demoUrl: input.demoUrl ? input.demoUrl.trim().slice(0, 400) : '',
    customizable: true,
    avgCustomDays: sanitizeText(input.avgCustomDays, 40),
    createdAt: serverTimestamp(),
  };

  try {
    const refDoc = await addDoc(collection(db, LISTINGS_COLLECTION), payload);
    return mapDocToProduct(refDoc.id, { ...payload });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, LISTINGS_COLLECTION);
  }
}

export async function removeListing(id: string): Promise<void> {
  if (!db) throw new Error('Backend not connected yet.');
  const path = `${LISTINGS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, LISTINGS_COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function recordListingDownload(id: string): Promise<void> {
  if (!db) return;
  try {
    await updateDoc(doc(db, LISTINGS_COLLECTION, id), {
      downloads: increment(1),
    });
  } catch {
    // Non-fatal: unauthenticated users may not have update permission for download counters
  }
}

// ---------------- Storage ----------------

export async function uploadListingCoverImage(file: File, userId: string): Promise<string> {
  if (!storage) {
    throw new Error('Firebase Storage is not connected yet.');
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Please upload a PNG, JPG, WEBP, or GIF image.');
  }
  if (file.size > MAX_COVER_SIZE_BYTES) {
    throw new Error('Image must be 5 MB or smaller.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const path = `listing-covers/${userId}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

// ---------------- Custom Requests ----------------

function mapDocToRequest(id: string, data: Record<string, unknown>): CustomRequest {
  const rawBuyerUnread = Number(data.unreadForBuyer ?? 0);
  const rawSellerUnread = Number(data.unreadForSeller ?? 0);
  return {
    id,
    type: data.type === 'customize' ? 'customize' : 'new',
    productId: data.productId ? String(data.productId) : undefined,
    productName: data.productName ? String(data.productName) : undefined,
    buyerId: String(data.buyerId || ''),
    buyerName: String(data.buyerName || ''),
    buyerEmail: data.buyerEmail ? String(data.buyerEmail) : undefined,
    sellerId: data.sellerId ? String(data.sellerId) : undefined,
    title: String(data.title || ''),
    description: String(data.description || ''),
    budget: String(data.budget || ''),
    timeline: String(data.timeline || ''),
    integrations: Array.isArray(data.integrations) ? data.integrations.map(String) : [],
    status: (['Open', 'In Review', 'Completed', 'Closed'].includes(String(data.status))
      ? String(data.status)
      : 'Open') as CustomRequest['status'],
    createdAt: String(data.createdAt || new Date().toISOString().slice(0, 10)),
    unreadForBuyer: Number.isFinite(rawBuyerUnread) && rawBuyerUnread > 0 ? Math.round(rawBuyerUnread) : 0,
    unreadForSeller: Number.isFinite(rawSellerUnread) && rawSellerUnread > 0 ? Math.round(rawSellerUnread) : 0,
    lastMessageAt: data.lastMessageAt ? String(data.lastMessageAt) : undefined,
  };
}

export function subscribeBuyerRequests(
  uid: string,
  onData: (items: CustomRequest[]) => void
): Unsubscribe {
  if (!db || !uid) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, REQUESTS_COLLECTION),
    where('buyerId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapDocToRequest(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.lastMessageAt || b.createdAt).localeCompare(a.lastMessageAt || a.createdAt));
      onData(items);
    },
    (err) => {
      console.error('Buyer requests listener error:', err);
      onData([]);
    }
  );
}

export function subscribeSellerRequests(
  uid: string,
  onData: (items: CustomRequest[]) => void
): Unsubscribe {
  if (!db || !uid) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, REQUESTS_COLLECTION),
    where('sellerId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => mapDocToRequest(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.lastMessageAt || b.createdAt).localeCompare(a.lastMessageAt || a.createdAt));
      onData(items);
    },
    (err) => {
      console.error('Seller requests listener error:', err);
      onData([]);
    }
  );
}

export interface CreateCustomRequestInput {
  type: 'customize' | 'new';
  productId?: string;
  productName?: string;
  buyerId: string;
  buyerName: string;
  buyerEmail?: string;
  sellerId?: string;
  title: string;
  description: string;
  budget: string;
  timeline: string;
  integrations: string[];
}

export async function createCustomRequestDoc(
  input: CreateCustomRequestInput
): Promise<CustomRequest> {
  if (!db) throw new Error('Backend not connected yet.');
  const today = new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();
  const payload = {
    type: input.type,
    productId: input.productId || '',
    productName: sanitizeText(input.productName || '', 120),
    buyerId: input.buyerId,
    buyerName: sanitizeText(input.buyerName, 80),
    buyerEmail: sanitizeText(input.buyerEmail || '', 160),
    sellerId: input.sellerId || '',
    title: sanitizeText(input.title, 140),
    description: sanitizeText(input.description, 3000),
    budget: sanitizeText(input.budget, 60),
    timeline: sanitizeText(input.timeline, 60),
    integrations: input.integrations.map((i) => sanitizeText(i, 40)).filter(Boolean).slice(0, 10),
    status: 'Open' as const,
    createdAt: today,
    unreadForBuyer: 0,
    unreadForSeller: input.sellerId ? 1 : 0,
    lastMessageAt: nowIso,
  };
  try {
    const refDoc = await addDoc(collection(db, REQUESTS_COLLECTION), payload);
    return mapDocToRequest(refDoc.id, { ...payload });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, REQUESTS_COLLECTION);
  }
}

export async function deleteCustomRequestDoc(id: string): Promise<void> {
  if (!db) throw new Error('Backend not connected yet.');
  const path = `${REQUESTS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, REQUESTS_COLLECTION, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateCustomRequestStatus(
  requestId: string,
  status: RequestStatus
): Promise<void> {
  if (!db) throw new Error('Backend not connected yet.');
  const path = `${REQUESTS_COLLECTION}/${requestId}`;
  try {
    await updateDoc(doc(db, REQUESTS_COLLECTION, requestId), {
      status,
      unreadForBuyer: increment(1),
      lastMessageAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ---------------- Request Chat Thread ----------------

export function subscribeRequestMessages(
  requestId: string,
  onData: (messages: RequestMessage[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  if (!db || !requestId) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, REQUESTS_COLLECTION, requestId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: RequestMessage[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          requestId: String(data.requestId || requestId),
          senderId: String(data.senderId || ''),
          senderName: String(data.senderName || 'Member'),
          senderRole: data.senderRole === 'seller' ? 'seller' : 'buyer',
          body: String(data.body || ''),
          createdAt: String(data.createdAt || ''),
        };
      });
      onData(items);
    },
    (err) => {
      console.error('Messages listener error:', err);
      onError?.('Unable to load replies right now.');
      onData([]);
    }
  );
}

export async function sendRequestMessage(
  requestId: string,
  input: {
    senderId: string;
    senderName: string;
    senderRole: UserRole;
    body: string;
  }
): Promise<void> {
  if (!db) throw new Error('Backend not connected yet.');
  const nowIso = new Date().toISOString();
  const cleanBody = sanitizeText(input.body, 2000);
  if (!cleanBody) throw new Error('Message cannot be empty.');
  const msgPath = `${REQUESTS_COLLECTION}/${requestId}/messages`;
  try {
    await addDoc(collection(db, REQUESTS_COLLECTION, requestId, 'messages'), {
      requestId,
      senderId: input.senderId,
      senderName: sanitizeText(input.senderName, 80) || 'Member',
      senderRole: input.senderRole,
      body: cleanBody,
      createdAt: nowIso,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, msgPath);
  }

  const reqPath = `${REQUESTS_COLLECTION}/${requestId}`;
  try {
    if (input.senderRole === 'buyer') {
      await updateDoc(doc(db, REQUESTS_COLLECTION, requestId), {
        unreadForSeller: increment(1),
        unreadForBuyer: 0,
        lastMessageAt: nowIso,
      });
    } else {
      await updateDoc(doc(db, REQUESTS_COLLECTION, requestId), {
        unreadForBuyer: increment(1),
        unreadForSeller: 0,
        lastMessageAt: nowIso,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, reqPath);
  }
}

export async function markRequestThreadRead(
  requestId: string,
  viewerRole: UserRole
): Promise<void> {
  if (!db || !requestId) return;
  const reqPath = `${REQUESTS_COLLECTION}/${requestId}`;
  try {
    await updateDoc(
      doc(db, REQUESTS_COLLECTION, requestId),
      viewerRole === 'buyer' ? { unreadForBuyer: 0 } : { unreadForSeller: 0 }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, reqPath);
  }
}

// ---------------- Orders (read-only on client) ----------------

function mapDocToOrder(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    buyerId: String(data.buyerId || ''),
    buyerName: String(data.buyerName || ''),
    sellerId: String(data.sellerId || ''),
    items: Array.isArray(data.items) ? (data.items as Order['items']) : [],
    subtotal: Number(data.subtotal ?? 0),
    total: Number(data.total ?? 0),
    status: (['Completed', 'Processing', 'Refunded'].includes(String(data.status))
      ? String(data.status)
      : 'Processing') as Order['status'],
    date: String(data.date || ''),
  };
}

export function subscribeBuyerOrders(
  uid: string,
  onData: (items: Order[]) => void
): Unsubscribe {
  if (!db || !uid) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('buyerId', '==', uid),
    orderBy('date', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>)));
    },
    () => {
      onData([]);
    }
  );
}

export function subscribeSellerOrders(
  uid: string,
  onData: (items: Order[]) => void
): Unsubscribe {
  if (!db || !uid) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('sellerId', '==', uid),
    orderBy('date', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapDocToOrder(d.id, d.data() as Record<string, unknown>)));
    },
    () => {
      onData([]);
    }
  );
}
