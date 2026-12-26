import type {
  AdminOrder,
  Customer,
  CustomerDetails,
  CustomerType,
  StaffOrderPayload,
  StaffPayment,
  StaffPaymentMethod,
  WebsiteAccount,
} from '../../../types/adminTypes';
import type {
  FulfilmentType,
  Product,
  StaffOrderSource,
} from '../../../types/types';
import {
  addDays,
  formatDays,
  fromDateOnly,
  getTodayInIndia,
  toDateOnly,
} from '../../../utils/dates';

export type OrderFormItem = {
  productOptionId: string;
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  discount: string;
};

export type OrderFormValues = {
  source: StaffOrderSource;
  customerType: CustomerType;
  customer: CustomerDetails | null;
  contactName: string;
  contactPhone: string;
  account: WebsiteAccount | null;
  requestedDate: string;
  fulfilmentType: FulfilmentType;
  address: string;
  area: string;
  postalCode: string;
  deliveryCharge: string;
  isChargeTyped: boolean;
  discount: string;
  discountType: 'RUPEES' | 'PERCENT';
  notes: string;
  items: OrderFormItem[];
};

export type ChangeOrderForm = (newValues: Partial<OrderFormValues>) => void;

export const emptyContact = {
  customer: null,
  contactName: '',
  contactPhone: '',
  account: null,
  address: '',
  area: '',
  postalCode: '',
  isChargeTyped: false,
};

export function getEmptyOrder(): OrderFormValues {
  return {
    ...emptyContact,
    source: 'WALK_IN',
    customerType: 'RETAIL',
    requestedDate: getTodayInIndia(),
    fulfilmentType: 'PICKUP',
    deliveryCharge: '',
    discount: '',
    discountType: 'RUPEES',
    notes: '',
    items: [],
  };
}

const toInput = (amount: string) => (Number(amount) ? amount : '');

export function toOrderForm(order: AdminOrder): OrderFormValues {
  const { deliveryAddress } = order;

  return {
    source: order.source as StaffOrderSource,
    customerType: order.customerType,
    customer: order.customer,
    contactName: order.contactName,
    contactPhone: order.contactPhone,
    account: order.user,
    requestedDate: order.requestedDate.slice(0, 10),
    fulfilmentType: order.fulfilmentType,
    address: deliveryAddress?.fullAddress ?? '',
    area: deliveryAddress?.area ?? '',
    postalCode: deliveryAddress?.postalCode ?? '',
    deliveryCharge: toInput(order.deliveryCharge),
    isChargeTyped: order.fulfilmentType === 'DELIVERY',
    discount:
      order.customerType === 'WHOLESALE' ? '' : toInput(order.discountAmount),
    discountType: 'RUPEES',
    notes: order.notes ?? '',
    items: order.orderItems.map((item) => ({
      productOptionId: item.productOptionId,
      productId: item.productOption.product.id,
      name: `${item.productName} (${item.optionLabel})`,
      unitPrice: Number(item.unitPrice),
      quantity: item.quantity,
      discount: item.discountPercent ?? '',
    })),
  };
}

export function getLockedAddress({
  fulfilmentType,
  address,
  area,
  postalCode,
}: OrderFormValues) {
  return fulfilmentType === 'DELIVERY' && address && area
    ? { address, area, postalCode, isChargeTyped: true }
    : null;
}

export function setItemDiscounts(items: OrderFormItem[], discount: string) {
  return items.map((item) => ({ ...item, discount }));
}

export function fillCustomer(
  customer: Customer,
  items: OrderFormItem[],
): Partial<OrderFormValues> {
  return {
    customerType: customer.type,
    ...(customer.type === 'WHOLESALE' && {
      customer,
      discount: '',
      items: setItemDiscounts(items, customer.discountPercent),
    }),
    contactName: customer.name,
    contactPhone: customer.phone,
    account: customer.account,
    address: customer.address ?? '',
    area: customer.area ?? '',
    postalCode: customer.postalCode ?? '',
    isChargeTyped: false,
  };
}

const roundMoney = (amount: number) =>
  Math.round((amount + Number.EPSILON) * 100) / 100;

export function getLineDiscount({
  unitPrice,
  quantity,
  discount,
}: OrderFormItem) {
  const pricePaise = Math.round(unitPrice * 100) * quantity;
  const percentHundredths = Math.round(Number(discount) * 100);

  return Math.floor((pricePaise * percentHundredths + 5000) / 10000) / 100;
}

export function getOrderTotals(values: OrderFormValues) {
  const { items, discount, discountType, fulfilmentType, customerType } =
    values;
  const isWholesale = customerType === 'WHOLESALE';
  const subtotal = roundMoney(
    items.reduce(
      (total, { unitPrice, quantity }) => total + unitPrice * quantity,
      0,
    ),
  );
  const discountAmount = roundMoney(
    isWholesale
      ? items.reduce((total, item) => total + getLineDiscount(item), 0)
      : discountType === 'PERCENT'
        ? (subtotal * Number(discount)) / 100
        : Number(discount),
  );
  const deliveryCharge =
    fulfilmentType === 'DELIVERY' ? Number(values.deliveryCharge) : 0;
  const exactTotal = roundMoney(subtotal - discountAmount + deliveryCharge);
  const total = Math.round(exactTotal);

  return {
    subtotal,
    discountAmount,
    deliveryCharge,
    roundOff: roundMoney(total - exactTotal),
    total,
  };
}

export function toOrderPayload(values: OrderFormValues): StaffOrderPayload {
  const { discountAmount, deliveryCharge } = getOrderTotals(values);
  const isWholesale = values.customerType === 'WHOLESALE';
  const details = {
    source: values.source,
    customerType: values.customerType,
    customerId: values.customer?.id ?? null,
    userId: isWholesale ? null : (values.account?.id ?? null),
    contactName: values.contactName,
    contactPhone: values.contactPhone,
    requestedDate: values.requestedDate,
    discountAmount: isWholesale ? 0 : discountAmount,
    notes: values.notes,
    items: values.items.map(({ productOptionId, quantity, discount }) => ({
      productOptionId,
      quantity,
      discountPercent: isWholesale ? Number(discount) : null,
    })),
  };

  if (values.fulfilmentType === 'PICKUP')
    return { ...details, fulfilmentType: 'PICKUP' };

  return {
    ...details,
    fulfilmentType: 'DELIVERY',
    deliveryCharge,
    address: values.address,
    area: values.area,
    postalCode: values.postalCode,
  };
}

export function getDateWarnings(
  { items, requestedDate }: OrderFormValues,
  products: Product[],
) {
  if (!requestedDate) return [];

  const today = fromDateOnly(getTodayInIndia());
  const shortNotice = products.filter(
    ({ options, minLeadDays }) =>
      requestedDate < toDateOnly(addDays(today, minLeadDays)) &&
      options.some(({ id }) =>
        items.some(({ productOptionId }) => productOptionId === id),
      ),
  );

  return shortNotice.map(
    ({ name, minLeadDays }) =>
      `${name} needs ${formatDays(minLeadDays)} of notice. Check with the kitchen.`,
  );
}

export type PaymentValues = {
  amount: string;
  method: StaffPaymentMethod;
  reference: string;
};

export function toPaymentPayload({
  amount,
  method,
  reference,
}: PaymentValues): StaffPayment {
  return {
    amount: Number(amount),
    method,
    reference: method === 'CASH' ? '' : reference,
  };
}
