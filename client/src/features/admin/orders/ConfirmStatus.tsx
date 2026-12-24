import { primaryButton, secondaryButton } from '../../../styles/classes';
import type { OrderStatus } from '../../../types/types';
import { statusLabels } from '../../orders/orderUi';

type ConfirmStatusProps = {
  status: OrderStatus;
  onConfirm: (onDone?: () => void) => void;
  onCloseModal?: () => void;
  disabled: boolean;
};

export default function ConfirmStatus({
  status,
  onConfirm,
  onCloseModal,
  disabled,
}: ConfirmStatusProps) {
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
        <p className="text-muted">
          The customer sees the new status. You cannot change it back.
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
