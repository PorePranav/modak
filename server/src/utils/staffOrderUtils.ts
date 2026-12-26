import AppError from './AppError';
import { calculateGst, sumGst } from './gstUtils';
import { customerTypeLabels, formatAddress, sourceLabels } from './orderUtils';
import { formatDate, formatMoney } from './pdfUtils';
import { findSavedLocation } from './savedAddressUtils';
import {
  CustomerType,
  FulfilmentType,
  UserRole,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import type {
  CreateStaffOrderInput,
  UpdateStaffOrderInput,
} from '../validators/staffOrder.validations';

type StaffOrderInput = CreateStaffOrderInput | UpdateStaffOrderInput;

type StoredOrder = Prisma.OrderGetPayload<{
  include: {
    orderItems: true;
    deliveryAddress: true;
    user: { select: { email: true } };
  };
}>;

type OrderLine = Pick<
  StoredOrder['orderItems'][number],
  | 'productOptionId'
  | 'productName'
  | 'optionLabel'
  | 'unitPrice'
  | 'hsnCode'
  | 'gstRate'
  | 'quantity'
  | 'discountPercent'
>;

const zero = new Prisma.Decimal(0);

const getWholesaleCustomer = async (
  tx: Prisma.TransactionClient,
  { customerType, customerId }: StaffOrderInput,
  currentCustomerId?: string | null,
) => {
  if (customerType !== CustomerType.WHOLESALE) return null;

  const customer = customerId
    ? await tx.customer.findUnique({
        where: { id: customerId },
      })
    : null;

  const canOrder =
    customer?.type === CustomerType.WHOLESALE ||
    (customer && customer.id === currentCustomerId);

  if (!canOrder)
    throw new AppError(
      'Choose a wholesale customer from the customer list. Add new ones under Customers first',
      400,
    );

  return customer;
};

const getWebsiteAccount = async (
  tx: Prisma.TransactionClient,
  { customerType, userId }: StaffOrderInput,
) => {
  if (customerType === CustomerType.WHOLESALE || !userId) return null;

  const account = await tx.user.findFirst({
    where: { id: userId, role: UserRole.CUSTOMER },
    select: { id: true, email: true },
  });

  if (!account)
    throw new AppError(
      'This website account was not found. Please choose it again',
      400,
    );

  return account;
};

const getOrderLines = async (
  tx: Prisma.TransactionClient,
  items: StaffOrderInput['items'],
  currentItems: OrderLine[],
  usualDiscount: Prisma.Decimal | null,
) => {
  const options = await tx.productOption.findMany({
    where: {
      id: { in: items.map(({ productOptionId }) => productOptionId) },
    },
    include: { product: true },
  });

  return items.map(({ productOptionId, quantity, discountPercent }) => {
    const currentItem = currentItems.find(
      (item) => item.productOptionId === productOptionId,
    );
    const option = options.find(({ id }) => id === productOptionId);
    const isOnSale =
      option?.isActive && option.product.isActive && option.price.gt(0);

    if (!option || (!currentItem && !isOnSale))
      throw new AppError(
        'One of the products is no longer available. Please choose again',
        400,
      );

    return {
      productOptionId,
      productName: currentItem?.productName ?? option.product.name,
      optionLabel: currentItem?.optionLabel ?? option.label,
      unitPrice: currentItem?.unitPrice ?? option.price,
      hsnCode: currentItem ? currentItem.hsnCode : option.product.hsnCode,
      gstRate: currentItem ? currentItem.gstRate : option.product.gstRate,
      quantity,
      usualDiscount,
      discountPercent:
        usualDiscount &&
        (discountPercent === null
          ? usualDiscount
          : new Prisma.Decimal(discountPercent)),
    };
  });
};

export const isAddressChanged = (
  currentAddress: StoredOrder['deliveryAddress'],
  input: StaffOrderInput,
) => {
  if (
    input.fulfilmentType !== FulfilmentType.DELIVERY ||
    !currentAddress?.fullAddress ||
    !currentAddress.area
  )
    return false;

  return (
    currentAddress.fullAddress.trim() !== input.address ||
    currentAddress.area.trim() !== input.area ||
    currentAddress.postalCode !== input.postalCode
  );
};

const getDeliveryAddress = async (
  tx: Prisma.TransactionClient,
  contactPhone: string,
  input: StaffOrderInput,
  currentAddress?: StoredOrder['deliveryAddress'],
) => {
  if (input.fulfilmentType !== FulfilmentType.DELIVERY) return null;

  const writtenAddress = {
    fullAddress: input.address,
    area: input.area,
    postalCode: input.postalCode,
  };
  const isSameAddress =
    currentAddress?.fullAddress === writtenAddress.fullAddress &&
    currentAddress.area === writtenAddress.area &&
    currentAddress.postalCode === writtenAddress.postalCode;
  const location =
    isSameAddress && currentAddress.latitude
      ? currentAddress
      : await findSavedLocation(tx, contactPhone, writtenAddress);

  return {
    ...writtenAddress,
    latitude: location?.latitude ?? null,
    longitude: location?.longitude ?? null,
    distanceFromStore: location?.distanceFromStore ?? null,
    locationConfirmedAt: location?.locationConfirmedAt ?? null,
  };
};

const getPercentOf = (amount: Prisma.Decimal, percent: Prisma.Decimal) =>
  amount.mul(percent).div(100).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);

