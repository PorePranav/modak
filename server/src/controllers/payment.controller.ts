import { Request, Response, NextFunction } from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import {
  calculateDeliveryRate,
  getRazorpayInstance,
} from '../utils/utilFunctions';
import { OrderStatus, PaymentStatus } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

const isValidRazorpaySignature = (req: Request): boolean => {
  const signature = req.headers['x-razorpay-signature'];
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!req.rawBody || typeof signature !== 'string' || !secret) return false;

  const expected = createHmac('sha256', secret).update(req.rawBody).digest();
  const received = Buffer.from(signature, 'hex');

  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
};

export const createOrder = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    const { addressId } = req.body;

    const fetchedCart = await prisma.cart.findUnique({
      where: {
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!fetchedCart || fetchedCart.items.length === 0)
      return next(new AppError('Add products to your cart first', 400));

    const fetchedAddress = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!fetchedAddress)
      return next(new AppError('Invalid delivery address', 404));

    const inactiveProduct = fetchedCart.items.find(
      (item) => !item.product.isActive,
    );

    if (inactiveProduct)
      return next(
        new AppError(
          `${inactiveProduct.product.name} is no longer available`,
          400,
        ),
      );

    const subtotal = fetchedCart.items.reduce((total, item) => {
      return total + Number(item.product.price) * item.quantity;
    }, 0);

    const deliveryCharge = calculateDeliveryRate(
      Number(fetchedAddress.distanceFromStore),
    );

    const totalAmount = subtotal + deliveryCharge;

    if (totalAmount <= 0)
      return next(new AppError('Invalid order amount', 400));

    const razorpayOrder = await getRazorpayInstance().orders.create({
      amount: Math.round(totalAmount * 100),
      currency: 'INR',
    });

    const dbOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId,
          addressId,
          razorpayOrderId: razorpayOrder.id,
          status: OrderStatus.PENDING,
          paymentStatus: false,
          subtotal: new Prisma.Decimal(subtotal),
          deliveryCharge: new Prisma.Decimal(deliveryCharge),
          totalAmount: new Prisma.Decimal(totalAmount),
          orderItems: {
            create: fetchedCart.items.map((item) => {
              const unitPrice = Number(item.product.price);
              const totalPrice = unitPrice * item.quantity;

              return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: new Prisma.Decimal(unitPrice),
                totalPrice: new Prisma.Decimal(totalPrice),
              };
            }),
          },
        },
        include: { orderItems: true },
      });

      return order;
    });

    res.status(200).json({
      status: 'success',
      data: {
        orderId: dbOrder.id,
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
    });
  },
);

export const capturedPayment = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!isValidRazorpaySignature(req))
      return next(
        new AppError('You are unauthorized to perform this action', 401),
      );

    const {
      order_id: razorpayOrderId,
      id: razorpayPaymentId,
      amount,
      created_at,
    } = req.body.payload.payment.entity;

    const fetchedOrder = await prisma.order.findUnique({
      where: {
        razorpayOrderId,
      },
    });

    if (!fetchedOrder) {
      return next(new AppError('Order not found', 404));
    }

    const existingPayment = await prisma.payment.findUnique({
      where: {
        razorpayPaymentId,
      },
    });

    if (existingPayment) {
      return res.status(200).json({
        status: 'success',
      });
    }

    const orderedProductIds = (
      await prisma.orderItem.findMany({
        where: { orderId: fetchedOrder.id },
        select: { productId: true },
      })
    ).map((item) => item.productId);

    await prisma.$transaction([
      prisma.order.update({
        where: { id: fetchedOrder.id },
        data: {
          status: OrderStatus.CONFIRMED,
          paymentStatus: true,
        },
      }),
      prisma.cartItem.deleteMany({
        where: {
          cart: { userId: fetchedOrder.userId },
          productId: { in: orderedProductIds },
        },
      }),
      prisma.payment.create({
        data: {
          userId: fetchedOrder.userId,
          orderId: fetchedOrder.id,
          razorpayPaymentId,
          amount: amount / 100,
          paymentTime: new Date(created_at * 1000),
          status: PaymentStatus.SUCCESS,
        },
      }),
    ]);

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

    const {
      order_id: razorpayOrderId,
      id: razorpayPaymentId,
      amount,
      created_at,
    } = req.body.payload.payment.entity;

    const fetchedOrder = await prisma.order.findUnique({
      where: { razorpayOrderId },
    });

    if (!fetchedOrder) return next(new AppError('Order not found', 404));

    const existingPayment = await prisma.payment.findUnique({
      where: { razorpayPaymentId },
    });

    if (existingPayment) {
      return res.status(200).json({
        status: 'success',
      });
    }

    await prisma.$transaction([
      prisma.order.updateMany({
        where: {
          id: fetchedOrder.id,
          paymentStatus: false,
        },
        data: {
          status: OrderStatus.PENDING,
          paymentStatus: false,
        },
      }),
      prisma.payment.create({
        data: {
          userId: fetchedOrder.userId,
          orderId: fetchedOrder.id,
          razorpayPaymentId,
          amount: amount / 100,
          paymentTime: new Date(created_at * 1000),
          status: PaymentStatus.FAILED,
        },
      }),
    ]);

    res.status(200).json({
      status: 'success',
    });
  },
);
