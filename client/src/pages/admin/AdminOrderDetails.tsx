import { useParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import CustomerCard from '../../features/admin/orders/CustomerCard';
import InvoiceCard from '../../features/admin/orders/InvoiceCard';
import PaymentsCard from '../../features/admin/orders/PaymentsCard';
import StatusActions from '../../features/admin/orders/StatusActions';
import { useAdminOrder } from '../../features/admin/orders/useAdminOrder';
import OrderItemsCard from '../../features/orders/OrderItemsCard';
import { orderNumber } from '../../features/orders/orderUi';
import StatusBadge from '../../features/orders/StatusBadge';
import StatusTracker from '../../features/orders/StatusTracker';
import ErrorMessage from '../../ui/ErrorMessage';
import { formatDateTime } from '../../utils/dates';

export default function AdminOrderDetails() {
  const { orderId = '' } = useParams();
  const { order, isPending, error, refetch } = useAdminOrder(orderId);

  if (isPending)
    return (
      <AdminPage title="Order">
        <AdminSkeleton rows={3} />
      </AdminPage>
    );

  if (error || !order)
    return (
      <AdminPage title="Order">
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      </AdminPage>
    );

  const hsnCodes = [
    ...new Set(order.orderItems.flatMap(({ hsnCode }) => hsnCode ?? [])),
  ];

  return (
    <AdminPage
      title={`Order ${orderNumber(order.id)}`}
      actions={<StatusBadge status={order.status} />}
    >
      <p className="-mt-4 mb-6 text-muted">
        Placed on {formatDateTime(order.createdAt)}
      </p>
      <StatusActions order={order} />
      <StatusTracker order={order} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <div className="space-y-4">
          <CustomerCard order={order} />
          <PaymentsCard payments={order.payments} />
        </div>
        <div className="space-y-4">
          <OrderItemsCard order={order} />
          <InvoiceCard order={order} />
          {hsnCodes.length > 0 && (
            <p className="px-2 text-sm text-muted">
              HSN code: {hsnCodes.join(', ')}
            </p>
          )}
        </div>
      </div>
    </AdminPage>
  );
}
