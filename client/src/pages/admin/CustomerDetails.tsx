import { Link, useParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import CustomerAddresses from '../../features/admin/customers/CustomerAddresses';
import CustomerForm from '../../features/admin/customers/CustomerForm';
import CustomerOrders from '../../features/admin/customers/CustomerOrders';
import {
  toCustomerForm,
  toCustomerPayload,
} from '../../features/admin/customers/customerFormValues';
import { useCustomer } from '../../features/admin/customers/useCustomer';
import { useUpdateCustomer } from '../../features/admin/customers/useUpdateCustomer';
import WholesaleBadge from '../../features/admin/customers/WholesaleBadge';
import StatCard from '../../features/admin/dashboard/StatCard';
import { primaryButton } from '../../styles/classes';
import ErrorMessage from '../../ui/ErrorMessage';
import { formatAmount } from '../../utils/currency';
import { formatDate, formatDateTime } from '../../utils/dates';

export default function CustomerDetails() {
  const { customerId = '' } = useParams();
  const { customer, isPending, error, refetch } = useCustomer(customerId);
  const { updateCustomer, isUpdating } = useUpdateCustomer();

  if (isPending)
    return (
      <AdminPage title="Customer">
        <AdminSkeleton rows={3} />
      </AdminPage>
    );

  if (error || !customer)
    return (
      <AdminPage title="Customer">
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      </AdminPage>
    );

  const { name, phone, type, orderCount, lastOrderAt, oldestDueDate } =
    customer;
  const isOffline = customer.account === null;

  return (
    <AdminPage
      title={name}
      actions={
        <Link
          viewTransition
          to={`/admin/orders/new?customer=${customer.id}`}
          className={primaryButton}
        >
          Add order
        </Link>
      }
    >
      <p className="-mt-4 mb-6">
        <a
          href={`tel:+91${phone}`}
          className="font-bold text-primary underline-offset-4 hover:underline"
        >
          {phone}
        </a>{' '}
        <WholesaleBadge type={type} />
      </p>
      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Total orders"
          value={formatAmount(customer.totalSpent)}
          note={`${orderCount} ${orderCount === 1 ? 'order' : 'orders'}${
            lastOrderAt ? `, last on ${formatDateTime(lastOrderAt)}` : ''
          }`}
        />
        <StatCard
          label="Payment due"
          value={formatAmount(customer.amountDue)}
          note={
            oldestDueDate
              ? `Oldest order is from ${formatDate(oldestDueDate)}`
              : 'Nothing is due'
          }
        />
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-4">
          {isOffline && <CustomerAddresses key={phone} customer={customer} />}
          <CustomerOrders key={`orders-${phone}`} phone={phone} />
        </div>
        <CustomerForm
          key={[
            customer.id,
            customer.address,
            customer.area,
            customer.postalCode,
          ].join('|')}
          hasAddressList={isOffline}
          initialValues={toCustomerForm(customer)}
          isSaving={isUpdating}
          onSubmit={(values) =>
            updateCustomer({
              customerId,
              newCustomerData: toCustomerPayload(values),
            })
          }
        />
      </div>
    </AdminPage>
  );
}
