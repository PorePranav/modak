import { useParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import EditOrderForm from '../../features/admin/orders/EditOrderForm';
import { useAdminOrder } from '../../features/admin/orders/useAdminOrder';
import { orderNumber } from '../../features/orders/orderUi';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';

export default function EditOrder() {
  const { orderId = '' } = useParams();
  const { order, isPending, error, refetch } = useAdminOrder(orderId);

  return (
    <AdminPage title={order ? `Edit ${orderNumber(order.id)}` : 'Edit order'}>
      {isPending ? (
        <AdminSkeleton rows={3} />
      ) : error || !order ? (
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      ) : order.canEdit ? (
        <EditOrderForm key={order.id} order={order} />
      ) : (
        <EmptyState
          title="This order cannot be edited"
          message="Only orders added by staff can be edited. Operators can edit them until they leave the shop, admins until they are delivered."
          linkTo={`/admin/orders/${order.id}`}
          linkLabel="Back to the order"
        />
      )}
    </AdminPage>
  );
}
