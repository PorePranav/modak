import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import PaymentIssues from '../../features/admin/dashboard/PaymentIssues';
import RefundedOrders from '../../features/admin/dashboard/RefundedOrders';
import StatCard from '../../features/admin/dashboard/StatCard';
import UpcomingDays from '../../features/admin/dashboard/UpcomingDays';
import { useDashboard } from '../../features/admin/dashboard/useDashboard';
import StoreNotice from '../../features/store/StoreNotice';
import ErrorMessage from '../../ui/ErrorMessage';
import { formatAmount } from '../../utils/currency';

const countOrders = (count: number) =>
  `${count} ${count === 1 ? 'order' : 'orders'}`;

export default function Dashboard() {
  const { dashboard, isPending, error, refetch } = useDashboard();

  if (isPending)
    return (
      <AdminPage title="Dashboard">
        <AdminSkeleton />
      </AdminPage>
    );

  if (error || !dashboard)
    return (
      <AdminPage title="Dashboard">
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      </AdminPage>
    );

  const {
    today,
    sales,
    openOrders,
    boxesToMake,
    upcomingDays,
    paymentIssues,
    moneyDue,
    refundedOrders,
  } = dashboard;
  const ordersToday = upcomingDays.find(({ date }) => date === today);
  const { pickup, delivery } = ordersToday ?? { pickup: 0, delivery: 0 };

  return (
    <AdminPage title="Dashboard">
      <StoreNotice className="mb-6" />
      <PaymentIssues orders={paymentIssues} />
      <RefundedOrders orders={refundedOrders} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Orders for today"
          value={pickup + delivery}
          note={`${pickup} pickup, ${delivery} delivery`}
          linkTo={`/admin/orders?date=${today}`}
        />
        <StatCard
          label="Packs to make"
          value={boxesToMake}
          note="In all confirmed orders"
          linkTo="/admin/orders?status=CONFIRMED"
        />
        <StatCard
          label="Orders to finish"
          value={openOrders.total}
          note={`${openOrders.dueToday} due today, ${openOrders.overdue} overdue`}
          linkTo="/admin/orders?status=OPEN"
        />
        <StatCard
          label="Sales this month"
          value={formatAmount(sales.thisMonth.amount)}
          note={`${countOrders(sales.thisMonth.orders)}. Today: ${formatAmount(sales.today.amount)} from ${countOrders(sales.today.orders)}`}
          linkTo="/admin/orders"
        />
        <StatCard
          label="Payment due"
          value={formatAmount(moneyDue.amount)}
          note={`On ${countOrders(moneyDue.orders)}`}
          linkTo="/admin/customers?show=DUE"
        />
      </div>

      <UpcomingDays days={upcomingDays} today={today} />
    </AdminPage>
  );
}
