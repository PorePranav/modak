import { Link } from 'react-router-dom';

import type { Dashboard } from '../../../types/adminTypes';
import { orderNumber } from '../../orders/orderUi';

type RefundedOrdersProps = {
  orders: Dashboard['refundedOrders'];
};

export default function RefundedOrders({ orders }: RefundedOrdersProps) {
  if (orders.length === 0) return null;

  return (
    <section
      role="alert"
      className="mb-6 rounded-3xl border border-danger bg-danger/10 p-5"
    >
      <h2 className="text-lg font-extrabold">Refunded but still open</h2>
      <p className="mt-1">
        These customers got the full amount back from the Razorpay dashboard,
        but a rider is booked or the order is out for delivery. Stop the
        delivery and cancel the order.
      </p>
      <ul className="mt-3 space-y-1">
        {orders.map(({ id, contactName }) => (
          <li key={id}>
            <Link
              viewTransition
              to={`/admin/orders/${id}`}
              className="font-bold text-primary underline-offset-4 hover:underline"
            >
              {orderNumber(id)}, {contactName}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
