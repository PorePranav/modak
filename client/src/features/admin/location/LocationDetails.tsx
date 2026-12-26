import type { AdminOrder } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/dates';
import { useStore } from '../../store/useStore';
import LocationActions from './LocationActions';
import { getUsualFeeText, hasPin } from './locationUi';

type LocationDetailsProps = {
  order: AdminOrder;
};

export default function LocationDetails({ order }: LocationDetailsProps) {
  const { store } = useStore();
  const { deliveryAddress, locationRequest, canSetLocation } = order;

  if (!deliveryAddress || order.source === 'WEBSITE') return null;

  const { locationConfirmedAt, distanceFromStore } = deliveryAddress;
  const isPinned = hasPin(order);

  if (!isPinned && !canSetLocation) return null;

  return (
    <div className="mt-4 space-y-1 border-t border-border pt-4">
      <p className="font-bold">
        {locationConfirmedAt
          ? 'Location confirmed'
          : isPinned
            ? 'Location from the saved address'
            : 'No pin location yet'}
      </p>
      {locationConfirmedAt && (
        <p className="text-sm text-muted">
          On {formatDateTime(locationConfirmedAt)}
        </p>
      )}
      {!isPinned && locationRequest && (
        <p className="text-sm text-muted">
          {new Date(locationRequest.expiresAt) > new Date()
            ? `Link made on ${formatDateTime(locationRequest.updatedAt)}. Waiting for the customer.`
            : 'The link has expired. Ask again to get a new one.'}
        </p>
      )}
      {!order.isReadOnly && isPinned && distanceFromStore && store && (
        <p className="text-sm text-muted">
          {getUsualFeeText(store, Number(distanceFromStore))}. This order has{' '}
          {formatAmount(order.deliveryCharge)}.
        </p>
      )}
      {canSetLocation && <LocationActions order={order} />}
    </div>
  );
}
