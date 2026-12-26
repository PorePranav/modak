import { useState, type FormEvent } from 'react';

import { inputClass, labelClass, primaryButton } from '../../../styles/classes';
import { useSaveLocation } from './useSaveLocation';

type PasteLocationFormProps = {
  orderId: string;
  onCloseModal?: () => void;
};

export default function PasteLocationForm({
  orderId,
  onCloseModal,
}: PasteLocationFormProps) {
  const [location, setLocation] = useState('');
  const { saveLocation, isSaving } = useSaveLocation();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    saveLocation({ orderId, location }, { onSuccess: onCloseModal });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Paste location
        </h2>
        <p className="text-muted">
          If the customer shared their location on WhatsApp, open it in Google
          Maps, copy the link and paste it here. Numbers like 18.507400,
          73.807700 also work.
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="pastedLocation" className={labelClass}>
          Google Maps link or numbers
        </label>
        <input
          type="text"
          id="pastedLocation"
          required
          maxLength={2000}
          autoComplete="off"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isSaving}
        className={`${primaryButton} w-full`}
      >
        {isSaving ? 'Saving...' : 'Save location'}
      </button>
    </form>
  );
}
