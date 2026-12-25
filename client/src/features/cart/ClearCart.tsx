import ConfirmDelete from '../../ui/ConfirmDelete';
import Modal from '../../ui/Modal';
import { useClearCart } from './useClearCart';

export default function ClearCart() {
  const { clearCart, isClearing } = useClearCart();

  return (
    <Modal>
      <Modal.Open opens="clear-cart">
        <button
          type="button"
          className="py-2 font-bold text-primary underline-offset-4 hover:underline"
        >
          Clear cart
        </button>
      </Modal.Open>
      <Modal.Window name="clear-cart" label="Clear your cart">
        <ConfirmDelete
          resourceName="your cart"
          action="Clear"
          pendingAction="Clearing"
          disabled={isClearing}
          onDeleteHandler={(onDone) =>
            clearCart(undefined, { onSuccess: onDone })
          }
        />
      </Modal.Window>
    </Modal>
  );
}
