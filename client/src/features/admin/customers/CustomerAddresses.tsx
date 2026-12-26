import { useState } from 'react';
import { HiOutlinePencil } from 'react-icons/hi2';

import { cardClass, secondaryButton } from '../../../styles/classes';
import type { Customer, SavedAddress } from '../../../types/adminTypes';
import Modal from '../../../ui/Modal';
import AddressModal from '../orders/AddressModal';
import { getPinText } from '../orders/savedAddressValues';
import { useSavedAddresses } from './useSavedAddresses';

type CustomerAddressesProps = {
  customer: Customer;
};

export default function CustomerAddresses({
  customer: { name, phone },
}: CustomerAddressesProps) {
  const { savedAddresses, isLoading, error } = useSavedAddresses(phone);
  const [edited, setEdited] = useState<SavedAddress | null>(null);

  return (
    <Modal>
      <section className={`${cardClass} p-5 sm:p-6`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">Delivery addresses</h2>
          <Modal.Open opens="address">
            <button
              type="button"
              onClick={() => setEdited(null)}
              className={secondaryButton}
            >
              Add address
            </button>
          </Modal.Open>
        </div>
        {isLoading ? (
          <p className="text-muted">Loading addresses...</p>
        ) : error ? (
          <p className="font-bold text-danger">{error.message}</p>
        ) : savedAddresses.length === 0 ? (
          <p className="text-muted">No address yet.</p>
        ) : (
          <ul className="space-y-3">
            {savedAddresses.map((savedAddress) => {
              const { address, area, postalCode } = savedAddress;

              return (
                <li
                  key={[address, area, postalCode].join('|')}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border py-3 pr-2 pl-4"
                >
                  <div className="min-w-0">
                    <p className="font-bold wrap-break-word">{address}</p>
                    <p className="text-sm text-muted">
                      {area} {postalCode}
                    </p>
                    <p className="text-sm text-muted">
                      {getPinText(savedAddress)}
                    </p>
                  </div>
                  <Modal.Open opens="address">
                    <button
                      type="button"
                      aria-label={`Edit ${address}`}
                      onClick={() => setEdited(savedAddress)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:text-primary"
                    >
                      <HiOutlinePencil className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </Modal.Open>
                </li>
              );
            })}
          </ul>
        )}
        <Modal.Window
          name="address"
          label="Delivery address"
          closeOnOutsideClick={false}
        >
          <AddressModal
            savedAddress={edited}
            contactName={name}
            contactPhone={phone}
          />
        </Modal.Window>
      </section>
    </Modal>
  );
}
