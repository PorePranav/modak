export type Props = {
  children: React.ReactNode;
};

export type UserRole = 'ADMIN' | 'OPERATOR' | 'CUSTOMER';

export type User = {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
};

export type LoginPayload = {
  loginCodeId: string;
  code: string;
};

export type ProductCategory =
  | 'SWEETS'
  | 'LADOO'
  | 'FARAL'
  | 'CHIWDA'
  | 'NAMKEEN'
  | 'GIFT_BOX'
  | 'SNACK_BOX'
  | 'OTHER';

export type ProductUnit = 'PIECE' | 'GRAM';

export type ProductOption = {
  id: string;
  productId: string;
  label: string;
  unit: ProductUnit;
  amount: number;
  price: string;
};

export type Product = {
  id: string;
  name: string;
  marathiName: string | null;
  description: string;
  category: ProductCategory;
  imageUrl: string | null;
  gstRate: string;
  minLeadDays: number;
  options: ProductOption[];
};

export type ProductParams = {
  page: number;
  limit: number;
  search?: string;
  category?: ProductCategory;
};

export type ProductPage = {
  products: Product[];
  total: number;
  page: number;
  limit: number;
};

export type CartItem = {
  id: string;
  quantity: number;
  productOption: {
    id: string;
    label: string;
    price: string;
    isActive: boolean;
    product: {
      id: string;
      name: string;
      description: string;
      imageUrl: string | null;
      minLeadDays: number;
      isActive: boolean;
    };
  };
};

export type Cart = {
  id: string;
  items: CartItem[];
  totalCartPrice: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
};

export type AddCartItemPayload = {
  productOptionId: string;
  quantity: number;
};

export type UpdateCartItemPayload = {
  cartItemId: string;
  quantity: number;
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type ConfirmLocationPayload = {
  code: string;
  location: Coordinates;
};

export type AddressPayload = Coordinates & {
  fullName: string;
  phoneNumber: string;
  flatNumber: string;
  buildingName: string;
  roadName: string;
  area: string;
  postalCode: string;
};

export type Address = Omit<AddressPayload, 'latitude' | 'longitude'> & {
  id: string;
  latitude: string;
  longitude: string;
  distanceFromStore: string;
};

export type UpdateAddressPayload = {
  addressId: string;
  newAddressData: Partial<AddressPayload>;
};

export type DeliveryFee = {
  addressId: string;
  distanceFromStore: number;
  deliveryCharge: number;
};

export type FulfilmentType = 'PICKUP' | 'DELIVERY';

export type CreateOrderPayload =
  | {
      fulfilmentType: 'PICKUP';
      requestedDate: string;
      contactName: string;
      contactPhone: string;
    }
  | {
      fulfilmentType: 'DELIVERY';
      requestedDate: string;
      addressId: string;
    };

export type CreatedOrder = {
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
};

export type VerifyPaymentPayload = {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKED'
  | 'READY_FOR_PICKUP'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type OrderItem = {
  id: string;
  productName: string;
  optionLabel: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  discountPercent: string | null;
  gstRate: string | null;
  productOption: { product: { id: string; imageUrl: string | null } };
};

export type OrderAddress = {
  fullAddress?: string | null;
  flatNumber: string | null;
  buildingName: string | null;
  roadName: string | null;
  area: string;
  postalCode: string | null;
};

export type Invoice = {
  number: string;
  issuedAt: string;
  cancelledAt: string | null;
};

export type StaffOrderSource = 'PHONE' | 'WHATSAPP' | 'WALK_IN';

export type OrderSource = 'WEBSITE' | StaffOrderSource;

export type Order = {
  id: string;
  source: OrderSource;
  status: OrderStatus;
  fulfilmentType: FulfilmentType;
  requestedDate: string;
  contactName: string;
  contactPhone: string;
  subtotal: string;
  discountAmount: string;
  deliveryCharge: string;
  roundOff: string;
  totalAmount: string;
  taxableValue: string | null;
  cgstAmount: string | null;
  sgstAmount: string | null;
  paymentStatus: boolean;
  amountPaid: string;
  balanceDue: string;
  refundAmount?: string;
  createdAt: string;
  invoice: Invoice | null;
  deliveryAddress: OrderAddress | null;
  riderBookings: { trackingUrl: string }[];
  manualShipment: {
    partnerName: string;
    reference: string | null;
    trackingUrl: string | null;
  } | null;
  orderItems: OrderItem[];
};

export type OrderPage = {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
};

export type BlockedDate = {
  date: string;
  reason: string | null;
};

export type DeliveryFeeTier = {
  upToKm: number;
  fee: number;
};

export type Store = {
  isPaused: boolean;
  pauseMessage: string | null;
  minLeadDays: number;
  maxDeliveryDistanceKm: number;
  freeDeliveryAbove: number | null;
  deliveryFeeTiers: DeliveryFeeTier[];
  deliveryFeePerKm: number;
  opensAt: string;
  closesAt: string;
  sameDayCutoff: string | null;
  sameDayPrepMinutes: number;
  isClosedOnSundays: boolean;
  legalName: string | null;
  registeredAddress: string | null;
  fssaiNumber: string | null;
  blockedDates: BlockedDate[];
};
