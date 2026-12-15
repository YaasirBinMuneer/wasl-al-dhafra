import { env } from '@/config/env';
import type { AuthService, DevTools } from './contracts/auth';
import type { FarmService, InventoryService, ProductService, QrService } from './contracts/catalog';
import { mockAuthService, mockDevTools } from './mock/authService';
import {
  mockFarmService, mockInventoryService, mockProductService, mockQrService,
} from './mock/catalogService';
import { mockAnalyticsService, mockCustomerService, mockOrderService } from './mock/farmerService';
import { httpAnalyticsService, httpCustomerService, httpOrderService } from './http/farmerService';
import type { AnalyticsService, CustomerService, OrderService } from './contracts/orders';
import { httpAuthService } from './http/authService';
import {
  httpFarmService, httpInventoryService, httpProductService, httpQrService,
} from './http/catalogService';

// Single switch between mock and real adapters. Pages and hooks import from here only.
const useMock = env.apiMode === 'mock';

export const authService: AuthService = useMock ? mockAuthService : httpAuthService;
export const farmService: FarmService = useMock ? mockFarmService : httpFarmService;
export const productService: ProductService = useMock ? mockProductService : httpProductService;
export const qrService: QrService = useMock ? mockQrService : httpQrService;
export const inventoryService: InventoryService = useMock ? mockInventoryService : httpInventoryService;
export const orderService: OrderService = useMock ? mockOrderService : httpOrderService;
export const customerService: CustomerService = useMock ? mockCustomerService : httpCustomerService;
export const analyticsService: AnalyticsService = useMock ? mockAnalyticsService : httpAnalyticsService;
export const devTools: DevTools | undefined = useMock ? mockDevTools : undefined;
