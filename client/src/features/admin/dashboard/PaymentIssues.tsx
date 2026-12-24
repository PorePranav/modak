import { Link } from 'react-router-dom';

import type { Dashboard } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { orderNumber } from '../../orders/orderUi';

type PaymentIssuesProps = {
  orders: Dashboard['paymentIssues'];
};

export default function PaymentIssues({ orders }: PaymentIssuesProps) {
  if (orders.length === 0) return null;

  return (
    <section
      role="alert"
      className="mb-6 rounded-3xl border border-danger bg-danger/10 p-5"
    >
      <h2 className="text-lg font-extrabold">Payments to check</h2>
      <p className="mt-1">
        These customers paid an amount that does not match their order, so the
        order is not confirmed. Check each payment in Razorpay.
      </p>
      <ul className="mt-3 space-y-1">
        {orders.map(({ id, contactName, totalAmount }) => (
          <li key={id}>
            <Link
              viewTransition
              to={`/admin/orders/${id}`}
              className="font-bold text-primary underline-offset-4 hover:underline"
            >
              {orderNumber(id)}, {contactName}, order total{' '}
              {formatAmount(totalAmount)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
