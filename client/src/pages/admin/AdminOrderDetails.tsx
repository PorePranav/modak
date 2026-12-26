import { useParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import { isStaffOrder } from '../../features/admin/orders/adminOrderUi';
import CustomerCard from '../../features/admin/orders/CustomerCard';
import HistoryCard from '../../features/admin/orders/HistoryCard';
import InvoiceCard from '../../features/admin/orders/InvoiceCard';
import OrderTools from '../../features/admin/orders/OrderTools';
import PaymentsCard from '../../features/admin/orders/PaymentsCard';
import StatusActions from '../../features/admin/orders/StatusActions';
import { useAdminOrder } from '../../features/admin/orders/useAdminOrder';
import RiderCard from '../../features/admin/rider/RiderCard';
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

  return (
    <AdminPage
      title={`Order ${orderNumber(order.id)}`}
      actions={<StatusBadge status={order.status} />}
    >
      <p className="-mt-4 mb-6 text-muted">
        {isStaffOrder(order) ? 'Added' : 'Placed'} on{' '}
        {formatDateTime(order.createdAt)}
      </p>
      <StatusActions order={order} />
      <OrderTools order={order} />
      <StatusTracker order={order} />
      <div className="grid gap-4 xl:grid-cols-2">
        <CustomerCard order={order} />
        <OrderItemsCard order={order} />
        <RiderCard order={order} />
        <PaymentsCard order={order} />
        <InvoiceCard order={order} />
        <HistoryCard events={order.events} />
      </div>
    </AdminPage>
  );
}
