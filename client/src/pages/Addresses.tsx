import AddressCard from '../features/addresses/AddressCard';
import AddressListSkeleton from '../features/addresses/AddressListSkeleton';
import CreateAddress from '../features/addresses/CreateAddress';
import { useAddresses } from '../features/addresses/useAddresses';
import PageLayout from '../styles/PageLayout';
import { pageTitleClass } from '../styles/classes';
import EmptyState from '../ui/EmptyState';
import ErrorMessage from '../ui/ErrorMessage';
import { MAX_DELIVERY_DISTANCE_KM } from '../utils/store';

export default function Addresses() {
  const { addresses, isPending, error, refetch } = useAddresses();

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
          message={`Save one to order for delivery. We deliver up to ${MAX_DELIVERY_DISTANCE_KM} km from our outlet.`}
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
