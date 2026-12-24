import { Link, useParams } from 'react-router-dom';

import { orderNumber } from '../features/orders/orderUi';
import OrderError from '../features/orders/OrderError';
import OrderSkeleton from '../features/orders/OrderSkeleton';
import OrderSummary from '../features/orders/OrderSummary';
import StatusBadge from '../features/orders/StatusBadge';
import StatusTracker from '../features/orders/StatusTracker';
import { useOrder } from '../features/orders/useOrder';
import PageLayout from '../styles/PageLayout';
import { pageTitleClass } from '../styles/classes';
import { formatDateTime } from '../utils/dates';

export default function OrderDetails() {
  const { orderId = '' } = useParams();
  const { order, isPending, error, refetch } = useOrder(orderId);

  return (
    <PageLayout title="Order details">
      <Link
        viewTransition
        to="/orders"
        className="font-bold text-primary underline-offset-4 hover:underline"
      >
        All orders
      </Link>

      {isPending ? (
        <OrderSkeleton />
      ) : error || !order ? (
        <div className="mt-4">
          <OrderError error={error} onRetry={refetch} />
        </div>
      ) : (
        <>
          <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className={pageTitleClass}>Order {orderNumber(order.id)}</h1>
              <p className="mt-1 text-muted">
                Placed on {formatDateTime(order.createdAt)}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <StatusTracker order={order} />
          <OrderSummary order={order} />
        </>
      )}
    </PageLayout>
  );
}
