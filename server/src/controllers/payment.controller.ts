import { Request, Response, NextFunction } from 'express';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

import {
  PENDING_ORDER_BATCH_SIZE,
  PENDING_ORDER_EXPIRY_MINUTES,
} from '../config/store.config';
import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import { calculateGst, sumGst } from '../utils/gstUtils';
import { issueInvoice } from '../utils/invoiceUtils';
import { formatDate } from '../utils/pdfUtils';
import { isUniqueConstraintError } from '../utils/prismaErrors';
import {
  checkStoreAcceptsOrder,
  getDeliveryCharge,
  getStoreSettings,
  getSubtotal,
} from '../utils/storeUtils';
import {
  getEarliestOrderDate,
  getRazorpayInstance,
} from '../utils/utilFunctions';
import {
  FulfilmentType,
  OrderStatus,
  PaymentStatus,
} from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import type { Order, StoreSettings } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type { RazorpayPayment } from '../types/customTypes';
import type {
  CreateOrderInput,
  VerifyPaymentInput,
} from '../validators/payment.validations';

const isValidSignature = (
  payload: string | Buffer,
  signature: string,
  secret?: string,
): boolean => {
  if (!secret) return false;

  const expected = createHmac('sha256', secret).update(payload).digest();
  const received = Buffer.from(signature, 'hex');

  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
};

const isValidRazorpaySignature = (req: Request): boolean => {
  const signature = req.headers['x-razorpay-signature'];

  if (!req.rawBody || typeof signature !== 'string') return false;

  return isValidSignature(
    req.rawBody,
    signature,
    process.env.RAZORPAY_WEBHOOK_SECRET,
  );
};

const fetchRazorpayPayment = async (
  razorpayPaymentId: string,
): Promise<RazorpayPayment> => {
  try {
    return await getRazorpayInstance().payments.fetch(razorpayPaymentId);
  } catch (err) {
    console.error('Razorpay payment lookup failed', err);

    throw new AppError(
      'We could not confirm the payment yet. Please check your order in a few minutes',
      502,
    );
  }
};

const recordCapturedPayment = async (
  order: Order,
  payment: RazorpayPayment,
): Promise<boolean> => {
  const isExpectedAmount =
    payment.currency === 'INR' && order.totalAmount.mul(100).eq(payment.amount);

  if (!isExpectedAmount)
    console.error(
      `Payment ${payment.id} of ${payment.amount} ${payment.currency} does not match order ${order.id}`,
    );

  const paymentData = {
    amount: new Prisma.Decimal(payment.amount).div(100),
    paymentTime: new Date(payment.created_at * 1000),
    status: PaymentStatus.SUCCESS,
  };

  const confirmedAt = new Date();
  const { userId } = order;

  await prisma.$transaction(async (tx) => {
    await tx.payment.upsert({
      where: { razorpayPaymentId: payment.id },
      create: {
        ...paymentData,
        razorpayPaymentId: payment.id,
        userId,
        orderId: order.id,
      },
      update: paymentData,
    });

    if (!isExpectedAmount) {
      await tx.order.update({
        where: { id: order.id },
        data: { checkoutKey: null },
      });

      return;
    }

    const confirmedOrder = await tx.order.updateMany({
      where: { id: order.id, paymentStatus: false },
      data: {
        status: OrderStatus.CONFIRMED,
        paymentStatus: true,
        amountPaid: order.totalAmount,
        checkoutKey: null,
        confirmedAt,
        refundedAt: null,
      },
    });

    if (confirmedOrder.count === 0) return;

    const orderItems = await tx.orderItem.findMany({
      where: { orderId: order.id },
      select: { productOptionId: true },
    });

    if (userId)
      await tx.cartItem.deleteMany({
        where: {
          cart: { userId },
          productOptionId: {
            in: orderItems.map((item) => item.productOptionId),
          },
        },
      });

    await tx.customer.createMany({
      data: { name: order.contactName, phone: order.contactPhone },
      skipDuplicates: true,
    });

    await issueInvoice(tx, order, confirmedAt);
  });

  return isExpectedAmount;
};

