import type { Product, ProductCategory, ProductUnit } from './catalog';
import type { LocalizedText } from './types';

export type OrderStatus = 'pending' | 'confirmed' | 'ready' | 'dispatched' | 'completed' | 'rejected' | 'cancelled';
// completed is shown to people as "Delivered". It is the status that creates a purchase stamp.

/** Snapshot of the product at order time, so later edits never rewrite history. */
export interface OrderItem {
  productId: string;
  name: LocalizedText;
  unit: ProductUnit;
  unitPrice: number;
  quantity: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
  /** Set when the customer made the change (their own cancellation), so it is not notified back to them. */
  by?: 'customer';
}

export interface Order {
  id: string;
  farmId: string;
  customerId: string;
  customerName: LocalizedText;
  /** Present only when the customer consented to share contact details with the farm. */
  customerPhone?: string;
  items: OrderItem[];
  total: number; // AED
  status: OrderStatus;
  note?: string;
  rejectionReason?: string;
  history: OrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

/** Farmer side. The backend resolves "mine" from identity and enforces valid transitions. */
export interface OrderService {
  listMine(): Promise<Order[]>; // newest first
  updateStatus(id: string, status: OrderStatus, reason?: string): Promise<Order>;
}

export interface CustomerSummary {
  customerId: string;
  name: LocalizedText;
  phone?: string; // consent only
  orderCount: number;
  completedCount: number;
  totalSpent: number; // completed orders only
  lastOrderAt: string;
  topProducts: Array<{ productId: string; name: LocalizedText; unit: ProductUnit; quantity: number }>;
}

export interface CustomerService {
  listMine(): Promise<CustomerSummary[]>;
}

export interface MonthlyPoint {
  year: number;
  month: number; // 1-12
  sales: number; // completed orders, AED
  orders: number; // all orders created that month
}

export interface Overview {
  totals: {
    listedProducts: number;
    inStockProducts: number;
    pendingOrders: number;
    confirmedOrders: number; // confirmed + ready
    completedOrders: number;
    totalSales: number;
  };
  salesByMonth: MonthlyPoint[];
  recentOrders: Order[];
  alerts: Product[]; // low or unavailable products
  activity: Array<{ orderId: string; customerName: LocalizedText; status: OrderStatus; at: string }>;
}

export interface Analytics {
  salesByMonth: MonthlyPoint[];
  topProducts: Array<{ productId: string; name: LocalizedText; unit: ProductUnit; quantity: number; revenue: number }>;
  byCategory: Array<{ category: ProductCategory; revenue: number }>;
  byStatus: Record<OrderStatus, number>;
  customers: { total: number; repeat: number };
  inventoryByWeek: Array<{ weekStart: string; added: number; removed: number }>;
}

export interface AnalyticsService {
  getOverview(): Promise<Overview>;
  getAnalytics(): Promise<Analytics>;
}
