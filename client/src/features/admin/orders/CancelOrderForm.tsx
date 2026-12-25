import { useState, type FormEvent } from 'react';

import { inputClass, labelClass } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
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
  const amountPaid = Number(order.amountPaid);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    cancelOrder({ orderId: order.id, reason }, { onSettled: onCloseModal });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Cancel this order?
        </h2>
        {amountPaid > 0 && (
          <p className="font-bold">
            The customer has paid {formatAmount(amountPaid)}. This will show as
            money to return.
          </p>
        )}
        {order.invoice && <p>The GST invoice is marked cancelled too.</p>}
        <p className="text-muted">This cannot be undone.</p>
      </div>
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
        {isCancelling ? 'Cancelling...' : 'Cancel order'}
      </button>
    </form>
  );
}
