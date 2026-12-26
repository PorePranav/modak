import { primaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import Modal from '../../../ui/Modal';
import BookRiderForm from './BookRiderForm';

type BookRiderProps = {
  order: AdminOrder;
};

export default function BookRider({ order }: BookRiderProps) {
  if (!order.canBookRider) return null;

  return (
    <Modal>
      <Modal.Open opens="rider">
        <button type="button" className={`${primaryButton} print:hidden`}>
          Book rider
        </button>
      </Modal.Open>
      <Modal.Window name="rider" label="Book rider" closeOnOutsideClick={false}>
        <BookRiderForm order={order} />
      </Modal.Window>
    </Modal>
  );
}
