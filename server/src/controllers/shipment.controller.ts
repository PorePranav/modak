import { Request, Response, NextFunction } from 'express';

import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import {
  ACTIVE_RIDER_MESSAGE,
  addOrderEvent,
  adminOrderDetailsInclude,
  canEditShipment,
  formatAdminOrder,
  hasActiveRider,
  lockOrder,
} from '../utils/orderUtils';
import { describeShipmentChanges } from '../utils/shipmentUtils';
import { OrderEventType } from '../generated/prisma/enums';
import type { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type { SaveShipmentInput } from '../validators/shipment.validations';

type OrderRequest = Request<{ orderId: string }>;

const lockShipmentOrder = async (
  tx: Prisma.TransactionClient,
  orderId: string,
) => {
  const order = await lockOrder(tx, orderId);

  if (!order) throw new AppError(`Order with id ${orderId} not found`, 404);

  if (hasActiveRider(order)) throw new AppError(ACTIVE_RIDER_MESSAGE, 400);

  if (!canEditShipment(order))
    throw new AppError(
      'Shipment details can be changed only on a delivery order that is not completed or cancelled',
      400,
    );

  return order;
};

const sendOrder = async (req: OrderRequest, res: Response) => {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: req.params.orderId },
    include: adminOrderDetailsInclude,
  });

  res.status(200).json({
    status: 'success',
    data: formatAdminOrder(order, req.user!.role),
  });
};

export const saveShipment = catchAsync(
  async (req: OrderRequest, res: Response, next: NextFunction) => {
    const { orderId } = req.params;
    const input = req.body as SaveShipmentInput;

    await prisma.$transaction(async (tx) => {
      const { manualShipment } = await lockShipmentOrder(tx, orderId);
      const changes = describeShipmentChanges(manualShipment, input);

      if (changes.length === 0) return;

      await tx.manualShipment.upsert({
        where: { orderId },
        create: { orderId, ...input },
        update: input,
      });
      await addOrderEvent(tx, {
        orderId,
        userId: req.user!.id,
        type: manualShipment
          ? OrderEventType.SHIPMENT_EDITED
          : OrderEventType.SHIPMENT_ADDED,
        changes,
      });
    });

    await sendOrder(req, res);
  },
);

export const removeShipment = catchAsync(
  async (req: OrderRequest, res: Response, next: NextFunction) => {
    const { orderId } = req.params;

    await prisma.$transaction(async (tx) => {
      const { manualShipment } = await lockShipmentOrder(tx, orderId);

      if (!manualShipment) return;

      await tx.manualShipment.delete({ where: { orderId } });
      await addOrderEvent(tx, {
        orderId,
        userId: req.user!.id,
        type: OrderEventType.SHIPMENT_REMOVED,
        changes: describeShipmentChanges(null, manualShipment),
      });
    });

    await sendOrder(req, res);
  },
);