const fetchOrderPayments = async ({ id, razorpayOrderId }: Order) => {
  if (!razorpayOrderId)
    throw new AppError(`Order ${id} was not placed on the website`, 400);

  const { items: payments } =
    await getRazorpayInstance().orders.fetchPayments(razorpayOrderId);

  return {
    capturedPayment: payments.find(({ status }) => status === 'captured'),
    isAuthorized: payments.some(({ status }) => status === 'authorized'),
  };
};

const checkOrderIsUnpaid = async (order: Order) => {
  const { capturedPayment, isAuthorized } = await fetchOrderPayments(order);

  if (capturedPayment) {
    await recordCapturedPayment(order, capturedPayment);

    throw new AppError(
      'You have already paid for this order. Please check your orders',
      409,
    );
  }

  if (isAuthorized)
    throw new AppError(
      'Your earlier payment is still being processed. Please check your orders in a few minutes',
      409,
    );
};

const getCheckoutKey = (checkout: unknown) =>
  createHash('sha256').update(JSON.stringify(checkout)).digest('hex');

const getFulfilmentDetails = async (
  userId: string,
  input: CreateOrderInput,
  settings: StoreSettings,
  subtotal: Prisma.Decimal,
) => {
  if (input.fulfilmentType === FulfilmentType.PICKUP)
    return {
      contactName: input.contactName,
      contactPhone: input.contactPhone,
      deliveryCharge: new Prisma.Decimal(0),
    };

  const address = await prisma.address.findFirst({
    where: { id: input.addressId, userId },
  });

  if (!address) return null;

  return {
    contactName: address.fullName,
    contactPhone: address.phoneNumber,
    deliveryCharge: new Prisma.Decimal(
      getDeliveryCharge(
        settings,
        address.distanceFromStore.toNumber(),
        subtotal,
      ),
    ),
    deliveryAddress: {
      create: {
        flatNumber: address.flatNumber,
        buildingName: address.buildingName,
        roadName: address.roadName,
        area: address.area,
        postalCode: address.postalCode,
        latitude: address.latitude,
        longitude: address.longitude,
        distanceFromStore: address.distanceFromStore,
      },
    },
  };
};

const sendCreatedOrder = (order: Order, res: Response) => {
  res.status(200).json({
    status: 'success',
    data: {
      orderId: order.id,
      razorpayOrderId: order.razorpayOrderId,
      amount: order.totalAmount.mul(100).toNumber(),
      currency: 'INR',
      subtotal: order.subtotal,
      deliveryCharge: order.deliveryCharge,
      totalAmount: order.totalAmount,
      taxableValue: order.taxableValue,
      cgstAmount: order.cgstAmount,
      sgstAmount: order.sgstAmount,
    },
  });
};

