import { issueInvoice } from './invoiceUtils';
import {
  addOrderEvent,
  isLeavingShop,
  isStaffOrder,
  statusLabels,
  type lockOrder,
} from './orderUtils';
import { OrderEventType, OrderStatus } from '../generated/prisma/enums';
import type { Prisma } from '../generated/prisma/client';

type LockedOrder = NonNullable<Awaited<ReturnType<typeof lockOrder>>>;

export const changeOrderStatus = async (
  tx: Prisma.TransactionClient,
  order: LockedOrder,
  newStatus: OrderStatus,
  userId: string,
  note?: string,
) => {
  const { id: orderId, status } = order;
  const now = new Date();
  const isLeaving = isLeavingShop(newStatus);

  await tx.order.update({
    where: { id: orderId },
    data: {
      status: newStatus,
      packedAt: order.packedAt ?? now,
      ...(isLeaving && { leftShopAt: now }),
    },
  });

  if (isLeaving && isStaffOrder(order) && !order.invoice)
    await issueInvoice(tx, order, now);

  await addOrderEvent(tx, {
    orderId,
    userId,
    type: OrderEventType.STATUS_CHANGED,
    changes: [
      `${statusLabels[status]} to ${statusLabels[newStatus]}`,
      ...(note ? [note] : []),
    ],
  });
};
