import { Link } from 'react-router-dom';

import type { Dashboard } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { orderNumber } from '../../orders/orderUi';

type MoneyToReturnProps = {
  orders: Dashboard['moneyToReturn'];
};

export default function MoneyToReturn({ orders }: MoneyToReturnProps) {
  if (orders.length === 0) return null;

  return (
    <section className="mb-6 rounded-3xl border border-warning bg-warning/10 p-5">
      <h2 className="text-lg font-extrabold">Money to return</h2>
      <p className="mt-1">
        These customers paid more than they owe, because the order was cancelled
        or made smaller.
      </p>
      <ul className="mt-3 space-y-1">
        {orders.map(({ id, contactName, amount }) => (
          <li key={id}>
            <Link
              viewTransition
              to={`/admin/orders/${id}`}
              className="font-bold text-primary underline-offset-4 hover:underline"
            >
              {orderNumber(id)}, {contactName}, {formatAmount(amount)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
