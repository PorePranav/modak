import { HiCheckCircle } from 'react-icons/hi2';

import { cardClass } from '../../styles/classes';
import type { Order } from '../../types/types';
import PriceRow from '../../ui/PriceRow';
import { formatAmount } from '../../utils/currency';
import { getAmountToPay } from './orderUi';

type OrderPaymentCardProps = {
  order: Pick<
    Order,
    | 'source'
    | 'status'
    | 'totalAmount'
    | 'amountPaid'
    | 'balanceDue'
    | 'refundAmount'
  >;
};

export default function OrderPaymentCard({ order }: OrderPaymentCardProps) {
  const amountToPay = getAmountToPay(order);
  const isWebsiteOrder = order.source === 'WEBSITE';
  const refundAmount = Number(order.refundAmount ?? order.totalAmount);
  const isRefund =
    isWebsiteOrder &&
    (order.status === 'CANCELLED' || order.status === 'REFUNDED');

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Payment</h2>
      {isRefund ? (
        <>
          <dl className="mt-3">
            <PriceRow
              strong
              label={
                order.status === 'REFUNDED'
                  ? 'Refunded'
                  : refundAmount > 0
                    ? 'To be refunded'
                    : 'Refund'
              }
              value={formatAmount(refundAmount)}
            />
          </dl>
          <p className="mt-2 text-muted">
            {order.status === 'REFUNDED'
              ? 'The money goes back to the account you paid with. It usually takes 5 to 10 working days to reach you.'
              : refundAmount > 0
                ? 'Your order is cancelled. This amount goes back to the account you paid with. It usually takes 5 to 10 working days to reach you.'
                : 'Your order is cancelled, and there is no refund for it.'}
          </p>
        </>
      ) : order.status === 'CANCELLED' ? (
        <dl className="mt-3">
          <PriceRow label="Paid" value={formatAmount(order.amountPaid)} />
        </dl>
      ) : amountToPay > 0 ? (
        <dl className="mt-3 space-y-3">
          <PriceRow label="Paid" value={formatAmount(order.amountPaid)} />
          <div className="rounded-2xl bg-warning/20 px-4 py-3">
            <PriceRow
              strong
              label="Left to pay"
              value={formatAmount(amountToPay)}
            />
          </div>
        </dl>
      ) : (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-success/15 px-4 py-3 text-lg font-extrabold">
          <p className="flex items-center gap-2">
            <HiCheckCircle
              className="h-6 w-6 shrink-0 text-success"
              aria-hidden="true"
            />
            {isWebsiteOrder ? 'Paid online' : 'Paid in full'}
          </p>
          <p className="tabular-nums">
            {formatAmount(
              isWebsiteOrder ? order.totalAmount : order.amountPaid,
            )}
          </p>
        </div>
      )}
    </section>
  );
}
