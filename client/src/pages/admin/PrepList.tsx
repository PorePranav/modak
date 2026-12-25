import { HiOutlinePrinter } from 'react-icons/hi2';
import { useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import PrepFilters from '../../features/admin/prep/PrepFilters';
import PrepOrders from '../../features/admin/prep/PrepOrders';
import PrepTotals from '../../features/admin/prep/PrepTotals';
import { usePrepList } from '../../features/admin/prep/usePrepList';
import { primaryButton } from '../../styles/classes';
import type { PrepParams } from '../../types/adminTypes';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';
import { formatDate, getTodayInIndia } from '../../utils/dates';

export default function PrepList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const from = searchParams.get('from') || getTodayInIndia();
  const params: PrepParams = {
    from,
    to: searchParams.get('to') || from,
    show: searchParams.get('show') === 'ALL' ? 'ALL' : 'TO_MAKE',
  };
  const isOneDay = params.from === params.to;
  const isToMake = params.show === 'TO_MAKE';
  const { prepList, isPending, isPlaceholderData, error, refetch } =
    usePrepList(params);

  return (
    <AdminPage
      title="Prep List"
      actions={
        <button
          type="button"
          disabled={!prepList?.orders.length || isPlaceholderData}
          onClick={() => window.print()}
          className={`${primaryButton} print:hidden`}
        >
          <HiOutlinePrinter className="h-5 w-5" aria-hidden="true" />
          Print
        </button>
      }
    >
      <PrepFilters
        params={params}
        onChange={(newParams) =>
          setSearchParams({ ...params, ...newParams }, { replace: true })
        }
      />
      <p className="mb-4 text-xl font-extrabold">
        {isOneDay
          ? formatDate(params.from)
          : `${formatDate(params.from)} to ${formatDate(params.to)}`}
        <span className="block text-sm font-semibold text-muted">
          {isToMake
            ? 'Confirmed orders that are not packed yet'
            : 'All orders, packed and sent ones too'}
        </span>
      </p>

      {isPending ? (
        <AdminSkeleton rows={3} />
      ) : error || !prepList ? (
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      ) : prepList.orders.length === 0 ? (
        <EmptyState
          title="Nothing to make"
          message={
            isToMake
              ? 'Every order for these dates is packed, or there are none.'
              : 'There are no orders for these dates.'
          }
        />
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={`transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`}
        >
          <PrepTotals items={prepList.items} />
          <PrepOrders
            title="Pickup"
            showDate={!isOneDay}
            orders={prepList.orders.filter(
              ({ fulfilmentType }) => fulfilmentType === 'PICKUP',
            )}
          />
          <PrepOrders
            title="Delivery"
            showDate={!isOneDay}
            orders={prepList.orders.filter(
              ({ fulfilmentType }) => fulfilmentType === 'DELIVERY',
            )}
          />
        </div>
      )}
    </AdminPage>
  );
}
