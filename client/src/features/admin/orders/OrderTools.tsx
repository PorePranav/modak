import { HiOutlinePencilSquare, HiOutlineXCircle } from 'react-icons/hi2';
import { Link } from 'react-router-dom';

import { secondaryButton } from '../../../styles/classes';
import type { AdminOrderDetails } from '../../../types/adminTypes';
import Modal from '../../../ui/Modal';
import DispatchDownloads from '../dispatch/DispatchDownloads';
import { isStaffOrder } from './adminOrderUi';
import CancelOrderForm from './CancelOrderForm';

type OrderToolsProps = {
  order: AdminOrderDetails;
};

export default function OrderTools({ order }: OrderToolsProps) {
  const { id, canEdit, canCancel, status } = order;
  const canPrint = !['PENDING', 'CANCELLED', 'REFUNDED'].includes(status);

  if (!canEdit && !canCancel && !canPrint) return null;

  return (
    <div className="mb-4 flex flex-wrap gap-3">
      {canEdit && (
        <Link
          viewTransition
          to={`/admin/orders/${id}/edit`}
          className={secondaryButton}
        >
          <HiOutlinePencilSquare className="h-5 w-5" aria-hidden="true" />
          Edit
        </Link>
      )}
      {canPrint && <DispatchDownloads orders={[order]} />}
      {canCancel && (
        <Modal>
          <Modal.Open opens="cancel">
            <button type="button" className={secondaryButton}>
              <HiOutlineXCircle className="h-5 w-5" aria-hidden="true" />
              {isStaffOrder(order) ? 'Cancel order' : 'Cancel and refund'}
            </button>
          </Modal.Open>
          <Modal.Window
            name="cancel"
            label="Cancel order"
            closeOnOutsideClick={false}
          >
            <CancelOrderForm order={order} />
          </Modal.Window>
        </Modal>
      )}
    </div>
  );
}
