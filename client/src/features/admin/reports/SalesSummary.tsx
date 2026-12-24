import type { SalesReport } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import StatCard from '../dashboard/StatCard';

type SalesSummaryProps = {
  report: SalesReport;
};

export default function SalesSummary({ report }: SalesSummaryProps) {
  const { sales, refunds } = report;
  const cgst = sales.cgstAmount - refunds.cgstAmount;
  const sgst = sales.sgstAmount - refunds.sgstAmount;
  const averageOrder = sales.orders
    ? Math.round(sales.totalAmount / sales.orders)
    : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Net sales"
        value={formatAmount(sales.totalAmount - refunds.totalAmount)}
        note={`${formatAmount(sales.taxableValue - refunds.taxableValue)} without GST`}
      />
      <StatCard
        label="Orders"
        value={sales.orders}
        note={`${formatAmount(averageOrder)} average order`}
      />
      <StatCard
        label="Refunds"
        value={formatAmount(refunds.totalAmount)}
        note={`${refunds.orders} ${refunds.orders === 1 ? 'order' : 'orders'} refunded`}
      />
      <StatCard
        label="GST"
        value={formatAmount(cgst + sgst)}
        note={`CGST ${formatAmount(cgst)}, SGST ${formatAmount(sgst)}`}
      />
    </div>
  );
}
