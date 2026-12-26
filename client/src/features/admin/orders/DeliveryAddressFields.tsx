import { useState } from 'react';
import { HiOutlinePencil } from 'react-icons/hi2';

import { labelClass, secondaryButton } from '../../../styles/classes';
import type { SavedAddress, WrittenAddress } from '../../../types/adminTypes';
import ChoiceCard from '../../../ui/ChoiceCard';
import Modal from '../../../ui/Modal';
import { useSavedAddresses } from '../customers/useSavedAddresses';
import AddressModal from './AddressModal';
import type { ChangeOrderForm, OrderFormValues } from './orderFormValues';
import {
  findChosenAddress,
  getPinText,
  toWrittenAddress,
} from './savedAddressValues';

type DeliveryAddressFieldsProps = {
  values: OrderFormValues;
  onChange: ChangeOrderForm;
};

export default function DeliveryAddressFields({
  values,
  onChange,
}: DeliveryAddressFieldsProps) {
  const { contactName, contactPhone, address } = values;
  const { savedAddresses, isLoading } = useSavedAddresses(contactPhone);
  const [edited, setEdited] = useState<SavedAddress | null>(null);
  const chosen = findChosenAddress(savedAddresses, values);
  const unsaved: SavedAddress[] =
    address && !chosen
      ? [
          {
            ...toWrittenAddress(values),
            id: null,
            hasPin: false,
            isWaitingForPin: false,
            distanceFromStore: null,
            deliveryFee: null,
          },
        ]
      : [];
  const choices = [...unsaved, ...savedAddresses];

  function handleSave(newAddress: WrittenAddress) {
    const isSame = findChosenAddress(chosen ? [chosen] : unsaved, newAddress);

    onChange({
      ...newAddress,
      ...(address && !isSame && { isChargeTyped: false }),
    });
  }

  if (!contactName || !contactPhone)
    return (
      <p className="text-muted sm:col-span-2">
        Choose the customer first, then the delivery address.
      </p>
    );

  if (isLoading)
    return <p className="text-muted sm:col-span-2">Loading addresses...</p>;

  return (
    <Modal>
      <div className="space-y-3 sm:col-span-2">
        <fieldset className="space-y-3">
          <legend className={`${labelClass} mb-1.5`}>Delivery address</legend>
          {choices.length === 0 && (
            <p className="text-muted">No address yet. Add one to deliver to.</p>
          )}
          {choices.map((choice) => {
            const written = toWrittenAddress(choice);

            return (
              <ChoiceCard
                key={Object.values(written).join('|')}
                name="deliveryAddress"
                title={choice.address}
                checked={choice === (chosen ?? unsaved[0])}
                onSelect={() => onChange({ ...written, isChargeTyped: false })}
                action={
                  <Modal.Open opens="address">
                    <button
                      type="button"
                      aria-label={`Edit ${choice.address}`}
                      onClick={() => setEdited(choice)}
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-colors hover:text-primary"
                    >
                      <HiOutlinePencil className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </Modal.Open>
                }
              >
                {choice.area} {choice.postalCode}
                <br />
                {getPinText(choice)}
              </ChoiceCard>
            );
          })}
        </fieldset>
        <Modal.Open opens="address">
          <button
            type="button"
            onClick={() => setEdited(null)}
            className={secondaryButton}
          >
            {choices.length === 0 ? 'Add address' : 'Add new address'}
          </button>
        </Modal.Open>
        <Modal.Window
          name="address"
          label="Delivery address"
          closeOnOutsideClick={false}
        >
          <AddressModal
            savedAddress={edited}
            contactName={contactName}
            contactPhone={contactPhone}
            onSave={handleSave}
          />
        </Modal.Window>
      </div>
    </Modal>
  );
}
