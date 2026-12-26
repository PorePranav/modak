import type {
  Address,
  BlockedDate,
  DeliveryFeeTier,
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

export type SavedAddress = Address & {
  deliveryFee: number | null;
};

export type StaffOrderSource = 'PHONE' | 'WHATSAPP' | 'WALK_IN';

export type CustomerType = 'RETAIL' | 'WHOLESALE';

export type OrderSource = 'WEBSITE' | StaffOrderSource;

export type StaffPaymentMethod = 'CASH' | 'UPI' | 'BANK_TRANSFER';

export type PaymentMethod = 'RAZORPAY' | StaffPaymentMethod;

type StaffName = Pick<User, 'name'>;

export type AdminOrder = Omit<Order, 'deliveryAddress' | 'orderItems'> & {
  source: OrderSource;
  customerType: CustomerType;
  customer: CustomerDetails | null;
  notes: string | null;
  amountPaid: string;
  balanceDue: string;
  refundableAmount: string;
  updatedAt: string;
  nextStatuses: OrderStatus[];
  canEdit: boolean;
  canCancel: boolean;
  isReadOnly: boolean;
  user: Pick<User, 'id' | 'name' | 'email'> | null;
  takenBy: StaffName | null;
  deliveryAddress:
    | (OrderAddress & {
        latitude: string | null;
        longitude: string | null;
        distanceFromStore: string | null;
      })
    | null;
  orderItems: AdminOrderItem[];
  payments: AdminPayment[];
};

export type AdminOrderItem = OrderItem & {
  productOptionId: string;
  hsnCode: string | null;
};

export type AdminOrderDetails = AdminOrder & {
  events: OrderEvent[];
};

export type OrderEventType =
  | 'CREATED'
  | 'EDITED'
  | 'STATUS_CHANGED'
  | 'PAYMENT_ADDED'
  | 'PAYMENT_CANCELLED'
  | 'CANCELLED';

export type OrderEvent = {
  id: string;
  type: OrderEventType;
  changes: string[];
  createdAt: string;
  user: StaffName;
};

export type AdminPayment = {
  id: string;
  method: PaymentMethod;
  razorpayPaymentId: string | null;
  reference: string | null;
  amount: string;
  paymentTime: string;
  status: 'SUCCESS' | 'FAILED' | 'CANCELLED';
  recordedBy: StaffName | null;
  cancelledBy: StaffName | null;
};

export type AdminOrderParams = {
  page: number;
  limit: number;
  search?: string;
  status?: string;
  fulfilmentType?: string;
  requestedDate?: string;
  source?: string;
  customerType?: string;
  payment?: string;
};

export type StaffPayment = {
  amount: number;
  method: StaffPaymentMethod;
  reference: string;
};

export type StaffOrderPayload = {
  source: StaffOrderSource;
  customerType: CustomerType;
  customerId: string | null;
  contactName: string;
  contactPhone: string;
  requestedDate: string;
  discountAmount: number;
  notes: string;
  items: {
    productOptionId: string;
    quantity: number;
    discountPercent: number | null;
  }[];
} & (
  | { fulfilmentType: 'PICKUP' }
  | {
      fulfilmentType: 'DELIVERY';
      deliveryCharge: number;
      address: string;
      area: string;
      postalCode: string;
    }
);

export type CreateStaffOrderPayload = StaffOrderPayload & {
  requestId: string;
  payment: StaffPayment | null;
};

export type EditStaffOrderPayload = {
  orderId: string;
  newOrderData: StaffOrderPayload & { updatedAt: string };
};

export type CancelOrderPayload = {
  orderId: string;
  reason: string;
};

export type AddPaymentPayload = {
  orderId: string;
  newPayment: StaffPayment & {
    type: 'RECEIVED' | 'RETURNED';
    paidOn: string;
  };
};

export type AddRefundPayload = {
  orderId: string;
  newRefund: {
    amount: number;
    reference: string;
    reason: string;
    paidOn: string;
  };
};

export type RemovePaymentPayload = {
  orderId: string;
  paymentId: string;
};

export type DispatchFile = 'packingSlips' | 'stickers';

export type CustomerDetails = {
  id: string;
  type: CustomerType;
  gstin: string | null;
  discountPercent: string;
  phone: string;
  name: string;
  address: string | null;
  area: string | null;
  postalCode: string | null;
  notes: string | null;
};

export type Customer = CustomerDetails & {
  orderCount: number;
  totalSpent: string | number;
  lastOrderAt: string | null;
  amountDue: string | number;
  oldestDueDate: string | null;
};

export type CustomerParams = {
  page: number;
  limit: number;
  search?: string;
  show?: string;
  type?: string;
};

export type DueAge = {
  fromDays: number;
  toDays: number | null;
  amount: string | number;
};

export type CustomerPage = {
  customers: Customer[];
  total: number;
  dues: { customers: number; amount: string | number; ages: DueAge[] };
};

export type CustomerPayload = Record<
  'name' | 'address' | 'area' | 'postalCode' | 'notes' | 'gstin',
  string
> & {
  type: CustomerType;
  discountPercent: number;
};

export type CreateCustomerPayload = CustomerPayload & { phone: string };

export type UpdateCustomerPayload = {
  customerId: string;
  newCustomerData: CustomerPayload;
};

export type Operator = Pick<User, 'id' | 'name' | 'email'> & {
  isActive: boolean;
  createdAt: string;
};

export type CreateOperatorPayload = Pick<User, 'name' | 'email'> & {
  password: string;
};

export type UpdateOperatorPayload = {
  operatorId: string;
  newOperatorData: { password?: string; isActive?: boolean };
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
  moneyDue: Sales;
  moneyToReturn: { id: string; contactName: string; amount: string }[];
};

export type PrepItem = {
  productOptionId: string;
  productId: string;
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
  requestedDate: string;
  contactName: string;
  contactPhone: string;
  notes: string | null;
  deliveryAddress: { area: string } | null;
  orderItems: Pick<
    OrderItem,
    'id' | 'productName' | 'optionLabel' | 'quantity'
  >[];
};

export type PrepParams = ReportPeriod & {
  show: 'TO_MAKE' | 'ALL';
};

export type PrepList = ReportPeriod & {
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
  sameDayCutoff: string | null;
  sameDayPrepMinutes: number;
  isClosedOnSundays: boolean;
  legalName: string | null;
  registeredAddress: string | null;
  gstin: string | null;
  fssaiNumber: string | null;
  invoicePrefix: string | null;
  wholesalePrefix: string;
};

export type AdminStore = StoreSettings & {
  blockedDates: AdminBlockedDate[];
  canIssueInvoices: boolean;
  ordersAwaitingInvoice: number;
  nextInvoiceNumbers: Record<CustomerType, number>;
};

export type UpdateStorePayload = Partial<StoreSettings> & {
  nextInvoiceNumbers?: Partial<Record<CustomerType, number>>;
};

export type IssuedInvoices = {
  issued: number;
  remaining: number;
};

export type ReportPeriod = {
  from: string;
  to: string;
};

export type ReportParams = ReportPeriod & {
  customerType: CustomerType | '';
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
