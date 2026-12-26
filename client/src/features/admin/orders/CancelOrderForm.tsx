import { useState, type FormEvent } from 'react';

import { inputClass, labelClass } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { getUnrefundedTotal, isStaffOrder } from './adminOrderUi';
import { useCancelOrder } from './useCancelOrder';

type CancelOrderFormProps = {
  order: AdminOrder;
  onCloseModal?: () => void;
};

export default function CancelOrderForm({
  order,
  onCloseModal,
}: CancelOrderFormProps) {
  const { cancelOrder, isCancelling } = useCancelOrder();
  const [reason, setReason] = useState('');
  const refundLeft = Number(order.refundLeft);
  const canChooseRefund = order.canChooseRefund && refundLeft > 0;
  const [refundAmount, setRefundAmount] = useState(String(refundLeft));
  const isStaff = isStaffOrder(order);
  const amountPaid = isStaff
    ? Number(order.amountPaid)
    : canChooseRefund
      ? Number(refundAmount)
      : getUnrefundedTotal(order);
  const amountKept = canChooseRefund ? refundLeft - amountPaid : 0;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    cancelOrder(
      {
        orderId: order.id,
        reason,
        refundAmount: order.canChooseRefund ? amountPaid : null,
      },
      { onSettled: onCloseModal },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          {isStaff || canChooseRefund || amountPaid <= 0
            ? 'Cancel this order?'
            : 'Cancel and refund this order?'}
        </h2>
        {amountPaid > 0 && (
          <p className="font-bold">
            {isStaff
              ? `The customer has paid ${formatAmount(amountPaid)}. This will show as money to return.`
              : `${formatAmount(amountPaid)} will be refunded to the customer in 5 to 10 working days.`}
          </p>
        )}
        {!isStaff && amountKept > 0 && (
          <p>
            The shop keeps {formatAmount(amountKept)}
            {order.invoice && ', and the GST invoice stays'}.
          </p>
        )}
        {order.isRefundedInFull && (
          <p>The customer already has the full amount back.</p>
        )}
        {order.invoice && amountKept <= 0 && (
          <p>The GST invoice is marked cancelled too.</p>
        )}
        <p className="text-muted">This cannot be undone.</p>
      </div>
      {canChooseRefund && (
        <div className="space-y-1.5">
          <label htmlFor="refundAmount" className={labelClass}>
            Refund to customer (₹)
          </label>
          <input
            type="number"
            id="refundAmount"
            required
            min={0}
            max={refundLeft}
            step={0.01}
            value={refundAmount}
            onChange={(e) => setRefundAmount(e.target.value)}
            className={inputClass}
          />
          <p className="text-sm text-muted">
            From ₹0 to {formatAmount(refundLeft)}
            {Number(order.deliveryCharge) > 0 &&
              `. The delivery fee was ${formatAmount(order.deliveryCharge)}`}
            .
          </p>
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor="reason" className={labelClass}>
          Reason
        </label>
        <input
          type="text"
          id="reason"
          required
          minLength={3}
          maxLength={200}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isCancelling}
        className="w-full rounded-2xl bg-danger px-5 py-3 font-bold text-text transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isCancelling
          ? 'Cancelling...'
          : isStaff || amountPaid <= 0
            ? canChooseRefund
              ? 'Cancel without refund'
              : 'Cancel order'
            : `Cancel and refund ${formatAmount(amountPaid)}`}
      </button>
    </form>
  );
}
