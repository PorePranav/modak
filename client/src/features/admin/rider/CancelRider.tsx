import { primaryButton, secondaryButton } from '../../../styles/classes';
import type { RiderBooking } from '../../../types/adminTypes';
import { useCancelRider } from './useCancelRider';

type CancelRiderProps = {
  orderId: string;
  booking: RiderBooking;
  onCloseModal?: () => void;
};

export default function CancelRider({
  orderId,
  booking,
  onCloseModal,
}: CancelRiderProps) {
  const { cancelRider, isCancelling } = useCancelRider();

  return (
    <div className="space-y-6">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Cancel the rider?
        </h2>
        <p>
          {booking.partnerOrderId
            ? 'Borzo may charge a fee if the rider has already reached the shop.'
            : 'First check in the Borzo account that this booking is not there. If it is, cancel it there too.'}
        </p>
        <p className="text-muted">The order itself is not cancelled.</p>
      </div>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={isCancelling}
          onClick={onCloseModal}
          className={secondaryButton}
        >
          Keep rider
        </button>
        <button
          type="button"
          disabled={isCancelling}
          onClick={() => cancelRider(orderId, { onSettled: onCloseModal })}
          className={primaryButton}
        >
          {isCancelling ? 'Cancelling...' : 'Yes, cancel rider'}
        </button>
      </div>
    </div>
  );
}