export const createOrder = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    const input = req.body as CreateOrderInput;

    const requestedDate = new Date(input.requestedDate);
    const settings = await getStoreSettings();
    await checkStoreAcceptsOrder(settings, requestedDate);

    const fetchedCart = await prisma.cart.findUnique({
      where: {
        userId,
      },
      include: {
        items: {
          include: {
            productOption: { include: { product: true } },
          },
          orderBy: { productOptionId: 'asc' },
        },
      },
    });

    if (!fetchedCart || fetchedCart.items.length === 0)
      return next(new AppError('Add products to your cart first', 400));

    const minLeadDays = Math.max(
      settings.minLeadDays,
      ...fetchedCart.items.map(
        ({ productOption }) => productOption.product.minLeadDays,
      ),
    );
    const earliestDate = getEarliestOrderDate(minLeadDays, settings.closesAt);

    if (requestedDate < earliestDate)
      return next(
        new AppError(
          `Please choose ${formatDate(earliestDate)} or a later date`,
          400,
        ),
      );

    const subtotal = getSubtotal(fetchedCart.items);
    const fulfilmentDetails = await getFulfilmentDetails(
      userId,
      input,
      settings,
      subtotal,
    );

    if (!fulfilmentDetails)
      return next(new AppError('Invalid delivery address', 404));

    const inactiveItem = fetchedCart.items.find(
      ({ productOption }) =>
        !productOption.isActive || !productOption.product.isActive,
    );

    if (inactiveItem) {
      const { label, product } = inactiveItem.productOption;

      return next(
        new AppError(`${product.name} (${label}) is no longer available`, 400),
      );
    }

    const orderItems = fetchedCart.items.map(({ productOption, quantity }) => {
      const { product } = productOption;
      const totalPrice = productOption.price.mul(quantity);

      return {
        productOptionId: productOption.id,
        productName: product.name,
        optionLabel: productOption.label,
        quantity,
        unitPrice: productOption.price,
        totalPrice,
        hsnCode: product.hsnCode,
        gstRate: product.gstRate,
        ...calculateGst(totalPrice, product.gstRate),
      };
    });

    const totalAmount = subtotal.add(fulfilmentDetails.deliveryCharge);

    if (totalAmount.lte(0))
      return next(new AppError('Invalid order amount', 400));

    const deliveryGstRate = Prisma.Decimal.max(
      ...orderItems.map(({ gstRate }) => gstRate),
    );
    const deliveryGst = calculateGst(
      fulfilmentDetails.deliveryCharge,
      deliveryGstRate,
    );
    const gstBreakup = sumGst([...orderItems, deliveryGst]);

    const checkoutKey = getCheckoutKey({
      userId,
      requestedDate,
      fulfilmentType: input.fulfilmentType,
      fulfilmentDetails,
      orderItems,
    });

    const unpaidOrder = await prisma.order.findUnique({
      where: { checkoutKey },
    });

    if (unpaidOrder) {
      await checkOrderIsUnpaid(unpaidOrder);

      return sendCreatedOrder(unpaidOrder, res);
    }

    const razorpayOrder = await getRazorpayInstance().orders.create({
      amount: totalAmount.mul(100).toNumber(),
      currency: 'INR',
    });

    try {
      const newOrder = await prisma.order.create({
        data: {
          userId,
          razorpayOrderId: razorpayOrder.id,
          checkoutKey,
          fulfilmentType: input.fulfilmentType,
          requestedDate,
          status: OrderStatus.PENDING,
          paymentStatus: false,
          subtotal,
          totalAmount,
          deliveryGstRate,
          deliveryTaxableValue: deliveryGst.taxableValue,
          deliveryGstAmount: deliveryGst.gstAmount,
          ...gstBreakup,
          ...fulfilmentDetails,
          orderItems: { create: orderItems },
        },
      });

      sendCreatedOrder(newOrder, res);
    } catch (err) {
      if (!isUniqueConstraintError(err)) throw err;

      const sameOrder = await prisma.order.findUnique({
        where: { checkoutKey },
      });

      if (!sameOrder) throw err;

      sendCreatedOrder(sameOrder, res);
    }
  },
);

export const verifyPayment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      req.body as VerifyPaymentInput;

    const fetchedOrder = await prisma.order.findFirst({
      where: { razorpayOrderId, userId: req.user!.id },
    });

    if (!fetchedOrder) return next(new AppError('Order not found', 404));

    const isValid = isValidSignature(
      `${razorpayOrderId}|${razorpayPaymentId}`,
      razorpaySignature,
      process.env.RAZORPAY_SECRET_KEY,
    );

    if (!isValid) return next(new AppError('Invalid payment signature', 400));

    if (!fetchedOrder.paymentStatus) {
      const payment = await fetchRazorpayPayment(razorpayPaymentId);

      if (payment.order_id !== razorpayOrderId)
        return next(new AppError('Payment does not match this order', 400));

      if (payment.status === 'captured') {
        const isExpectedAmount = await recordCapturedPayment(
          fetchedOrder,
          payment,
        );

        if (!isExpectedAmount)
          return next(
            new AppError(
              'The amount paid does not match the order total. Please contact the shop',
              409,
            ),
          );
      }
    }

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: fetchedOrder.id },
      select: { id: true, status: true, paymentStatus: true },
    });

    res.status(200).json({
      status: 'success',
      data: order,
    });
  },
);

