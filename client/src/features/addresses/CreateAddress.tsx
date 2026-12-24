import { HiPlus } from 'react-icons/hi2';

import { secondaryButton } from '../../styles/classes';
import type { Address } from '../../types/types';
import Modal from '../../ui/Modal';
import AddressForm from './AddressForm';

type CreateAddressProps = {
  onSaved?: (address: Address) => void;
};

export default function CreateAddress({ onSaved }: CreateAddressProps) {
  return (
    <Modal>
      <Modal.Open opens="create-address">
        <button type="button" className={secondaryButton}>
          <HiPlus className="h-5 w-5" aria-hidden="true" />
          Add an address
        </button>
      </Modal.Open>

      <Modal.Window
        name="create-address"
        label="Add an address"
        closeOnOutsideClick={false}
      >
        <AddressForm onSaved={onSaved} />
      </Modal.Window>
    </Modal>
  );
}
