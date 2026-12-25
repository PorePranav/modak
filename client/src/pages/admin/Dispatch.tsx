import { useState } from 'react';
import { HiOutlinePrinter } from 'react-icons/hi2';
import { useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import DayPicker from '../../features/admin/DayPicker';
import DispatchDownloads from '../../features/admin/dispatch/DispatchDownloads';
import DispatchGroup from '../../features/admin/dispatch/DispatchGroup';
import { useDispatchList } from '../../features/admin/dispatch/useDispatchList';
import { useMarkPacked } from '../../features/admin/dispatch/useMarkPacked';
import { getPackedStatus } from '../../features/admin/orders/adminOrderUi';
import { primaryButton, secondaryButton } from '../../styles/classes';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';
import { formatDate, getTodayInIndia } from '../../utils/dates';

export default function Dispatch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const date = searchParams.get('date') || getTodayInIndia();
  const { orders = [], isPending, error, refetch } = useDispatchList(date);
  const { markPacked, isMarking } = useMarkPacked();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const selectedOrders = orders.filter(({ id }) => selectedIds.includes(id));
  const ordersToPack = selectedOrders.flatMap((order) => {
    const status = getPackedStatus(order);
    return status ? [{ orderId: order.id, status }] : [];
  });

  function changeDate(newDate: string) {
    setSelectedIds([]);
    setSearchParams(newDate ? { date: newDate } : {}, { replace: true });
  }

  function handleSelect(orderIds: string[], isSelected: boolean) {
    setSelectedIds((current) => [
      ...current.filter((id) => !orderIds.includes(id)),
      ...(isSelected ? orderIds : []),
    ]);
  }

  return (
    <AdminPage
      title="Dispatch"
      actions={
        <button
          type="button"
          disabled={orders.length === 0}
          onClick={() => window.print()}
          className={`${secondaryButton} print:hidden`}
        >
          <HiOutlinePrinter className="h-5 w-5" aria-hidden="true" />
          Print checklist
        </button>
      }
    >
      <div className="mb-4 print:hidden">
        <DayPicker date={date} onChange={changeDate} />
      </div>
      <p className="mb-4 text-xl font-extrabold">{formatDate(date)}</p>

      {isPending ? (
        <AdminSkeleton rows={3} />
      ) : error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="Nothing to send"
          message="There are no orders for this date."
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
            <button
              type="button"
              disabled={isMarking || ordersToPack.length === 0}
              onClick={() => markPacked(ordersToPack)}
              className={primaryButton}
            >
              {isMarking ? 'Saving...' : 'Mark packed'}
            </button>
            <DispatchDownloads orders={selectedOrders} />
            <p className="text-muted" aria-live="polite">
              {selectedOrders.length === 0
                ? 'Choose orders below'
                : `${selectedOrders.length} chosen`}
            </p>
          </div>
          <DispatchGroup
            title="Delivery"
            orders={orders.filter(
              ({ fulfilmentType }) => fulfilmentType === 'DELIVERY',
            )}
            selectedIds={selectedIds}
            onSelect={handleSelect}
          />
          <DispatchGroup
            title="Pickup"
            orders={orders.filter(
              ({ fulfilmentType }) => fulfilmentType === 'PICKUP',
            )}
            selectedIds={selectedIds}
            onSelect={handleSelect}
          />
        </>
      )}
    </AdminPage>
  );
}
