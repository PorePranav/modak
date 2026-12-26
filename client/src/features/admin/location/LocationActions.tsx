import { primaryButton, secondaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import Modal from '../../../ui/Modal';
import AskLocation from './AskLocation';
import PasteLocationForm from './PasteLocationForm';

type LocationActionsProps = {
  order: AdminOrder;
};

export default function LocationActions({ order }: LocationActionsProps) {
  return (
    <div className="flex flex-wrap gap-3 pt-3 print:hidden">
      <Modal>
        <Modal.Open opens="askLocation">
          <button type="button" className={primaryButton}>
            Ask for location
          </button>
        </Modal.Open>
        <Modal.Window name="askLocation" label="Ask for location">
          <AskLocation
            target={{ orderId: order.id }}
            contactName={order.contactName}
            contactPhone={order.contactPhone}
            savedOn="this order"
          />
        </Modal.Window>
        <Modal.Open opens="pasteLocation">
          <button type="button" className={secondaryButton}>
            Paste location
          </button>
        </Modal.Open>
        <Modal.Window
          name="pasteLocation"
          label="Paste location"
          closeOnOutsideClick={false}
        >
          <PasteLocationForm orderId={order.id} />
        </Modal.Window>
      </Modal>
    </div>
  );
}
