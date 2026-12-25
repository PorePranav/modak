import { secondaryButton } from '../../../styles/classes';
import type { Operator } from '../../../types/adminTypes';
import Modal from '../../../ui/Modal';
import ResetPasswordForm from './ResetPasswordForm';
import { useUpdateOperator } from './useUpdateOperator';

type OperatorRowProps = {
  operator: Operator;
};

export default function OperatorRow({ operator }: OperatorRowProps) {
  const { id, name, email, isActive } = operator;
  const { updateOperator, isUpdating } = useUpdateOperator();

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="font-bold wrap-break-word">{name}</p>
        <p className="text-sm break-all text-muted">{email}</p>
        {!isActive && (
          <p className="text-sm font-bold text-danger">
            Disabled, cannot log in
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <Modal>
          <Modal.Open opens="password">
            <button type="button" className={secondaryButton}>
              Reset password
            </button>
          </Modal.Open>
          <Modal.Window name="password" label={`Reset password for ${name}`}>
            <ResetPasswordForm operator={operator} />
          </Modal.Window>
        </Modal>
        <button
          type="button"
          disabled={isUpdating}
          aria-label={`${isActive ? 'Disable' : 'Enable'} ${name}`}
          onClick={() =>
            updateOperator({
              operatorId: id,
              newOperatorData: { isActive: !isActive },
            })
          }
          className={secondaryButton}
        >
          {isActive ? 'Disable' : 'Enable'}
        </button>
      </div>
    </li>
  );
}
