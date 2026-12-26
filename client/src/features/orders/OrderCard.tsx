import { Link } from 'react-router-dom';

import { cardClass } from '../../styles/classes';
import type { Order } from '../../types/types';
import { formatAmount } from '../../utils/currency';
import { formatDate } from '../../utils/dates';
import { getAmountToPay, orderNumber } from './orderUi';
import StatusBadge from './StatusBadge';

type OrderCardProps = {
  order: Order;
};

export default function OrderCard({ order }: OrderCardProps) {
  const { id, status, fulfilmentType, requestedDate, orderItems, totalAmount } =
    order;
  const amountToPay = getAmountToPay(order);

  return (
    <li>
      <Link
        viewTransition
        to={`/orders/${id}`}
        className={`${cardClass} block p-5 transition-colors hover:border-primary`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-extrabold">Order {orderNumber(id)}</h2>
          <StatusBadge status={status} />
        </div>
        <p className="mt-2">
          {orderItems
            .map(
              ({ quantity, productName, optionLabel }) =>
                `${quantity} × ${productName} (${optionLabel})`,
            )
            .join(', ')}
        </p>
        <div className="mt-3 flex items-baseline justify-between gap-3">
          <p className="text-sm text-muted">
            {fulfilmentType === 'PICKUP' ? 'Pickup' : 'Delivery'} on{' '}
            {formatDate(requestedDate)}
          </p>
          <p className="font-extrabold tabular-nums">
            {formatAmount(totalAmount)}
          </p>
        </div>
        {amountToPay > 0 && (
          <p className="mt-1 text-right text-sm font-bold">
            {formatAmount(amountToPay)} to pay
          </p>
        )}
      </Link>
    </li>
  );
}
