import { useState } from 'react';

import { inputClass, labelClass } from '../../../styles/classes';
import type { CustomerMatch, CustomerType } from '../../../types/adminTypes';
import { useCustomerMatches } from '../customers/useCustomerMatches';
import CustomerMatches from './CustomerMatches';
import type { OrderFormValues } from './orderFormValues';

type ContactInputsProps = {
  values: OrderFormValues;
  type?: CustomerType;
  onChangeName: (contactName: string) => void;
  onChangePhone: (contactPhone: string) => void;
  onChoose: (match: CustomerMatch) => void;
};

const PHONE_LENGTH = 10;

export default function ContactInputs({
  values: { contactName, contactPhone },
  type,
  onChangeName,
  onChangePhone,
  onChoose,
}: ContactInputsProps) {
  const [typedPhone, setTypedPhone] = useState('');
  const { matches } = useCustomerMatches(
    typedPhone.length === PHONE_LENGTH ? typedPhone : '',
    type,
  );
  const listedMatches = matches.filter(
    ({ customer }) => customer?.phone === typedPhone,
  );

  return (
    <div className="mt-4 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contactName" className={labelClass}>
            Name
          </label>
          <input
            type="text"
            id="contactName"
            required
            minLength={2}
            maxLength={200}
            autoComplete="off"
            value={contactName}
            onChange={(e) => onChangeName(e.target.value)}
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
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={PHONE_LENGTH}
            title="10-digit mobile number"
            autoComplete="off"
            value={contactPhone}
            onChange={(e) => {
              setTypedPhone(e.target.value);
              onChangePhone(e.target.value);
            }}
            className={inputClass}
          />
        </div>
      </div>
      {listedMatches.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted">
            This number is already in the customer list. Choose to use it.
          </p>
          <CustomerMatches matches={listedMatches} onChoose={onChoose} />
        </div>
      )}
    </div>
  );
}
