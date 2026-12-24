import { cardClass } from '../../styles/classes';
import type { Order } from '../../types/types';
import { formatDate } from '../../utils/dates';
import { STORE_ADDRESS, STORE_MAP_URL } from '../../utils/store';
import { formatAddress } from '../addresses/addressUi';
import StoreHours from '../store/StoreHours';
import InvoiceDownload from './InvoiceDownload';
import OrderItemsCard from './OrderItemsCard';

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
              {STORE_ADDRESS}. <StoreHours />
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

      <div className="space-y-4">
        <OrderItemsCard order={order} />
        {order.invoice && (
          <InvoiceDownload orderId={order.id} invoice={order.invoice} />
        )}
      </div>
    </div>
  );
}
