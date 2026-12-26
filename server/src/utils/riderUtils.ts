import { fetchBorzoOrder, getBookingDetails } from './borzoUtils';
import { changeOrderStatus } from './orderStatusUtils';
import { ACTIVE_RIDER_STATUSES, addOrderEvent, lockOrder } from './orderUtils';
import {
  OrderEventType,
  OrderStatus,
  RiderBookingStatus,
} from '../generated/prisma/enums';
import type { RiderBooking } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import type { BorzoOrder } from '../validators/rider.validations';

const deliverySteps: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PACKED,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
];

const orderStatusFor: Partial<Record<RiderBookingStatus, OrderStatus>> = {
  [RiderBookingStatus.PICKED_UP]: OrderStatus.OUT_FOR_DELIVERY,
  [RiderBookingStatus.DELIVERED]: OrderStatus.DELIVERED,
};

export const saveBorzoOrder = (
  { id, orderId, bookedById }: RiderBooking,
  borzoOrder: BorzoOrder,
) =>
  prisma.$transaction(async (tx) => {
    const order = await lockOrder(tx, orderId);
    const booking = order?.riderBookings.find(
      (riderBooking) => riderBooking.id === id,
    );

    if (!order || !booking || !ACTIVE_RIDER_STATUSES.includes(booking.status))
      return;

    const details = getBookingDetails(borzoOrder);

    await tx.riderBooking.update({
      where: { id },
      data: {
        ...details,
        ...(borzoOrder.order_id && {
          partnerOrderId: String(borzoOrder.order_id),
        }),
      },
    });

    if (details.status === RiderBookingStatus.CANCELLED)
      await addOrderEvent(tx, {
        orderId,
        userId: bookedById,
        type: OrderEventType.RIDER_CANCELLED,
        changes: ['Cancelled at Borzo'],
      });

    const newStatus = orderStatusFor[details.status];
    const currentStep = deliverySteps.indexOf(order.status);

    if (!newStatus || currentStep === -1) return;

    let currentOrder = order;

    for (const step of [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED]) {
      const stepIndex = deliverySteps.indexOf(step);

      if (
        stepIndex <= currentStep ||
        stepIndex > deliverySteps.indexOf(newStatus)
      )
        continue;

      await changeOrderStatus(
        tx,
        currentOrder,
        step,
        bookedById,
        'Reported by Borzo',
      );
      currentOrder = (await lockOrder(tx, orderId))!;
    }
  });

export const syncRiderBooking = async (booking: RiderBooking) => {
  if (
    !booking.partnerOrderId ||
    !ACTIVE_RIDER_STATUSES.includes(booking.status)
  )
    return;

  await saveBorzoOrder(booking, await fetchBorzoOrder(booking.partnerOrderId));
};
