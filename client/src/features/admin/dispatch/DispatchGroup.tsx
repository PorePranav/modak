import { Link } from 'react-router-dom';

import { cardClass } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import BalanceLabel from '../../../ui/BalanceLabel';
import { formatAddress } from '../../addresses/addressUi';
import { orderNumber } from '../../orders/orderUi';
import StatusBadge from '../../orders/StatusBadge';
import DispatchRider from '../rider/DispatchRider';

type DispatchGroupProps = {
  title: string;
  orders: AdminOrder[];
  selectedIds: string[];
  onSelect: (orderIds: string[], isSelected: boolean) => void;
};

const checkboxClass = 'mt-1 h-5 w-5 shrink-0 accent-primary';

export default function DispatchGroup({
  title,
  orders,
  selectedIds,
  onSelect,
}: DispatchGroupProps) {
  if (orders.length === 0) return null;

  const orderIds = orders.map(({ id }) => id);
  const isAllSelected = orderIds.every((id) => selectedIds.includes(id));

  return (
    <section className={`${cardClass} mb-4 p-5 sm:p-6`}>
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isAllSelected}
          onChange={(e) => onSelect(orderIds, e.target.checked)}
          className={`${checkboxClass} print:hidden`}
        />
        <span className="text-lg font-extrabold">
          {title} ({orders.length})
        </span>
      </label>
      <ul className="mt-2 divide-y divide-border">
        {orders.map((order) => (
          <li
            key={order.id}
            className="flex break-inside-avoid items-start gap-3 py-4"
          >
            <input
              type="checkbox"
              aria-label={`Choose ${orderNumber(order.id)}, ${order.contactName}`}
              checked={selectedIds.includes(order.id)}
              onChange={(e) => onSelect([order.id], e.target.checked)}
              className={`${checkboxClass} print:hidden`}
            />
            <span
              aria-hidden="true"
              className="mt-1 hidden h-5 w-5 shrink-0 border-2 border-text print:block"
            />
            <div className="grid min-w-0 flex-1 gap-x-6 gap-y-2 md:grid-cols-[1.2fr_1fr_auto] print:grid-cols-[1.2fr_1fr_auto]">
              <div className="min-w-0">
                <p className="font-bold wrap-break-word">{order.contactName}</p>
                <p className="text-sm text-muted">
                  <Link
                    viewTransition
                    to={`/admin/orders/${order.id}`}
                    className="font-bold text-primary underline-offset-4 hover:underline"
                  >
                    {orderNumber(order.id)}
                  </Link>
                  , {order.contactPhone}
                </p>
                {order.deliveryAddress && (
                  <p className="text-sm wrap-break-word">
                    {formatAddress(order.deliveryAddress)}
                  </p>
                )}
              </div>
              <ul>
                {order.orderItems.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.productName} ({item.optionLabel})
                  </li>
                ))}
                {order.notes && (
                  <li className="font-bold wrap-break-word">
                    Note: {order.notes}
                  </li>
                )}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2 md:flex-col md:items-end md:justify-start">
                <StatusBadge status={order.status} />
                <BalanceLabel balance={order.balanceDue} />
                <DispatchRider order={order} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
