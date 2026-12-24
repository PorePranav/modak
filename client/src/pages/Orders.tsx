import { useSearchParams } from 'react-router-dom';

import OrderCard from '../features/orders/OrderCard';
import OrderListSkeleton from '../features/orders/OrderListSkeleton';
import { useOrders } from '../features/orders/useOrders';
import PageLayout from '../styles/PageLayout';
import { pageTitleClass } from '../styles/classes';
import EmptyState from '../ui/EmptyState';
import ErrorMessage from '../ui/ErrorMessage';
import Pagination from '../ui/Pagination';
import { readPage } from '../utils/pagination';

const PAGE_SIZE = 10;

export default function Orders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams.get('page'));
  const { orders, total, isPending, isPlaceholderData, error, refetch } =
    useOrders({ page, limit: PAGE_SIZE });

  function goToPage(next: number) {
    setSearchParams(next > 1 ? { page: String(next) } : {});
  }

  return (
    <PageLayout title="My orders">
      <div className="mx-auto max-w-3xl">
        <h1 className={`${pageTitleClass} mb-6`}>My orders</h1>

        {isPending ? (
          <OrderListSkeleton />
        ) : error ? (
          <ErrorMessage message={error.message} onRetry={refetch} />
        ) : orders.length === 0 && total > 0 ? (
          <EmptyState
            title="There are no orders on this page"
            message="Go back to the first page to see your orders."
            linkTo="/orders"
            linkLabel="Go to the first page"
          />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            message="Your orders show here once the payment goes through."
            linkTo="/products"
            linkLabel="See Our Products"
          />
        ) : (
          <>
            <ul
              aria-busy={isPlaceholderData}
              className={`space-y-4 transition-opacity ${
                isPlaceholderData ? 'opacity-60' : ''
              }`}
            >
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </ul>
            <Pagination
              page={page}
              totalPages={Math.ceil(total / PAGE_SIZE)}
              onPageChange={goToPage}
              disabled={isPlaceholderData}
            />
          </>
        )}
      </div>
    </PageLayout>
  );
}
