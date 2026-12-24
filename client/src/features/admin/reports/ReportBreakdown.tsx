import { cardClass } from '../../../styles/classes';
import type { ReportItem, SalesReport } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { getChartPoints, type ChartPoint } from './chartPoints';
import DetailTable, { type DetailColumn } from './DetailTable';
import SalesChart from './SalesChart';

type ReportBreakdownProps = {
  report: SalesReport;
};

const itemColumns: DetailColumn<ReportItem>[] = [
  { label: 'Item', render: ({ name }) => name },
  { label: 'Sold', render: ({ sold }) => sold },
  { label: 'Refunded', render: ({ refunded }) => refunded },
  {
    label: 'Net sales',
    render: ({ totalAmount }) => formatAmount(totalAmount),
  },
];

const pointColumns: DetailColumn<ChartPoint>[] = [
  { label: 'Date', render: ({ fullLabel }) => fullLabel },
  { label: 'Orders', render: ({ sales }) => sales },
  { label: 'Refunds', render: ({ refunds }) => refunds },
  { label: 'Net sales', render: ({ netSales }) => formatAmount(netSales) },
];

const sectionClass = `${cardClass} mt-6 p-5 sm:p-6`;

export default function ReportBreakdown({ report }: ReportBreakdownProps) {
  const { isDaily, points } = getChartPoints(report);
  const chartTitle = isDaily ? 'Net sales by day' : 'Net sales by month';

  return (
    <>
      <section className={sectionClass}>
        <h2 className="text-lg font-extrabold">{chartTitle}</h2>
        <SalesChart key={points[0]?.key} points={points} label={chartTitle} />
        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-bold text-primary">
            See as a table
          </summary>
          <DetailTable
            columns={pointColumns}
            rows={points.filter(({ sales, refunds }) => sales + refunds > 0)}
            getKey={({ key }) => key}
          />
        </details>
      </section>
      <section className={sectionClass}>
        <h2 className="text-lg font-extrabold">Items sold</h2>
        <DetailTable
          columns={itemColumns}
          rows={report.items}
          getKey={({ name }) => name}
        />
      </section>
    </>
  );
}
