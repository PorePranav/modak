import { useState } from 'react';

import type {
  Customer,
  CustomerMatch,
  CustomerType,
} from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import ContactInputs from './ContactInputs';
import CustomerSearch from './CustomerSearch';
import {
  emptyContact,
  fillCustomer,
  type ChangeOrderForm,
  type OrderFormValues,
} from './orderFormValues';

type RetailCustomerProps = {
  values: OrderFormValues;
  chosen: Customer | null;
  isLocked: boolean;
  type?: CustomerType;
  onChoose: (customer: Customer | null) => void;
  onChange: ChangeOrderForm;
};

const linkClass = 'font-bold text-primary underline-offset-4 hover:underline';

function toContact(lookup: string) {
  if (lookup.includes('@')) return {};
  if (/^\+?[\d\s-]+$/.test(lookup))
    return { contactPhone: lookup.replace(/\D/g, '').slice(-10) };

  return { contactName: lookup };
}

export default function RetailCustomer({
  values,
  chosen,
  isLocked,
  type,
  onChoose,
  onChange,
}: RetailCustomerProps) {
  const [isTyping, setIsTyping] = useState(false);
  const { contactName, contactPhone, account } = values;
  const amountDue = Number(chosen?.amountDue ?? 0);
  const hasContact = contactName !== '' && contactPhone !== '';
  const isCard = hasContact && !isTyping;

  function handleChoose({ customer, account, name, phone }: CustomerMatch) {
    const hasSameNumber = contactPhone !== '' && phone === contactPhone;

    onChange({
      ...emptyContact,
      ...(customer && fillCustomer(customer, values.items)),
      contactName: name ?? '',
      contactPhone: phone ?? '',
      account: (hasSameNumber && values.account) || account,
    });
    onChoose(customer);
    setIsTyping(!name || !phone);
  }

  function handleClear() {
    onChange(emptyContact);
    onChoose(null);
    setIsTyping(false);
  }

  return (
    <>
      {isCard ? (
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3 rounded-2xl bg-background px-4 py-3">
          <div className="min-w-0">
            <p className="font-bold wrap-break-word">{contactName}</p>
            <p className="text-sm text-muted">
              {[contactPhone, chosen?.area].filter(Boolean).join(', ')}
            </p>
            {amountDue > 0 && (
              <p className="font-bold text-danger">
                {formatAmount(amountDue)} still due.
              </p>
            )}
            {chosen?.notes && (
              <p className="wrap-break-word">Note: {chosen.notes}</p>
            )}
          </div>
          {!isLocked && (
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setIsTyping(true)}
                className={linkClass}
              >
                Edit
              </button>
              <button type="button" onClick={handleClear} className={linkClass}>
                Change
              </button>
            </div>
          )}
        </div>
      ) : isTyping ? (
        <>
          <ContactInputs
            values={values}
            type={type}
            onChangeName={(newName) => onChange({ contactName: newName })}
            onChangePhone={(newPhone) => {
              onChange({
                contactPhone: newPhone,
                ...(chosen && { account: null }),
              });
              onChoose(null);
            }}
            onChoose={handleChoose}
          />
          <button
            type="button"
            onClick={handleClear}
            className={`${linkClass} mt-3`}
          >
            Search customers instead
          </button>
        </>
      ) : (
        <CustomerSearch
          type={type}
          onChoose={handleChoose}
          onAddNew={(lookup) => {
            onChange({ ...emptyContact, ...toContact(lookup) });
            onChoose(null);
            setIsTyping(true);
          }}
        />
      )}
      {account && (
        <p className="mt-3 text-sm wrap-break-word text-muted">
          Shows in the website account {account.email}.{' '}
          <button
            type="button"
            onClick={() => onChange({ account: null })}
            className={linkClass}
          >
            Remove
          </button>
        </p>
      )}
    </>
  );
}
