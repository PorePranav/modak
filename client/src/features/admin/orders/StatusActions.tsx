import { Fragment } from 'react';

import { primaryButton, secondaryButton } from '../../../styles/classes';
import type { AdminOrderDetails } from '../../../types/adminTypes';
import Modal from '../../../ui/Modal';
import { statusActions } from './adminOrderUi';
import ConfirmStatus from './ConfirmStatus';
import { useUpdateOrderStatus } from './useUpdateOrderStatus';

type StatusActionsProps = {
  order: AdminOrderDetails;
};

export default function StatusActions({ order }: StatusActionsProps) {
  const { updateOrderStatus, isUpdating } = useUpdateOrderStatus();

  if (order.nextStatuses.length === 0) return null;

  return (
    <Modal>
      <div className="mb-4 flex flex-wrap gap-3">
        {order.nextStatuses.map((status) => (
          <Fragment key={status}>
            <Modal.Open opens={status}>
              <button
                type="button"
                className={
                  status === 'REFUNDED' ? secondaryButton : primaryButton
                }
              >
                {statusActions[status]}
              </button>
            </Modal.Open>
            <Modal.Window name={status} label="Change order status">
              <ConfirmStatus
                order={order}
                status={status}
                disabled={isUpdating}
                onConfirm={(onDone) =>
                  updateOrderStatus(
                    { orderId: order.id, status },
                    { onSettled: onDone },
                  )
                }
              />
            </Modal.Window>
          </Fragment>
        ))}
      </div>
    </Modal>
  );
}
