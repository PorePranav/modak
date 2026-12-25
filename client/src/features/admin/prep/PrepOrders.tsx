import { Link } from 'react-router-dom';

import { cardClass } from '../../../styles/classes';
import type { PrepOrder } from '../../../types/adminTypes';
import { formatDate } from '../../../utils/dates';
import { orderNumber, statusLabels } from '../../orders/orderUi';

type PrepOrdersProps = {
  title: string;
  orders: PrepOrder[];
  showDate: boolean;
};

export default function PrepOrders({
  title,
  orders,
  showDate,
}: PrepOrdersProps) {
  if (orders.length === 0) return null;

  return (
    <section className={`${cardClass} mt-4 p-5 sm:p-6`}>
      <h2 className="break-after-avoid text-lg font-extrabold">
        {title} ({orders.length})
      </h2>
      <ul className="mt-2 divide-y divide-border">
        {orders.map((order) => (
          <li
            key={order.id}
            className="grid break-inside-avoid gap-x-6 gap-y-1 py-3 sm:grid-cols-[1fr_1fr_auto] print:grid-cols-[1fr_1fr_auto]"
          >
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
                <p className="text-sm wrap-break-word text-muted">
                  {order.deliveryAddress.area}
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
            <p className="text-sm font-semibold sm:text-right">
              {showDate && (
                <span className="block font-bold">
                  {formatDate(order.requestedDate)}
                </span>
              )}
              {statusLabels[order.status]}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
