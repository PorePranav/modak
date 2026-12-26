import { Link } from 'react-router-dom';

import { cardClass } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import BalanceLabel from '../../../ui/BalanceLabel';
import { formatAmount } from '../../../utils/currency';
import { formatDate, formatDateTime } from '../../../utils/dates';
import { orderNumber } from '../../orders/orderUi';
import WholesaleBadge from '../customers/WholesaleBadge';
import StatusBadge from '../../orders/StatusBadge';
import { isOverdue, sourceLabels } from './adminOrderUi';

type AdminOrderRowProps = {
  order: AdminOrder;
};

export default function AdminOrderRow({ order }: AdminOrderRowProps) {
  const refundDue = Number(order.refundDue);

  return (
    <li>
      <Link
        viewTransition
        to={`/admin/orders/${order.id}`}
        className={`${cardClass} grid gap-x-6 gap-y-3 p-5 transition-colors hover:border-primary md:grid-cols-[1fr_1fr_auto]`}
      >
        <div className="min-w-0">
          <h2 className="font-extrabold">{orderNumber(order.id)}</h2>
          <p className="text-sm text-muted">{sourceLabels[order.source]}</p>
          <p className="wrap-break-word">
            {order.contactName} <WholesaleBadge type={order.customerType} />
          </p>
          <p className="text-sm text-muted">{order.contactPhone}</p>
        </div>
        <div className="min-w-0">
          <p className="font-bold">
            {order.fulfilmentType === 'PICKUP' ? 'Pickup' : 'Delivery'} on{' '}
            {formatDate(order.requestedDate)}
          </p>
          {isOverdue(order) && <p className="font-bold text-danger">Overdue</p>}
          <p>
            {order.orderItems
              .map(
                ({ quantity, productName, optionLabel }) =>
                  `${quantity} × ${productName} (${optionLabel})`,
              )
              .join(', ')}
          </p>
          <p className="text-sm text-muted">
            Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 md:min-w-40 md:flex-col md:items-end md:justify-start">
          <StatusBadge status={order.status} />
          <p className="text-right font-extrabold tabular-nums">
            {formatAmount(order.totalAmount)}
            <span className="block text-sm">
              <BalanceLabel
                balance={refundDue > 0 ? -refundDue : order.balanceDue}
              />
            </span>
          </p>
        </div>
      </Link>
    </li>
  );
}
