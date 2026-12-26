import { primaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { useRetryRefund } from './useRetryRefund';

type RefundDueProps = {
  order: AdminOrder;
  canSend: boolean;
};

export default function RefundDue({ order, canSend }: RefundDueProps) {
  const { retryRefund, isSending } = useRetryRefund();
  const refundDue = Number(order.refundDue);
  const refundError = order.payments.find(
    ({ refundStatus }) => refundStatus === 'DUE',
  )?.refundError;

  if (refundDue <= 0) return null;

  return (
    <div
      role="alert"
      className="mt-4 rounded-2xl border border-danger bg-danger/10 p-4"
    >
      <p className="font-bold">{formatAmount(refundDue)} is not refunded yet</p>
      {refundError && (
        <p className="mt-1 text-sm wrap-break-word">{refundError}</p>
      )}
      {canSend ? (
        <button
          type="button"
          disabled={isSending}
          onClick={() => retryRefund(order.id)}
          className={`${primaryButton} mt-3 w-full`}
        >
          {isSending ? 'Sending...' : 'Send refund again'}
        </button>
      ) : (
        <p className="mt-1 text-sm">An admin has to send this refund.</p>
      )}
    </div>
  );
}
