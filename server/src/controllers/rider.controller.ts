import { Request, Response, NextFunction } from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';

import AppError from '../utils/AppError';
import {
  BorzoNoAnswerError,
  cancelBorzoOrder,
  createBorzoOrder,
  getBorzoQuote,
  isBorzoTest,
} from '../utils/borzoUtils';
import catchAsync from '../utils/catchAsync';
import {
  ACTIVE_RIDER_STATUSES,
  addOrderEvent,
  adminOrderDetailsInclude,
  canBookRider,
  formatAdminOrder,
  lockOrder,
} from '../utils/orderUtils';
import { formatMoney } from '../utils/pdfUtils';
import { saveBorzoOrder, syncRiderBooking } from '../utils/riderUtils';
import { parseQuery } from '../utils/utilFunctions';
import {
  OrderEventType,
  RiderBookingStatus,
  type UserRole,
} from '../generated/prisma/enums';
import { prisma } from '../lib/prisma';
import {
  borzoCallbackSchema,
  riderQuoteQuerySchema,
} from '../validators/rider.validations';
import type {
  BookRiderInput,
  BorzoOrder,
} from '../validators/rider.validations';

type OrderRequest = Request<{ orderId: string }>;

const checkCanBook = (order: Parameters<typeof canBookRider>[0]) => {
  if (!canBookRider(order))
    throw new AppError(
      'A rider can be booked only for a packed delivery order that has no rider or shipment details yet',
      400,
    );
};

const findOrder = async (orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      deliveryAddress: true,
      riderBookings: true,
      manualShipment: true,
    },
  });

  if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

  return order;
};

const findLatestBooking = async (orderId: string) => {
  const booking = await prisma.riderBooking.findFirst({
    where: { orderId },
    orderBy: { createdAt: 'desc' },
  });

  if (!booking) throw new AppError('No rider was booked for this order', 404);

  return booking;
};

const sendOrder = async (
  res: Response,
  orderId: string,
  role: UserRole,
  statusCode = 200,
) => {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: adminOrderDetailsInclude,
  });

  res.status(statusCode).json({
    status: 'success',
    data: formatAdminOrder(order, role),
  });
};

export const getRiderQuote = catchAsync(
  async (req: OrderRequest, res: Response, next: NextFunction) => {
    const options = parseQuery(riderQuoteQuerySchema, req.query);
    const order = await findOrder(req.params.orderId);

    checkCanBook(order);

    res.status(200).json({
      status: 'success',
      data: { ...(await getBorzoQuote(order, options)), isTest: isBorzoTest() },
    });
  },
);

export const bookRider = catchAsync(
  async (req: OrderRequest, res: Response, next: NextFunction) => {
    const { orderId } = req.params;
    const { price: seenPrice, ...options } = req.body as BookRiderInput;
    const { id: userId, role } = req.user!;

    const quotedOrder = await findOrder(orderId);

    checkCanBook(quotedOrder);

    const { price } = await getBorzoQuote(quotedOrder, options);

    if (price.gt(seenPrice))
      return next(
        new AppError(
          `The price is now ₹${formatMoney(price)}. Please check it and book again`,
          409,
        ),
      );

    const { order, booking } = await prisma.$transaction(async (tx) => {
      const lockedOrder = await lockOrder(tx, orderId);

      if (!lockedOrder)
        throw new AppError(`Order with id ${orderId} not found`, 404);

      checkCanBook(lockedOrder);

      if (lockedOrder.updatedAt.getTime() !== quotedOrder.updatedAt.getTime())
        throw new AppError(
          'Someone else changed this order meanwhile. Please open it again',
          409,
        );

      return {
        order: lockedOrder,
        booking: await tx.riderBooking.create({
          data: { orderId, bookedById: userId, price },
        }),
      };
    });

    let borzoOrder: BorzoOrder | null = null;

    try {
      borzoOrder = await createBorzoOrder(order, options);
    } catch (err) {
      if (!(err instanceof BorzoNoAnswerError)) {
        await prisma.riderBooking.delete({ where: { id: booking.id } });

        throw err;
      }
    }

    if (borzoOrder) {
      await prisma.riderBooking.update({
        where: { id: booking.id },
        data: { partnerOrderId: String(borzoOrder.order_id) },
      });
      await addOrderEvent(prisma, {
        orderId,
        userId,
        type: OrderEventType.RIDER_BOOKED,
        changes: [
          `Borzo booking ${borzoOrder.order_id}, ₹${formatMoney(price)}`,
        ],
      });
      await saveBorzoOrder(booking, borzoOrder);
    }

    await sendOrder(res, orderId, role, 201);
  },
);

export const cancelRider = catchAsync(
  async (req: OrderRequest, res: Response, next: NextFunction) => {
    const { orderId } = req.params;
    const { id: userId, role } = req.user!;
    const booking = await findLatestBooking(orderId);
    const { id, partnerOrderId } = booking;

    if (!ACTIVE_RIDER_STATUSES.includes(booking.status))
      return next(new AppError('This rider booking is already closed', 400));

    if (partnerOrderId) await cancelBorzoOrder(partnerOrderId);

    await prisma.$transaction(async (tx) => {
      const { count } = await tx.riderBooking.updateMany({
        where: { id, status: { in: ACTIVE_RIDER_STATUSES } },
        data: { status: RiderBookingStatus.CANCELLED },
      });

      if (count === 0) return;

      await addOrderEvent(tx, {
        orderId,
        userId,
        type: OrderEventType.RIDER_CANCELLED,
        changes: [
          partnerOrderId
            ? `Borzo booking ${partnerOrderId}`
            : 'Borzo never confirmed this booking',
        ],
      });
    });

    await sendOrder(res, orderId, role);
  },
);

const isValidBorzoSignature = (req: Request): boolean => {
  const signature = req.headers['x-dv-signature'];
  const secret = process.env.BORZO_CALLBACK_TOKEN;

  if (!secret || !req.rawBody || typeof signature !== 'string') return false;

  const expected = createHmac('sha256', secret).update(req.rawBody).digest();
  const received = Buffer.from(signature, 'hex');

  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
};

export const borzoCallback = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!isValidBorzoSignature(req))
      return next(
        new AppError('You are unauthorized to perform this action', 401),
      );

    const { data } = borzoCallbackSchema.safeParse(req.body);
    const partnerOrderId = data?.order?.order_id ?? data?.delivery?.order_id;
    const booking = partnerOrderId
      ? await prisma.riderBooking.findUnique({
          where: { partnerOrderId: String(partnerOrderId) },
        })
      : null;

    if (booking) await syncRiderBooking(booking);

    res.status(200).json({ status: 'success' });
  },
);
