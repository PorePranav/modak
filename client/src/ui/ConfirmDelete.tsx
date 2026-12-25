import { secondaryButton } from '../styles/classes';

type ConfirmDeleteProps = {
  resourceName: string;
  onDeleteHandler: (onDone?: () => void) => void;
  onCloseModal?: () => void;
  disabled?: boolean;
  action?: string;
  pendingAction?: string;
};

export default function ConfirmDelete({
  resourceName,
  onDeleteHandler,
  onCloseModal,
  disabled = false,
  action = 'Delete',
  pendingAction = 'Deleting',
}: ConfirmDeleteProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          {action} {resourceName}?
        </h2>
        <p className="text-muted">This cannot be undone.</p>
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
          onClick={() => onDeleteHandler(onCloseModal)}
          className="rounded-2xl bg-danger px-5 py-3 font-bold text-text transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {disabled ? `${pendingAction}...` : action}
        </button>
      </div>
    </div>
  );
}
