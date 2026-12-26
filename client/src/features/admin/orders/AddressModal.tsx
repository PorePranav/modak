import { useState, type FormEvent } from 'react';

import {
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from '../../../styles/classes';
import type { SavedAddress, WrittenAddress } from '../../../types/adminTypes';
import { useSaveAddress } from '../customers/useSaveAddress';
import AskLocation from '../location/AskLocation';
import { toWrittenAddress } from './savedAddressValues';

type AddressModalProps = {
  savedAddress: SavedAddress | null;
  contactName: string;
  contactPhone: string;
  onSave?: (address: WrittenAddress) => void;
  onCloseModal?: () => void;
};

export default function AddressModal({
  savedAddress,
  contactName,
  contactPhone,
  onSave,
  onCloseModal,
}: AddressModalProps) {
  const { saveAddress, isSaving } = useSaveAddress();
  const [askingId, setAskingId] = useState<string | null>(null);
  const [values, setValues] = useState<WrittenAddress>(
    savedAddress
      ? toWrittenAddress(savedAddress)
      : { address: '', area: '', postalCode: '' },
  );

  function save(onSaved: (id: string) => void) {
    const newAddress = {
      address: values.address.trim(),
      area: values.area.trim(),
      postalCode: values.postalCode,
    };

    saveAddress(
      {
        ...newAddress,
        phone: contactPhone,
        replaced: savedAddress && toWrittenAddress(savedAddress),
      },
      {
        onSuccess: ({ id }) => {
          onSave?.(newAddress);
          onSaved(id);
        },
      },
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.stopPropagation();
    save(() => onCloseModal?.());
  }

  if (askingId)
    return (
      <AskLocation
        target={{ addressId: askingId }}
        contactName={contactName}
        contactPhone={contactPhone}
        savedOn="this address, with the distance from the shop"
      />
    );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          {savedAddress ? 'Edit address' : 'Add address'}
        </h2>
        {savedAddress && (
          <p className="text-muted">
            Earlier orders and the customer's website account keep the old
            address. If you change the address, ask for a new pin.
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="address" className={labelClass}>
          Address
        </label>
        <textarea
          id="address"
          required
          rows={2}
          minLength={3}
          maxLength={300}
          value={values.address}
          onChange={(e) => setValues({ ...values, address: e.target.value })}
          className={inputClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="area" className={labelClass}>
            Area
          </label>
          <input
            type="text"
            id="area"
            required
            minLength={2}
            maxLength={50}
            placeholder="Kothrud"
            value={values.area}
            onChange={(e) => setValues({ ...values, area: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="postalCode" className={labelClass}>
            PIN code (optional)
          </label>
          <input
            type="text"
            id="postalCode"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            title="6-digit PIN code"
            value={values.postalCode}
            onChange={(e) =>
              setValues({ ...values, postalCode: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {isSaving ? 'Saving...' : 'Save address'}
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={(e) => {
            if (e.currentTarget.form?.reportValidity()) save(setAskingId);
          }}
          className={secondaryButton}
        >
          {savedAddress?.hasPin
            ? 'Save and update pin'
            : 'Save and ask for location'}
        </button>
      </div>
      <p className="text-sm text-muted">
        Asking for the location gives you a WhatsApp message with a link. The
        customer marks the place on a map, and the delivery charge is worked out
        from it.
      </p>
    </form>
  );
}
