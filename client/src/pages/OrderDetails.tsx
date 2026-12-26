import { HiArrowLeft } from 'react-icons/hi2';
import { Link, useParams } from 'react-router-dom';

import { orderNumber, placedLabels } from '../features/orders/orderUi';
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
        className="inline-flex items-center gap-1.5 font-bold text-primary underline-offset-4 hover:underline"
      >
        <HiArrowLeft className="h-4 w-4" aria-hidden="true" />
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
          <div className="mb-6 mt-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 className={pageTitleClass}>Order {orderNumber(order.id)}</h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="mt-2 text-muted">
              {placedLabels[order.source]} on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <StatusTracker order={order} />
          <OrderSummary order={order} />
        </>
      )}
    </PageLayout>
  );
}
