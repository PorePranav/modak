import { useState } from 'react';

import EmptyState from '../../../ui/EmptyState';
import ErrorMessage from '../../../ui/ErrorMessage';
import Pagination from '../../../ui/Pagination';
import AdminSkeleton from '../AdminSkeleton';
import AdminOrderRow from '../orders/AdminOrderRow';
import { useAdminOrders } from '../orders/useAdminOrders';

type CustomerOrdersProps = {
  phone: string;
};

const PAGE_SIZE = 10;

export default function CustomerOrders({ phone }: CustomerOrdersProps) {
  const [page, setPage] = useState(1);
  const { orders, total, isPending, isPlaceholderData, error, refetch } =
    useAdminOrders({ page, limit: PAGE_SIZE, search: phone });

  if (isPending) return <AdminSkeleton rows={3} />;

  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />;

  if (orders.length === 0)
    return (
      <EmptyState
        title="No orders yet"
        message="Orders with this mobile number show here."
      />
    );

  return (
    <section aria-label="Orders">
      <ul className="space-y-3">
        {orders.map((order) => (
          <AdminOrderRow key={order.id} order={order} />
        ))}
      </ul>
      <Pagination
        page={page}
        totalPages={Math.ceil(total / PAGE_SIZE)}
        onPageChange={setPage}
        disabled={isPlaceholderData}
      />
    </section>
  );
}
