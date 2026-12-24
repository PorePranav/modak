import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import BlockedDatesCard from '../../features/admin/store/BlockedDatesCard';
import DeliveryFeesCard from '../../features/admin/store/DeliveryFeesCard';
import InvoiceDetailsCard from '../../features/admin/store/InvoiceDetailsCard';
import OrderTimesCard from '../../features/admin/store/OrderTimesCard';
import PauseCard from '../../features/admin/store/PauseCard';
import { useAdminStore } from '../../features/admin/store/useAdminStore';
import ErrorMessage from '../../ui/ErrorMessage';

export default function StoreControls() {
  const { store, isPending, error, refetch } = useAdminStore();

  return (
    <AdminPage title="Store">
      {isPending ? (
        <AdminSkeleton rows={2} />
      ) : error || !store ? (
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      ) : (
        <div className="max-w-3xl space-y-4">
          <PauseCard store={store} />
          <BlockedDatesCard
            blockedDates={store.blockedDates}
            minLeadDays={store.minLeadDays}
          />
          <OrderTimesCard store={store} />
          <DeliveryFeesCard store={store} />
          <InvoiceDetailsCard store={store} />
        </div>
      )}
    </AdminPage>
  );
}
