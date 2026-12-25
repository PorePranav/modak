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
};

export default function OrderItemsCard({ order }: OrderItemsCardProps) {
  const isPickup = order.fulfilmentType === 'PICKUP';

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Items</h2>
      <dl className="mt-3 space-y-2">
        {order.orderItems.map((item) => (
          <PriceRow
            key={item.id}
            label={`${item.quantity} × ${item.productName} (${item.optionLabel})${
              Number(item.discountPercent) > 0
                ? `, ${Number(item.discountPercent)}% off`
                : ''
            }`}
            value={formatAmount(item.totalPrice)}
          />
        ))}
      </dl>
      <dl className="mt-4 space-y-2 border-t border-border pt-4">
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
        <PriceRow
          strong
          label="Total"
          value={formatAmount(order.totalAmount)}
        />
      </dl>
      {order.taxableValue && order.cgstAmount && order.sgstAmount && (
        <dl className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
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
