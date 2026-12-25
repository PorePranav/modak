import { useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import ExportMenu from '../../features/admin/reports/ExportMenu';
import PeriodPicker from '../../features/admin/reports/PeriodPicker';
import { getReportPeriods } from '../../features/admin/reports/reportPeriods';
import ReportBreakdown from '../../features/admin/reports/ReportBreakdown';
import SalesSummary from '../../features/admin/reports/SalesSummary';
import { useSalesReport } from '../../features/admin/reports/useSalesReport';
import {
  customerTypeFilters,
  readCustomerType,
} from '../../features/admin/customers/customerUi';
import { cardClass } from '../../styles/classes';
import type { ReportParams } from '../../types/adminTypes';
import ChipGroup from '../../ui/ChipGroup';
import ErrorMessage from '../../ui/ErrorMessage';

const countLabel = (count: number, noun: string) =>
  count > 0 ? `${count} ${noun}${count === 1 ? '' : 's'}` : '';

export default function SalesReport() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [, thisMonth] = getReportPeriods();
  const from = searchParams.get('from') || thisMonth.from;
  const to = searchParams.get('to') || thisMonth.to;

  const customerType = readCustomerType(searchParams.get('customers'));

  const { report, isPending, isPlaceholderData, error, refetch } =
    useSalesReport({ from, to, customerType });

  function applyFilters({ customerType, ...period }: ReportParams) {
    setSearchParams(
      { ...period, ...(customerType && { customers: customerType }) },
      { replace: true },
    );
  }

  const ordersInReport = report
    ? report.sales.orders + report.refunds.orders
    : 0;
  const ordersInExport = report
    ? ordersInReport + report.withoutGst.sales + report.withoutGst.refunds
    : 0;
  const leftOutLabel = report
    ? [
        countLabel(report.withoutGst.sales, 'sale'),
        countLabel(report.withoutGst.refunds, 'refund'),
      ]
        .filter(Boolean)
        .join(' and ')
    : '';

  return (
    <AdminPage
      title="Sales"
      actions={
        <ExportMenu
          params={{ from, to, customerType }}
          disabled={ordersInExport === 0 || isPlaceholderData}
        />
      }
    >
      <PeriodPicker
        period={{ from, to }}
        onChange={(period) => applyFilters({ ...period, customerType })}
      />
      <div className="mb-6">
        <ChipGroup
          label="Customers"
          value={customerType || 'ALL'}
          options={customerTypeFilters}
          onChange={(type) =>
            applyFilters({ from, to, customerType: readCustomerType(type) })
          }
        />
      </div>

      {isPending ? (
        <AdminSkeleton rows={3} />
      ) : error || !report ? (
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={`transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`}
        >
          <SalesSummary report={report} />
          {ordersInReport > 0 ? (
            <ReportBreakdown report={report} />
          ) : (
            <p className={`${cardClass} mt-6 p-6 text-center text-muted`}>
              There are no sales between these dates.
            </p>
          )}
          <p className="mt-6 px-2 text-sm text-muted">
            Website orders count on the day they are paid. Orders added by staff
            count on the day they leave the shop.
          </p>
          {leftOutLabel && (
            <p className="mt-6 px-2 text-sm text-muted">
              Not counted here: {leftOutLabel} from before GST was saved on
              orders. The CSV and PDF list them.
            </p>
          )}
        </div>
      )}
    </AdminPage>
  );
}
