import { Link, useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import AdminOrderRow from '../../features/admin/orders/AdminOrderRow';
import MoneyToReturnLink from '../../features/admin/orders/MoneyToReturnLink';
import OrderFilters, {
  type OrderFilterValues,
} from '../../features/admin/orders/OrderFilters';
import { useAdminOrders } from '../../features/admin/orders/useAdminOrders';
import { primaryButton } from '../../styles/classes';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';
import Pagination from '../../ui/Pagination';
import { readPage } from '../../utils/pagination';

const PAGE_SIZE = 20;

export default function AdminOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams.get('page'));
  const filters: OrderFilterValues = {
    search: searchParams.get('search') ?? '',
    status: searchParams.get('status') ?? '',
    fulfilmentType: searchParams.get('type') ?? '',
    date: searchParams.get('date') ?? '',
    source: searchParams.get('source') ?? '',
    customerType: searchParams.get('customers') ?? '',
    payment: searchParams.get('payment') ?? '',
  };

  const { orders, total, isPending, isPlaceholderData, error, refetch } =
    useAdminOrders({
      page,
      limit: PAGE_SIZE,
      search: filters.search,
      status: filters.status,
      fulfilmentType: filters.fulfilmentType,
      requestedDate: filters.date,
      source: filters.source,
      customerType: filters.customerType,
      payment: filters.payment,
    });

  function applyFilters(
    newFilters: Partial<OrderFilterValues>,
    newPage = 1,
    replace = false,
  ) {
    const {
      search,
      status,
      fulfilmentType,
      date,
      source,
      customerType,
      payment,
    } = { ...filters, ...newFilters };

    setSearchParams(
      {
        ...(search && { search }),
        ...(status && { status }),
        ...(fulfilmentType && { type: fulfilmentType }),
        ...(date && { date }),
        ...(source && { source }),
        ...(customerType && { customers: customerType }),
        ...(payment && { payment }),
        ...(newPage > 1 && { page: String(newPage) }),
      },
      { replace },
    );
  }

  return (
    <AdminPage
      title="Orders"
      actions={
        <Link viewTransition to="/admin/orders/new" className={primaryButton}>
          Add order
        </Link>
      }
    >
      <OrderFilters
        filters={filters}
        onChange={(newFilters) => applyFilters(newFilters)}
        onSearch={(search) => applyFilters({ search }, 1, true)}
        onClear={() => setSearchParams({})}
      />

      {filters.payment !== 'RETURN' && <MoneyToReturnLink />}

      {isPending ? (
        <AdminSkeleton />
      ) : error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          message={
            total > 0
              ? 'There are no orders on this page. Go back to the first page.'
              : 'Paid website orders and orders added by staff show here. Try other filters if you expected one.'
          }
          linkTo="/admin/orders"
          linkLabel="See all orders"
        />
      ) : (
        <>
          <p className="mb-3 text-muted" aria-live="polite">
            {total} {total === 1 ? 'order' : 'orders'}
          </p>
          <ul
            aria-busy={isPlaceholderData}
            className={`space-y-3 transition-opacity ${
              isPlaceholderData ? 'opacity-60' : ''
            }`}
          >
            {orders.map((order) => (
              <AdminOrderRow key={order.id} order={order} />
            ))}
          </ul>
          <Pagination
            page={page}
            totalPages={Math.ceil(total / PAGE_SIZE)}
            onPageChange={(newPage) => applyFilters({}, newPage)}
            disabled={isPlaceholderData}
          />
        </>
      )}
    </AdminPage>
  );
}
