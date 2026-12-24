import AddressCard from '../features/addresses/AddressCard';
import AddressListSkeleton from '../features/addresses/AddressListSkeleton';
import CreateAddress from '../features/addresses/CreateAddress';
import { useAddresses } from '../features/addresses/useAddresses';
import { useStore } from '../features/store/useStore';
import PageLayout from '../styles/PageLayout';
import { pageTitleClass } from '../styles/classes';
import EmptyState from '../ui/EmptyState';
import ErrorMessage from '../ui/ErrorMessage';

export default function Addresses() {
  const { addresses, isPending, error, refetch } = useAddresses();
  const { store } = useStore();

  return (
    <PageLayout title="Addresses">
      <div className="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className={pageTitleClass}>Addresses</h1>
        <CreateAddress />
      </div>

      {isPending ? (
        <AddressListSkeleton />
      ) : error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : addresses.length === 0 ? (
        <EmptyState
          title="No addresses yet"
          message={`Save one to order for delivery.${store ? ` We deliver up to ${store.maxDeliveryDistanceKm} km from our outlet.` : ''}`}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <AddressCard key={address.id} address={address} />
          ))}
        </ul>
      )}
    </PageLayout>
  );
}