const shareDiscount = (
  lineTotals: Prisma.Decimal[],
  discount: Prisma.Decimal,
  subtotal: Prisma.Decimal,
) => {
  let runningTotal = zero;
  let shared = zero;

  return lineTotals.map((lineTotal) => {
    runningTotal = runningTotal.add(lineTotal);
    const sharedSoFar = discount
      .mul(runningTotal)
      .div(subtotal)
      .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
    const share = sharedSoFar.sub(shared);
    shared = sharedSoFar;

    return share;
  });
};

export const getStaffOrderData = async (
  tx: Prisma.TransactionClient,
  input: StaffOrderInput,
  currentOrder?: Pick<
    StoredOrder,
    'customerId' | 'orderItems' | 'deliveryAddress'
  >,
) => {
  const customer = await getWholesaleCustomer(
    tx,
    input,
    currentOrder?.customerId,
  );
  const account = await getWebsiteAccount(tx, input);
  const lines = await getOrderLines(
    tx,
    input.items,
    currentOrder?.orderItems ?? [],
    customer?.discountPercent ?? null,
  );
  const lineTotals = lines.map(({ unitPrice, quantity }) =>
    unitPrice.mul(quantity),
  );
  const subtotal = lineTotals.reduce((total, line) => total.add(line), zero);
  const discounts = customer
    ? lines.map(({ discountPercent }, index) =>
        getPercentOf(lineTotals[index], discountPercent ?? zero),
      )
    : shareDiscount(
        lineTotals,
        new Prisma.Decimal(input.discountAmount),
        subtotal,
      );
  const discountAmount = discounts.reduce(
    (total, discount) => total.add(discount),
    zero,
  );
  const isDelivery = input.fulfilmentType === FulfilmentType.DELIVERY;
  const deliveryCharge = new Prisma.Decimal(
    isDelivery ? input.deliveryCharge : 0,
  );

  if (discountAmount.gt(subtotal))
    throw new AppError('The discount is more than the items total', 400);

  const exactTotal = subtotal.sub(discountAmount).add(deliveryCharge);
  const totalAmount = exactTotal.toDecimalPlaces(
    0,
    Prisma.Decimal.ROUND_HALF_UP,
  );

  if (totalAmount.lte(0))
    throw new AppError('The order total should be more than Rs. 0', 400);

  const orderItems = lines.map((line, index) => {
    const totalPrice = lineTotals[index];
    const discount = discounts[index];

    return {
      productOptionId: line.productOptionId,
      productName: line.productName,
      optionLabel: line.optionLabel,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      hsnCode: line.hsnCode,
      gstRate: line.gstRate,
      totalPrice,
      discountPercent: line.discountPercent,
      discountAmount: discount,
      ...calculateGst(totalPrice.sub(discount), line.gstRate ?? zero),
    };
  });

  const deliveryGstRate = Prisma.Decimal.max(
    ...orderItems.map(({ gstRate }) => gstRate ?? zero),
  );
  const deliveryGst = calculateGst(deliveryCharge, deliveryGstRate);
  const contactPhone = customer?.phone ?? input.contactPhone;

  return {
    order: {
      source: input.source,
      customerType: input.customerType,
      customerId: customer?.id ?? null,
      userId: account?.id ?? null,
      contactName: customer?.name ?? input.contactName,
      contactPhone,
      fulfilmentType: input.fulfilmentType,
      requestedDate: new Date(input.requestedDate),
      notes: input.notes,
      subtotal,
      discountAmount,
      deliveryCharge,
      roundOff: totalAmount.sub(exactTotal),
      totalAmount,
      deliveryGstRate,
      deliveryTaxableValue: deliveryGst.taxableValue,
      deliveryGstAmount: deliveryGst.gstAmount,
      ...sumGst([...orderItems, deliveryGst]),
    },
    orderItems,
    accountEmail: account?.email ?? null,
    changedDiscounts: lines.flatMap((line) =>
      line.usualDiscount &&
      line.discountPercent &&
      !line.discountPercent.eq(line.usualDiscount)
        ? `${getItemName(line)}: ${line.discountPercent}% discount instead of the usual ${line.usualDiscount}%`
        : [],
    ),
    deliveryAddress: await getDeliveryAddress(
      tx,
      contactPhone,
      input,
      currentOrder?.deliveryAddress,
    ),
  };
};

