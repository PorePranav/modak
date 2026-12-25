import type {
  Address,
  BlockedDate,
  FulfilmentType,
  Order,
  OrderAddress,
  OrderItem,
  OrderStatus,
  Product,
  ProductCategory,
  ProductOption,
  ProductUnit,
  User,
} from './types';

export type AdminOrder = Omit<Order, 'deliveryAddress' | 'orderItems'> & {
  user: Pick<User, 'id' | 'name' | 'email'>;
  deliveryAddress:
    | (OrderAddress &
        Pick<Address, 'latitude' | 'longitude' | 'distanceFromStore'>)
    | null;
  orderItems: (OrderItem & { hsnCode: string | null })[];
  payments: AdminPayment[];
};

export type AdminOrderDetails = AdminOrder & {
  nextStatuses: OrderStatus[];
};

export type AdminPayment = {
  id: string;
  razorpayPaymentId: string;
  amount: string;
  paymentTime: string;
  status: 'SUCCESS' | 'FAILED';
};

export type AdminOrderParams = {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  fulfilmentType?: string;
  requestedDate?: string;
};

export type AdminProductParams = {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  show?: string;
};

export type AdminOrderPage = {
  orders: AdminOrder[];
  total: number;
};

export type UpdateOrderStatusPayload = {
  orderId: string;
  status: OrderStatus;
};

type Sales = {
  amount: string | number;
  orders: number;
};

export type UpcomingDay = {
  date: string;
  pickup: number;
  delivery: number;
  boxes: number;
};

export type Dashboard = {
  today: string;
  sales: { today: Sales; thisMonth: Sales };
  upcomingDays: UpcomingDay[];
  boxesToMake: number;
  openOrders: { total: number; dueToday: number; overdue: number };
  paymentIssues: Pick<Order, 'id' | 'contactName' | 'totalAmount'>[];
};

export type PrepItem = {
  productOptionId: string;
  productName: string;
  optionLabel: string;
  unit: ProductUnit;
  amount: number;
  pickup: number;
  delivery: number;
  total: number;
};

export type PrepOrder = {
  id: string;
  status: OrderStatus;
  fulfilmentType: FulfilmentType;
  contactName: string;
  contactPhone: string;
  deliveryAddress: { area: string } | null;
  orderItems: Pick<
    OrderItem,
    'id' | 'productName' | 'optionLabel' | 'quantity'
  >[];
};

export type PrepList = {
  date: string;
  items: PrepItem[];
  orders: PrepOrder[];
};

export type AdminProductOption = ProductOption & {
  tallyName: string | null;
  isActive: boolean;
};

export type AdminProduct = Omit<Product, 'options'> & {
  hsnCode: string;
  isActive: boolean;
  options: AdminProductOption[];
};

export type AdminProductPage = {
  products: AdminProduct[];
  total: number;
};

export type ProductPayload = {
  name: string;
  marathiName: string;
  category: ProductCategory;
  minLeadDays: number;
  description: string;
  hsnCode: string;
  gstRate: number;
  isActive: boolean;
};

export type ProductOptionPayload = {
  label: string;
  unit: ProductUnit;
  amount: number;
  price: number;
  tallyName: string;
};

export type CreateProductPayload = ProductPayload & {
  options: ProductOptionPayload[];
};

export type UpdateProductPayload = {
  productId: string;
  newProductData: Partial<ProductPayload>;
};

export type AddProductOptionPayload = {
  productId: string;
  newOption: ProductOptionPayload;
};

export type UpdateProductOptionPayload = {
  productId: string;
  optionId: string;
  newOptionData: {
    label?: string;
    price?: number;
    tallyName?: string;
    isActive?: boolean;
  };
};

export type AdminBlockedDate = BlockedDate & {
  orderCount: number;
};

export type DeliveryFeeTier = {
  upToKm: number;
  fee: number;
};

type StoreSettings = {
  isPaused: boolean;
  pauseMessage: string | null;
  deliveryFeeTiers: DeliveryFeeTier[];
  deliveryFeePerKm: number;
  maxDeliveryDistanceKm: number;
  freeDeliveryAbove: number | null;
  minLeadDays: number;
  opensAt: string;
  closesAt: string;
  legalName: string | null;
  registeredAddress: string | null;
  gstin: string | null;
  fssaiNumber: string | null;
  invoicePrefix: string | null;
};

export type AdminStore = StoreSettings & {
  blockedDates: AdminBlockedDate[];
  canIssueInvoices: boolean;
  ordersAwaitingInvoice: number;
};

export type UpdateStorePayload = Partial<StoreSettings>;

export type IssuedInvoices = {
  issued: number;
  remaining: number;
};

export type ReportPeriod = {
  from: string;
  to: string;
};

export type ReportFormat = 'csv' | 'pdf';

export type ReportTotals = {
  orders: number;
  totalAmount: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
};

type ReportAmounts = Omit<ReportTotals, 'orders'>;

export type ReportDay = ReportAmounts & {
  date: string;
  sales: number;
  refunds: number;
};

export type ReportItem = ReportAmounts & {
  name: string;
  sold: number;
  refunded: number;
};

export type SalesReport = ReportPeriod & {
  sales: ReportTotals;
  refunds: ReportTotals;
  withoutGst: { sales: number; refunds: number };
  days: ReportDay[];
  items: ReportItem[];
};

export type BlockDatePayload = {
  date: string;
  reason?: string;
};
