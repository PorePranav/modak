import { primaryButton, secondaryButton } from '../../../styles/classes';
import type { AdminOrderDetails } from '../../../types/adminTypes';
import type { OrderStatus } from '../../../types/types';
import { formatAmount } from '../../../utils/currency';
import { statusLabels } from '../../orders/orderUi';
import { isLeavingShop, isStaffOrder } from './adminOrderUi';

type ConfirmStatusProps = {
  order: AdminOrderDetails;
  status: OrderStatus;
  onConfirm: (onDone?: () => void) => void;
  onCloseModal?: () => void;
  disabled: boolean;
};

export default function ConfirmStatus({
  order,
  status,
  onConfirm,
  onCloseModal,
  disabled,
}: ConfirmStatusProps) {
  const isStaff = isStaffOrder(order);
  const balanceDue = Number(order.balanceDue);
  const isLeaving = isLeavingShop(status);
  const isCompleting = status === 'PICKED_UP' || status === 'DELIVERED';

  return (
    <div className="space-y-6">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Change to "{statusLabels[status]}"?
        </h2>
        {status === 'REFUNDED' && (
          <p>
            This only records the refund. Send the money back from the Razorpay
            dashboard first.
          </p>
        )}
        {isStaff && balanceDue > 0 && (isLeaving || isCompleting) && (
          <p className="font-bold text-danger">
            {formatAmount(balanceDue)} is still due on this order.
          </p>
        )}
        {isCompleting ? (
          <p>
            After this, the order is read only.
            {isStaff &&
              balanceDue > 0 &&
              ' You can still record the money that is due.'}
          </p>
        ) : (
          isStaff &&
          isLeaving && (
            <p>
              After this, the order and its invoice cannot be edited and only an
              admin can cancel the order.
            </p>
          )
        )}
        <p className="text-muted">
          {!isStaff && 'The customer sees the new status. '}
          You cannot change it back.
        </p>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={onCloseModal}
          className={secondaryButton}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onConfirm(onCloseModal)}
          className={primaryButton}
        >
          {disabled ? 'Saving...' : 'Yes, change it'}
        </button>
      </div>
    </div>
  );
}
