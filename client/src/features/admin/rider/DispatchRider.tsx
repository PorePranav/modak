import type { AdminOrder } from '../../../types/adminTypes';
import BookRider from './BookRider';
import { riderStatusLabels } from './riderUi';

type DispatchRiderProps = {
  order: AdminOrder;
};

export default function DispatchRider({ order }: DispatchRiderProps) {
  const [booking] = order.riderBookings;

  return (
    <>
      {order.manualShipment ? (
        <p className="text-sm text-muted">
          Shipment: {order.manualShipment.partnerName}
        </p>
      ) : (
        booking && (
          <p className="text-sm text-muted">
            Rider: {riderStatusLabels[booking.status]}
          </p>
        )
      )}
      <BookRider order={order} />
    </>
  );
}
