import type { AdminPayment } from '../../../types/adminTypes';
import ConfirmDelete from '../../../ui/ConfirmDelete';
import Modal from '../../../ui/Modal';
import { formatAmount } from '../../../utils/currency';
import {
  formatDate,
  formatDateTime,
  getTodayInIndia,
} from '../../../utils/dates';
import { paymentMethodLabels } from './adminOrderUi';
import { useRemovePayment } from './useRemovePayment';

type PaymentRowProps = {
  orderId: string;
  payment: AdminPayment;
  canRemove: boolean;
};

function getTitle({ status, amount }: AdminPayment) {
  if (status === 'FAILED') return 'Failed attempt';
  if (status === 'CANCELLED') return 'Removed';
  return Number(amount) < 0 ? 'Returned' : 'Paid';
}

export default function PaymentRow({
  orderId,
  payment,
  canRemove,
}: PaymentRowProps) {
  const { removePayment, isRemoving } = useRemovePayment();
  const { id, method, amount, paymentTime, reference, recordedBy } = payment;
  const isRazorpay = method === 'RAZORPAY';
  const formattedAmount = formatAmount(Math.abs(Number(amount)));

  return (
    <li>
      <p className="flex justify-between gap-4 font-bold">
        {getTitle(payment)}
        <span
          className={`tabular-nums ${payment.status === 'SUCCESS' ? '' : 'line-through'}`}
        >
          {formattedAmount}
        </span>
      </p>
      <p className="text-sm text-muted">
        {paymentMethodLabels[method]},{' '}
        {isRazorpay && !recordedBy
          ? formatDateTime(paymentTime)
          : formatDate(getTodayInIndia(new Date(paymentTime)))}
        {recordedBy && `, entered by ${recordedBy.name}`}
      </p>
      {payment.cancelledBy && (
        <p className="text-sm text-muted">
          Removed by {payment.cancelledBy.name}
        </p>
      )}
      {(payment.razorpayPaymentId ?? reference) && (
        <p className="text-sm break-all text-muted">
          {isRazorpay ? 'Razorpay' : 'Transaction'} ID:{' '}
          {payment.razorpayPaymentId ?? reference}
        </p>
      )}
      {canRemove && payment.status === 'SUCCESS' && !isRazorpay && (
        <Modal>
          <Modal.Open opens="remove">
            <button
              type="button"
              className="mt-1 text-sm font-bold text-primary underline-offset-4 hover:underline"
            >
              Remove, entered by mistake
            </button>
          </Modal.Open>
          <Modal.Window name="remove" label="Remove payment">
            <ConfirmDelete
              resourceName={`the payment of ${formattedAmount}`}
              action="Remove"
              pendingAction="Removing"
              disabled={isRemoving}
              onDeleteHandler={(onDone) =>
                removePayment({ orderId, paymentId: id }, { onSettled: onDone })
              }
            />
          </Modal.Window>
        </Modal>
      )}
    </li>
  );
}
