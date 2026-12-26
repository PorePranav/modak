import { cardClass, secondaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import Modal from '../../../ui/Modal';
import { formatAmount } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/dates';
import BookRider from './BookRider';
import CancelRider from './CancelRider';
import { isRiderActive, riderStatusLabels } from './riderUi';
import ShipmentActions from './ShipmentActions';
import ShipmentDetails from './ShipmentDetails';

type RiderCardProps = {
  order: AdminOrder;
};

const linkClass = 'font-bold text-primary underline-offset-4 hover:underline';

export default function RiderCard({ order }: RiderCardProps) {
  const { manualShipment, canBookRider, canEditShipment } = order;
  const [booking] = order.riderBookings;
  const isActive = Boolean(booking && isRiderActive(booking));

  if (!booking && !manualShipment && !canBookRider && !canEditShipment)
    return null;

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Shipment</h2>
      {manualShipment ? (
        <ShipmentDetails shipment={manualShipment} />
      ) : booking ? (
        <div className="mt-3 space-y-1">
          <p className="font-bold">{riderStatusLabels[booking.status]}</p>
          {booking.status === 'UNCONFIRMED' && (
            <p className="text-danger">
              Borzo did not answer, so a rider may or may not be coming. Check
              the Borzo account, then cancel this booking here to try again.
            </p>
          )}
          {booking.riderName && <p>{booking.riderName}</p>}
          {booking.riderPhone && (
            <p>
              <a href={`tel:+${booking.riderPhone}`} className={linkClass}>
                +{booking.riderPhone}
              </a>
            </p>
          )}
          {isActive && booking.trackingUrl && (
            <p>
              <a
                href={booking.trackingUrl}
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Track the rider
              </a>
            </p>
          )}
          <p className="text-sm text-muted">
            {booking.partnerOrderId &&
              `Borzo booking ${booking.partnerOrderId}, `}
            {formatAmount(booking.price)}, {formatDateTime(booking.createdAt)}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-muted">No rider or shipment details yet.</p>
      )}
      <div className="mt-4 flex flex-wrap gap-3 empty:hidden">
        <BookRider order={order} />
        <ShipmentActions order={order} />
        {isActive && (
          <Modal>
            <Modal.Open opens="cancelRider">
              <button type="button" className={secondaryButton}>
                Cancel rider
              </button>
            </Modal.Open>
            <Modal.Window name="cancelRider" label="Cancel rider">
              <CancelRider orderId={order.id} booking={booking} />
            </Modal.Window>
          </Modal>
        )}
      </div>
    </section>
  );
}