export const saveCustomer = async (
  tx: Prisma.TransactionClient,
  input: StaffOrderInput,
) => {
  if (input.customerType === CustomerType.WHOLESALE) return;

  const where = { phone: input.contactPhone };
  const isWholesaleCustomer =
    (await tx.customer.count({
      where: { ...where, type: CustomerType.WHOLESALE },
    })) > 0;

  if (isWholesaleCustomer) return;

  const details = {
    name: input.contactName,
    ...(input.fulfilmentType === FulfilmentType.DELIVERY && {
      address: input.address,
      area: input.area,
      postalCode: input.postalCode,
    }),
  };

  await tx.customer.upsert({
    where,
    create: { phone: input.contactPhone, ...details },
    update: details,
  });
};

const formatRupees = (amount: Prisma.Decimal) => `₹${formatMoney(amount)}`;

const fulfilmentLabels: Record<FulfilmentType, string> = {
  PICKUP: 'Pickup',
  DELIVERY: 'Delivery',
};

const formatPercent = (percent: Prisma.Decimal | null) => `${percent ?? 0}%`;

const toFullAddress = (
  address: {
    fullAddress: string;
    area: string;
    postalCode: string | null;
  } | null,
) =>
  formatAddress(
    address && {
      ...address,
      flatNumber: null,
      buildingName: null,
      roadName: null,
    },
  );

const getItemName = ({
  productName,
  optionLabel,
}: Pick<OrderLine, 'productName' | 'optionLabel'>) =>
  `${productName} (${optionLabel})`;

export const describeChanges = (
  oldOrder: StoredOrder,
  {
    order,
    orderItems,
    accountEmail,
    deliveryAddress,
  }: Awaited<ReturnType<typeof getStaffOrderData>>,
) => {
  const fields: [string, string | null, string | null][] = [
    ['Order from', sourceLabels[oldOrder.source], sourceLabels[order.source]],
    [
      'Customer type',
      customerTypeLabels[oldOrder.customerType],
      customerTypeLabels[order.customerType],
    ],
    ['Customer', oldOrder.contactName, order.contactName],
    ['Mobile', oldOrder.contactPhone, order.contactPhone],
    ['Website account', oldOrder.user?.email ?? null, accountEmail],
    [
      'Type',
      fulfilmentLabels[oldOrder.fulfilmentType],
      fulfilmentLabels[order.fulfilmentType],
    ],
    [
      'Date',
      formatDate(oldOrder.requestedDate),
      formatDate(order.requestedDate),
    ],
    [
      'Address',
      formatAddress(oldOrder.deliveryAddress),
      toFullAddress(deliveryAddress),
    ],
    [
      'Discount',
      formatRupees(oldOrder.discountAmount),
      formatRupees(order.discountAmount),
    ],
    [
      'Delivery charge',
      formatRupees(oldOrder.deliveryCharge),
      formatRupees(order.deliveryCharge),
    ],
    [
      'Total',
      formatRupees(oldOrder.totalAmount),
      formatRupees(order.totalAmount),
    ],
    ['Notes', oldOrder.notes, order.notes],
  ];

  const isLocationAdded =
    !oldOrder.deliveryAddress?.latitude && deliveryAddress?.latitude;
  const isLocationRemoved =
    oldOrder.deliveryAddress?.latitude &&
    deliveryAddress &&
    !deliveryAddress.latitude;

  const itemChanges = [
    ...oldOrder.orderItems
      .filter(
        ({ productOptionId }) =>
          !orderItems.some((item) => item.productOptionId === productOptionId),
      )
      .map((item) => `Removed ${item.quantity} × ${getItemName(item)}`),
    ...orderItems.flatMap((item) => {
      const oldItem = oldOrder.orderItems.find(
        ({ productOptionId }) => productOptionId === item.productOptionId,
      );

      if (!oldItem) return `Added ${item.quantity} × ${getItemName(item)}`;

      return oldItem.quantity === item.quantity
        ? []
        : `${getItemName(item)}: ${oldItem.quantity} to ${item.quantity}`;
    }),
  ];

  const discountChanges = orderItems.flatMap((item) => {
    const oldItem = oldOrder.orderItems.find(
      ({ productOptionId }) => productOptionId === item.productOptionId,
    );
    const oldDiscount = formatPercent(oldItem?.discountPercent ?? null);
    const newDiscount = formatPercent(item.discountPercent);

    return !oldItem || oldDiscount === newDiscount
      ? []
      : `${getItemName(item)} discount: ${oldDiscount} to ${newDiscount}`;
  });

  return {
    itemChanges,
    changes: [
      ...itemChanges,
      ...discountChanges,
      ...fields
        .filter(([, oldValue, newValue]) => oldValue !== newValue)
        .map(
          ([label, oldValue, newValue]) =>
            `${label}: ${oldValue ?? 'none'} to ${newValue ?? 'none'}`,
        ),
      ...(isLocationAdded ? ['Added the map location of the address'] : []),
      ...(isLocationRemoved
        ? ['Removed the map location of the old address']
        : []),
    ],
  };
};
