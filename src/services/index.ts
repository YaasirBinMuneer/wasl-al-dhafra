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
import type { PublicService } from './contracts/public';
import { mockPublicService } from './mock/publicService';
import { httpPublicService } from './http/publicService';
import type {
  CustomerHomeService, CustomerOrderService, CustomerProfileService, FollowService,
} from './contracts/customer';
import type { EventService } from './contracts/events';
import { mockCustomerOrderService } from './mock/customerOrderService';
import { mockEventService } from './mock/eventService';
import { mockFollowService } from './mock/followService';
import { mockCustomerHomeService } from './mock/homeService';
import { mockProfileService } from './mock/profileService';
import {
  httpCustomerHomeService, httpCustomerOrderService, httpCustomerProfileService, httpFollowService,
} from './http/customerService';
import { httpEventService } from './http/eventService';
import type { PassportService } from './contracts/passport';
import { mockPassportService } from './mock/passportService';
import { httpPassportService } from './http/passportService';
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
export const publicService: PublicService = useMock ? mockPublicService : httpPublicService;
export const followService: FollowService = useMock ? mockFollowService : httpFollowService;
export const customerOrderService: CustomerOrderService = useMock ? mockCustomerOrderService : httpCustomerOrderService;
export const customerProfileService: CustomerProfileService = useMock ? mockProfileService : httpCustomerProfileService;
export const customerHomeService: CustomerHomeService = useMock ? mockCustomerHomeService : httpCustomerHomeService;
export const eventService: EventService = useMock ? mockEventService : httpEventService;
export const passportService: PassportService = useMock ? mockPassportService : httpPassportService;
export const devTools: DevTools | undefined = useMock ? mockDevTools : undefined;
