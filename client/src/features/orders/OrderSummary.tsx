import type { Order } from '../../types/types';
import InvoiceDownload from './InvoiceDownload';
import OrderFulfilmentCard from './OrderFulfilmentCard';
import OrderItemsCard from './OrderItemsCard';
import OrderPaymentCard from './OrderPaymentCard';
import { hasPaymentCard } from './orderUi';

type OrderSummaryProps = {
  order: Order;
};

export default function OrderSummary({ order }: OrderSummaryProps) {
  return (
    <div className="grid items-start gap-4 md:grid-cols-[3fr_2fr] md:grid-rows-[auto_1fr]">
      <div className="min-w-0 md:col-start-2">
        <OrderFulfilmentCard order={order} />
      </div>
      <div className="min-w-0 md:col-start-1 md:row-span-2 md:row-start-1">
        <OrderItemsCard
          order={order}
          note={order.invoice && `GST invoice ${order.invoice.number}`}
          action={
            order.invoice && (
              <InvoiceDownload orderId={order.id} invoice={order.invoice} />
            )
          }
        />
      </div>
      {hasPaymentCard(order) && (
        <div className="min-w-0 md:col-start-2">
          <OrderPaymentCard order={order} />
        </div>
      )}
    </div>
  );
}