export const capturedPayment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!isValidRazorpaySignature(req))
      return next(
        new AppError('You are unauthorized to perform this action', 401),
      );

    if (req.body.event !== 'payment.captured') {
      console.warn(`Ignored Razorpay event ${req.body.event} on /captured`);
      return res.status(200).json({ status: 'success' });
    }

    const payment = req.body.payload.payment.entity as RazorpayPayment;

    const fetchedOrder = await prisma.order.findUnique({
      where: { razorpayOrderId: payment.order_id },
    });

    if (!fetchedOrder) return next(new AppError('Order not found', 404));

    await recordCapturedPayment(fetchedOrder, payment);

    res.status(200).json({
      status: 'success',
    });
  },
);

export const failedPayment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!isValidRazorpaySignature(req)) {
      return next(
        new AppError('You are unauthorized to perform this action', 401),
      );
    }

    if (req.body.event !== 'payment.failed') {
      console.warn(`Ignored Razorpay event ${req.body.event} on /failed`);
      return res.status(200).json({ status: 'success' });
    }

    const payment = req.body.payload.payment.entity as RazorpayPayment;

    const fetchedOrder = await prisma.order.findUnique({
      where: { razorpayOrderId: payment.order_id },
    });

    if (!fetchedOrder) return next(new AppError('Order not found', 404));

    await prisma.payment.createMany({
      data: {
        userId: fetchedOrder.userId,
        orderId: fetchedOrder.id,
        razorpayPaymentId: payment.id,
        amount: new Prisma.Decimal(payment.amount).div(100),
        paymentTime: new Date(payment.created_at * 1000),
        status: PaymentStatus.FAILED,
      },
      skipDuplicates: true,
    });

    res.status(200).json({
      status: 'success',
    });
  },
);

const isValidCronRequest = (req: Request): boolean => {
  const secret = process.env.CRON_SECRET;

  if (!secret) return false;

  const hash = (value: string) => createHash('sha256').update(value).digest();

  return timingSafeEqual(
    hash(req.headers.authorization ?? ''),
    hash(`Bearer ${secret}`),
  );
};

const settlePendingOrder = async (
  order: Order,
): Promise<'expired' | 'confirmed' | 'skipped'> => {
  const { capturedPayment, isAuthorized } = await fetchOrderPayments(order);

  if (capturedPayment) {
    const isExpectedAmount = await recordCapturedPayment(
      order,
      capturedPayment,
    );

    return isExpectedAmount ? 'confirmed' : 'skipped';
  }

  if (isAuthorized) return 'skipped';

  const expiredOrder = await prisma.order.updateMany({
    where: { id: order.id, status: OrderStatus.PENDING, paymentStatus: false },
    data: { status: OrderStatus.CANCELLED, checkoutKey: null },
  });

  return expiredOrder.count === 1 ? 'expired' : 'skipped';
};

export const expirePendingOrders = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!isValidCronRequest(req))
      return next(
        new AppError('You are unauthorized to perform this action', 401),
      );

    const pendingOrders = await prisma.order.findMany({
      where: {
        status: OrderStatus.PENDING,
        paymentStatus: false,
        createdAt: {
          lt: new Date(Date.now() - PENDING_ORDER_EXPIRY_MINUTES * 60 * 1000),
        },
        payments: { none: { status: PaymentStatus.SUCCESS } },
      },
      orderBy: { createdAt: 'asc' },
      take: PENDING_ORDER_BATCH_SIZE,
    });

    await prisma.rateLimit.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });

    const counts = { expired: 0, confirmed: 0, skipped: 0 };

    for (const order of pendingOrders) {
      try {
        counts[await settlePendingOrder(order)] += 1;
      } catch (err) {
        console.error(`Could not settle pending order ${order.id}`, err);
        counts.skipped += 1;
      }
    }

    res.status(200).json({
      status: 'success',
      data: counts,
    });
  },
);
