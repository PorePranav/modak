import { formatAmount } from '../../utils/currency';
import ErrorMessage from '../../ui/ErrorMessage';
import Skeleton from '../../ui/Skeleton';
import { useStore } from '../store/useStore';
import { getDeliveryFeeRows } from './deliveryFeeRows';

export default function DeliveryFees() {
  const { store, error, refetch } = useStore();

  if (error && !store)
    return <ErrorMessage message={error.message} onRetry={refetch} />;

  if (!store) return <Skeleton className="h-72" />;

  return (
    <>
      <p>
        We deliver to addresses up to {store.maxDeliveryDistanceKm} km by road
        from our outlet. The fee depends on that distance and includes GST.
      </p>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-sm text-muted">
            <th scope="col" className="py-2 pr-4 font-semibold">
              Distance from the outlet
            </th>
            <th scope="col" className="py-2 font-semibold">
              Delivery fee
            </th>
          </tr>
        </thead>
        <tbody>
          {getDeliveryFeeRows(store).map(({ distance, fee }) => (
            <tr key={distance} className="border-b border-border">
              <td className="py-2 pr-4">{distance}</td>
              <td className="py-2 font-semibold">{fee}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {store.freeDeliveryAbove !== null && (
        <p>
          Delivery is free when the items in your order come to more than{' '}
          {formatAmount(store.freeDeliveryAbove)}.
        </p>
      )}
      <p>Checkout shows the exact fee for your address before you pay.</p>
    </>
  );
}
