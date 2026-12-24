import {
  HiChevronLeft,
  HiChevronRight,
  HiOutlinePrinter,
} from 'react-icons/hi2';
import { useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import PrepOrders from '../../features/admin/prep/PrepOrders';
import PrepTotals from '../../features/admin/prep/PrepTotals';
import { usePrepList } from '../../features/admin/prep/usePrepList';
import {
  inputClass,
  primaryButton,
  secondaryButton,
} from '../../styles/classes';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';
import {
  addDays,
  formatDate,
  fromDateOnly,
  getTodayInIndia,
  toDateOnly,
} from '../../utils/dates';

export default function PrepList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const date = searchParams.get('date') || getTodayInIndia();
  const { prepList, isPending, error, refetch } = usePrepList(date);

  function goToDate(newDate: string) {
    setSearchParams(newDate ? { date: newDate } : {});
  }

  function moveDays(days: number) {
    goToDate(toDateOnly(addDays(fromDateOnly(date), days)));
  }

  return (
    <AdminPage
      title="Prep List"
      actions={
        <button
          type="button"
          disabled={!prepList?.orders.length}
          onClick={() => window.print()}
          className={`${primaryButton} print:hidden`}
        >
          <HiOutlinePrinter className="h-5 w-5" aria-hidden="true" />
          Print
        </button>
      }
    >
      <div className="mb-4 flex max-w-md gap-2 print:hidden">
        <button
          type="button"
          aria-label="Previous day"
          onClick={() => moveDays(-1)}
          className={secondaryButton}
        >
          <HiChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <input
          type="date"
          aria-label="Date"
          value={date}
          onChange={(e) => goToDate(e.target.value)}
          className={inputClass}
        />
        <button
          type="button"
          aria-label="Next day"
          onClick={() => moveDays(1)}
          className={secondaryButton}
        >
          <HiChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <p className="mb-4 text-xl font-extrabold">{formatDate(date)}</p>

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
          message="There are no paid orders for this date."
        />
      ) : (
        <>
          <PrepTotals items={prepList.items} />
          <PrepOrders
            title="Pickup"
            orders={prepList.orders.filter(
              ({ fulfilmentType }) => fulfilmentType === 'PICKUP',
            )}
          />
          <PrepOrders
            title="Delivery"
            orders={prepList.orders.filter(
              ({ fulfilmentType }) => fulfilmentType === 'DELIVERY',
            )}
          />
        </>
      )}
    </AdminPage>
  );
}
