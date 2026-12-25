import { useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import { useCustomer } from '../../features/admin/customers/useCustomer';
import NewOrderForm from '../../features/admin/orders/NewOrderForm';
import ErrorMessage from '../../ui/ErrorMessage';

export default function NewOrder() {
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get('customer') ?? '';
  const { customer, isPending, error, refetch } = useCustomer(customerId);

  return (
    <AdminPage title="Add order">
      {!customerId || customer ? (
        <NewOrderForm key={customerId} customer={customer} />
      ) : isPending ? (
        <AdminSkeleton rows={3} />
      ) : (
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      )}
    </AdminPage>
  );
}
