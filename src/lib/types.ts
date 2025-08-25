// Core domain types
export interface Order {
  orderId: string;
  requestId: string;
  tenantId: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  buyer: Buyer;
  items: OrderItem[];
  attachment?: Attachment;
  total: number;
}

export interface Buyer {
  email: string;
  name: string;
}

export interface OrderItem {
  sku: string;
  qty: number;
  price: number;
}

export interface Attachment {
  filename: string;
  storageKey: string;
  contentType: string;
  size: number;
}

export type OrderStatus = 
  | 'PENDING' 
  | 'PAID'
  | 'CANCELLED';

// API request/response types
export interface CreateOrderRequest {
  requestId: string;
  tenantId: string;
  buyer: Buyer;
  items: OrderItem[];
  attachment?: {
    storageKey: string;
    filename: string;
    contentType: string;
    size: number;
  };
}

export interface ListOrdersParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  buyerEmail?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ListOrdersResponse {
  orders: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

// Upload types
export interface PresignedUrlRequest {
  filename: string;
  contentType: string;
  size: number;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  storageKey: string;
}

// Auth types
export interface AuthTokenRequest {
  tenantId: string;
  userId: string;
}

export interface AuthTokenResponse {
  token: string;
  expiresAt: string;
}

// WebSocket types
export interface WebSocketMessage {
  type: 'order.updated' | 'order.created';
  data: Order;
}

// Form types
export interface OrderFormData {
  buyer: Buyer;
  items: OrderItem[];
  attachment?: File;
}

// UI state types
export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  timestamp: number;
}

export interface FilterState {
  status?: OrderStatus;
  buyerEmail?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
