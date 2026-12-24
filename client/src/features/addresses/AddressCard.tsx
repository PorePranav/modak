import { cardClass } from '../../styles/classes';
import type { Address } from '../../types/types';
import ConfirmDelete from '../../ui/ConfirmDelete';
import Modal from '../../ui/Modal';
import AddressForm from './AddressForm';
import { formatAddress } from './addressUi';
import { useDeleteAddress } from './useDeleteAddress';

type AddressCardProps = {
  address: Address;
};

const actionClass =
  'py-2 font-bold text-primary underline-offset-4 hover:underline';

export default function AddressCard({ address }: AddressCardProps) {
  const { deleteAddress, isDeleting } = useDeleteAddress();

  return (
    <li className={`${cardClass} flex flex-col p-5`}>
      <h2 className="font-extrabold">{address.fullName}</h2>
      <p className="mt-1 flex-1 wrap-break-word">{formatAddress(address)}</p>
      <p className="mt-2 text-sm text-muted">
        {address.phoneNumber}, {Number(address.distanceFromStore).toFixed(1)} km
        from our outlet
      </p>

      <Modal>
        <div className="mt-3 flex gap-6">
          <Modal.Open opens="edit-address">
            <button type="button" className={actionClass}>
              Edit
            </button>
          </Modal.Open>
          <Modal.Open opens="delete-address">
            <button type="button" className={actionClass}>
              Delete
            </button>
          </Modal.Open>
        </div>

        <Modal.Window
          name="edit-address"
          label="Edit address"
          closeOnOutsideClick={false}
        >
          <AddressForm address={address} />
        </Modal.Window>
        <Modal.Window name="delete-address" label="Delete address">
          <ConfirmDelete
            resourceName="address"
            disabled={isDeleting}
            onDeleteHandler={(onDone) =>
              deleteAddress(address.id, { onSuccess: onDone })
            }
          />
        </Modal.Window>
      </Modal>
    </li>
  );
}
