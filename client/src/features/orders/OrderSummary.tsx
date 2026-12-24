import { cardClass } from '../../styles/classes';
import type { Order } from '../../types/types';
import PriceRow from '../../ui/PriceRow';
import { formatAmount } from '../../utils/currency';
import { formatDate } from '../../utils/dates';
import { STORE_ADDRESS, STORE_HOURS, STORE_MAP_URL } from '../../utils/store';
import { formatAddress } from '../addresses/addressUi';
import { gstLabel } from './orderUi';

type OrderSummaryProps = {
  order: Order;
};

export default function OrderSummary({ order }: OrderSummaryProps) {
  const isPickup = order.fulfilmentType === 'PICKUP';

  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <section className={`${cardClass} p-5 sm:p-6`}>
        <h2 className="text-lg font-extrabold">
          {isPickup ? 'Pickup' : 'Delivery'} on{' '}
          {formatDate(order.requestedDate)}
        </h2>
        <p className="mt-3 font-bold">{order.contactName}</p>
        <p className="text-muted">{order.contactPhone}</p>
        {order.deliveryAddress && (
          <p className="mt-2 wrap-break-word">
            {formatAddress(order.deliveryAddress)}
          </p>
        )}
        {isPickup && (
          <>
            <p className="mt-2">
              {STORE_ADDRESS}. Open {STORE_HOURS}.
            </p>
            <a
              href={STORE_MAP_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block font-bold text-primary underline-offset-4 hover:underline"
            >
              See the outlet on Google Maps
            </a>
          </>
        )}
      </section>

      <section className={`${cardClass} p-5 sm:p-6`}>
        <h2 className="text-lg font-extrabold">Items</h2>
        <dl className="mt-3 space-y-2">
          {order.orderItems.map((item) => (
            <PriceRow
              key={item.id}
              label={`${item.quantity} × ${item.productName} (${item.optionLabel})`}
              value={formatAmount(item.totalPrice)}
            />
          ))}
        </dl>
        <dl className="mt-4 space-y-2 border-t border-border pt-4">
          <PriceRow label="Subtotal" value={formatAmount(order.subtotal)} />
          <PriceRow
            label={isPickup ? 'Pickup' : 'Delivery'}
            value={
              Number(order.deliveryCharge) === 0
                ? 'Free'
                : formatAmount(order.deliveryCharge)
            }
          />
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
    </div>
  );
}
