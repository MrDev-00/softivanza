export type UserRole = 'buyer' | 'seller';

export type RouteView =
  | 'home'
  | 'marketplace'
  | 'detail'
  | 'upload'
  | 'pricing'
  | 'custom'
  | 'dashboard';

export type ListingStatus = 'published' | 'draft';

export type VisualPreset =
  | 'ai-copilot'
  | 'crm-suite'
  | 'dev-cli'
  | 'ecommerce-kit'
  | 'automation-flow'
  | 'analytics-board'
  | 'mobile-fintech'
  | 'wellness-app'
  | 'kanban-flow'
  | 'docs-wiki'
  | 'billing-portal'
  | 'security-vault'
  | 'support-desk';

export interface LicenseOption {
  id: 'standard' | 'team' | 'extended';
  name: string;
  description: string;
  priceMultiplier: number;
}

export interface VersionHistoryEntry {
  version: string;
  date: string;
  notes?: string;
  replacedVersion?: string;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  categoryDisplay?: string;
  price: number; // 0 for free (PKR)
  isFree: boolean;
  platform: ('Web' | 'Desktop' | 'Mobile' | 'CLI' | 'Self-Hosted')[];
  techStack: string[];
  features: string[];
  rating: number;
  reviewCount: number;
  downloads: number;
  sellerId: string;
  sellerName: string;
  sellerTitle: string;
  version: string;
  lastUpdated: string;
  coverImage?: string;
  visualPreset: VisualPreset;
  status: ListingStatus;
  demoUrl: string;
  customizable: boolean;
  avgCustomDays: string;
  customizationPrice?: number;
  aiIntegrationNote?: string;
  isBuiltIn?: boolean;
  createdAt?: string;
  updatedAt?: string;

  // App Auto-Update fields (optional)
  githubRepoUrl?: string;
  currentVersion?: string;
  latestVersion?: string;
  updateAvailable?: boolean;
  lastUpdateCheckAt?: string;
  latestReleaseUrl?: string;
  latestReleaseNotes?: string;
  latestReleaseDate?: string;
  versionHistory?: VersionHistoryEntry[];
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  company: string;
  bio?: string;
  photoURL?: string;
  joinedDate: string;
  payoutNote?: string;
}

export interface CartItem {
  productId: string;
  license: 'standard' | 'team' | 'extended';
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  license: 'standard' | 'team' | 'extended';
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  status: 'Completed' | 'Processing' | 'Refunded';
  date: string;
}

export type RequestStatus = 'Open' | 'In Review' | 'Completed' | 'Closed';

export interface CustomRequest {
  id: string;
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
  status: RequestStatus;
  createdAt: string;
  unreadForBuyer?: number;
  unreadForSeller?: number;
  lastMessageAt?: string;
}

export interface RequestMessage {
  id: string;
  requestId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant: 'danger' | 'primary';
  onConfirm: () => void;
}
