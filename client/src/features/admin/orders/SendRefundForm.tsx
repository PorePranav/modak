import { useState, type FormEvent } from 'react';

import { inputClass, labelClass, primaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { useSendRefund } from './useSendRefund';

type SendRefundFormProps = {
  order: AdminOrder;
  onCloseModal?: () => void;
};

export default function SendRefundForm({
  order,
  onCloseModal,
}: SendRefundFormProps) {
  const { sendRefund, isSending } = useSendRefund();
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const refundableAmount = Number(order.refundableAmount);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendRefund(
      {
        orderId: order.id,
        newRefund: { amount: Number(amount), reason, requestId },
      },
      {
        onSuccess: onCloseModal,
        onError: ({ status }) => {
          if (status && status < 500) setRequestId(crypto.randomUUID());
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">Send refund</h2>
        <p>The customer gets the money in 5 to 10 working days.</p>
        <p className="text-muted">
          Up to {formatAmount(refundableAmount)} can be refunded. This cannot be
          undone.
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="sendRefundAmount" className={labelClass}>
          Amount (₹)
        </label>
        <input
          type="number"
          id="sendRefundAmount"
          required
          min={1}
          max={refundableAmount}
          step={0.01}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={inputClass}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="sendRefundReason" className={labelClass}>
          Reason
        </label>
        <input
          type="text"
          id="sendRefundReason"
          required
          minLength={3}
          maxLength={200}
          placeholder="For example, 1 box arrived damaged"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isSending}
        className={`${primaryButton} w-full`}
      >
        {isSending
          ? 'Sending...'
          : Number(amount) > 0
            ? `Refund ${formatAmount(Number(amount))}`
            : 'Send refund'}
      </button>
    </form>
  );
}
