import type { ManualShipment } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/dates';

type ShipmentDetailsProps = {
  shipment: ManualShipment;
};

const linkClass = 'font-bold text-primary underline-offset-4 hover:underline';

export default function ShipmentDetails({ shipment }: ShipmentDetailsProps) {
  const { partnerName, reference, trackingUrl, cost, createdAt } = shipment;

  return (
    <div className="mt-3 space-y-1 wrap-break-word">
      <p className="font-bold">{partnerName}</p>
      {reference && <p>Booking or tracking number: {reference}</p>}
      {trackingUrl && (
        <p>
          <a
            href={trackingUrl}
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            Track the shipment
          </a>
        </p>
      )}
      {cost !== null && <p>Cost to the shop: {formatAmount(cost)}</p>}
      <p className="text-sm text-muted">
        Added by hand, {formatDateTime(createdAt)}
      </p>
    </div>
  );
}
