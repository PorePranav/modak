import { secondaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import ConfirmDelete from '../../../ui/ConfirmDelete';
import Modal from '../../../ui/Modal';
import ShipmentForm from './ShipmentForm';
import { useRemoveShipment } from './useRemoveShipment';

type ShipmentActionsProps = {
  order: AdminOrder;
};

export default function ShipmentActions({ order }: ShipmentActionsProps) {
  const { removeShipment, isRemoving } = useRemoveShipment();

  if (!order.canEditShipment) return null;

  return (
    <Modal>
      <Modal.Open opens="shipment">
        <button type="button" className={secondaryButton}>
          {order.manualShipment ? 'Edit details' : 'Add shipment details'}
        </button>
      </Modal.Open>
      <Modal.Window
        name="shipment"
        label="Shipment details"
        closeOnOutsideClick={false}
      >
        <ShipmentForm order={order} />
      </Modal.Window>
      {order.manualShipment && (
        <>
          <Modal.Open opens="removeShipment">
            <button type="button" className={secondaryButton}>
              Remove
            </button>
          </Modal.Open>
          <Modal.Window name="removeShipment" label="Remove shipment details">
            <ConfirmDelete
              resourceName="shipment details"
              action="Remove"
              pendingAction="Removing"
              disabled={isRemoving}
              onDeleteHandler={(onDone) =>
                removeShipment(order.id, { onSettled: onDone })
              }
            />
          </Modal.Window>
        </>
      )}
    </Modal>
  );
}
