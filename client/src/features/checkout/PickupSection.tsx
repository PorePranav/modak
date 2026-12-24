import type { ChangeEvent } from 'react';

import { inputClass, labelClass } from '../../styles/classes';
import { STORE_ADDRESS, STORE_MAP_URL } from '../../utils/store';
import StoreHours from '../store/StoreHours';
import CheckoutSection from './CheckoutSection';

export type PickupContact = {
  contactName: string;
  contactPhone: string;
};

type PickupSectionProps = {
  contact: PickupContact;
  onChange: (contact: PickupContact) => void;
};

export default function PickupSection({
  contact,
  onChange,
}: PickupSectionProps) {
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    onChange({ ...contact, [e.target.id]: e.target.value });
  }

  return (
    <CheckoutSection title="Who is picking up?">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contactName" className={labelClass}>
            Name
          </label>
          <input
            type="text"
            id="contactName"
            autoComplete="name"
            required
            minLength={2}
            maxLength={200}
            value={contact.contactName}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="contactPhone" className={labelClass}>
            Mobile number
          </label>
          <input
            type="tel"
            id="contactPhone"
            autoComplete="tel-national"
            inputMode="numeric"
            required
            pattern="[6-9][0-9]{9}"
            title="Enter a 10-digit mobile number"
            maxLength={10}
            value={contact.contactPhone}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>
      <p className="mt-4 text-muted">
        {STORE_ADDRESS}. <StoreHours />
      </p>
      <a
        href={STORE_MAP_URL}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-block font-bold text-primary underline-offset-4 hover:underline"
      >
        See the outlet on Google Maps
      </a>
    </CheckoutSection>
  );
}
