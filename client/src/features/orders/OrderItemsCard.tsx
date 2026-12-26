import type { ReactNode } from 'react';

import { cardClass } from '../../styles/classes';
import type { Order } from '../../types/types';
import PriceRow from '../../ui/PriceRow';
import { formatAmount } from '../../utils/currency';
import { gstLabel } from './orderUi';

type OrderItemsCardProps = {
  order: Pick<
    Order,
    | 'fulfilmentType'
    | 'orderItems'
    | 'subtotal'
    | 'discountAmount'
    | 'deliveryCharge'
    | 'roundOff'
    | 'totalAmount'
    | 'taxableValue'
    | 'cgstAmount'
    | 'sgstAmount'
  >;
  note?: ReactNode;
  action?: ReactNode;
};

export default function OrderItemsCard({
  order,
  note,
  action,
}: OrderItemsCardProps) {
  const isPickup = order.fulfilmentType === 'PICKUP';

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold">Items</h2>
          {note && <p className="text-muted">{note}</p>}
        </div>
        {action}
      </div>
      <ul className="mt-2 divide-y divide-border">
        {order.orderItems.map((item) => (
          <li key={item.id} className="flex items-baseline gap-3 py-3">
            <span className="min-w-9 shrink-0 font-extrabold text-primary tabular-nums">
              {item.quantity} ×
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold wrap-break-word">{item.productName}</p>
              <p className="text-sm text-muted">
                {item.optionLabel}, {formatAmount(item.unitPrice)} each
                {Number(item.discountPercent) > 0 && (
                  <>
                    ,{' '}
                    <span className="whitespace-nowrap">
                      {Number(item.discountPercent)}% off
                    </span>
                  </>
                )}
              </p>
            </div>
            <span className="shrink-0 font-bold tabular-nums">
              {formatAmount(item.totalPrice)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="mt-1 space-y-2 border-t border-border pt-4">
        <PriceRow label="Subtotal" value={formatAmount(order.subtotal)} />
        {Number(order.discountAmount) > 0 && (
          <PriceRow
            label="Discount"
            value={`- ${formatAmount(order.discountAmount)}`}
          />
        )}
        <PriceRow
          label={isPickup ? 'Pickup' : 'Delivery'}
          value={
            Number(order.deliveryCharge) === 0
              ? 'Free'
              : formatAmount(order.deliveryCharge)
          }
        />
        {Number(order.roundOff) !== 0 && (
          <PriceRow label="Round off" value={formatAmount(order.roundOff)} />
        )}
        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3 text-xl font-extrabold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatAmount(order.totalAmount)}</dd>
        </div>
      </dl>
      {order.taxableValue && order.cgstAmount && order.sgstAmount && (
        <dl className="mt-4 space-y-1 rounded-2xl bg-background px-4 py-3 text-sm">
          <PriceRow
            label="Value before GST"
            value={formatAmount(order.taxableValue)}
          />
          <PriceRow
            label={gstLabel('CGST', order.orderItems)}
            value={formatAmount(order.cgstAmount)}
          />
          <PriceRow
            label={gstLabel('SGST', order.orderItems)}
            value={formatAmount(order.sgstAmount)}
          />
        </dl>
      )}
    </section>
  );
}
