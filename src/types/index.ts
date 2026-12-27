export type Role = 'buyer' | 'seller' | 'admin';

export type RouteView =
  | 'home'
  | 'marketplace'
  | 'detail'
  | 'upload'
  | 'pricing'
  | 'custom'
  | 'dashboard';

export type ProductStatus = 'approved' | 'pending' | 'rejected';

export type VisualPreset =
  | 'ai-copilot'
  | 'crm-suite'
  | 'dev-cli'
  | 'ecommerce-kit'
  | 'automation-flow'
  | 'analytics-board'
  | 'mobile-fintech'
  | 'kanban-flow'
  | 'docs-wiki'
  | 'billing-portal'
  | 'security-vault'
  | 'support-desk';

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  authorRole: string;
  rating: number;
  comment: string;
  date: string;
}

export interface LicenseOption {
  id: 'standard' | 'team' | 'extended';
  name: string;
  description: string;
  priceMultiplier: number;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  price: number; // 0 for free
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
  sellerRating: number;
  version: string;
  lastUpdated: string;
  coverImage?: string;
  visualPreset: VisualPreset;
  status: ProductStatus;
  featured: boolean;
  trending: boolean;
  demoUrl: string;
  customizable: boolean;
  avgCustomDays: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  company: string;
  joinedDate: string;
  verified: boolean;
  plan: 'Starter' | 'Pro' | 'Business';
  bio?: string;
  payoutMethod?: string;
  totalSpent?: number;
  totalEarned?: number;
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
  discount: number;
  promoCode?: string;
  total: number;
  status: 'Completed' | 'Processing' | 'Refunded';
  date: string;
}

export type RequestStatus = 'Open' | 'Proposal Sent' | 'In Progress' | 'Completed' | 'Declined';

export interface CustomRequest {
  id: string;
  type: 'customize' | 'new';
  productId?: string;
  productName?: string;
  buyerId: string;
  buyerName: string;
  sellerId?: string;
  title: string;
  description: string;
  budget: string;
  timeline: string;
  integrations: string[];
  status: RequestStatus;
  createdAt: string;
}

export interface Proposal {
  id: string;
  requestId: string;
  requestTitle: string;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  price: number;
  timeline: string;
  deliverables: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  createdAt: string;
}

export interface Message {
  id: string;
  threadId: string;
  senderName: string;
  senderRole: Role;
  recipientName: string;
  subject: string;
  body: string;
  timestamp: string;
  read: boolean;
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
