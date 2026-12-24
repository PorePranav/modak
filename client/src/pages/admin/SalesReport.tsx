import { useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import ExportMenu from '../../features/admin/reports/ExportMenu';
import PeriodPicker from '../../features/admin/reports/PeriodPicker';
import { getReportPeriods } from '../../features/admin/reports/reportPeriods';
import ReportBreakdown from '../../features/admin/reports/ReportBreakdown';
import SalesSummary from '../../features/admin/reports/SalesSummary';
import { useSalesReport } from '../../features/admin/reports/useSalesReport';
import { cardClass } from '../../styles/classes';
import ErrorMessage from '../../ui/ErrorMessage';

const countLabel = (count: number, noun: string) =>
  count > 0 ? `${count} ${noun}${count === 1 ? '' : 's'}` : '';

export default function SalesReport() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [, thisMonth] = getReportPeriods();
  const from = searchParams.get('from') || thisMonth.from;
  const to = searchParams.get('to') || thisMonth.to;

  const { report, isPending, isPlaceholderData, error, refetch } =
    useSalesReport({ from, to });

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
          period={{ from, to }}
          disabled={ordersInExport === 0 || isPlaceholderData}
        />
      }
    >
      <PeriodPicker
        period={{ from, to }}
        onChange={(period) => setSearchParams(period, { replace: true })}
      />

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
