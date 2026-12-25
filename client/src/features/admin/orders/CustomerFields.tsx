import { useState } from 'react';

import useDebounce from '../../../hooks/useDebounce';
import { cardClass, inputClass, labelClass } from '../../../styles/classes';
import type { Customer, CustomerType } from '../../../types/adminTypes';
import ChipGroup from '../../../ui/ChipGroup';
import { formatAmount } from '../../../utils/currency';
import { customerTypeLabels, customerTypes } from '../customers/customerUi';
import { useCustomers } from '../customers/useCustomers';
import WholesaleBadge from '../customers/WholesaleBadge';
import {
  fillCustomer,
  setItemDiscounts,
  type ChangeOrderForm,
  type OrderFormValues,
} from './orderFormValues';
import WholesaleCustomerPicker from './WholesaleCustomerPicker';

type CustomerFieldsProps = {
  values: OrderFormValues;
  isTypeFixed: boolean;
  lockedCustomer?: Customer;
  onChange: ChangeOrderForm;
};

const MIN_SEARCH_LENGTH = 3;
const MAX_MATCHES = 5;

export default function CustomerFields({
  values,
  isTypeFixed,
  lockedCustomer,
  onChange,
}: CustomerFieldsProps) {
  const [lookup, setLookup] = useState('');
  const [chosen, setChosen] = useState(lockedCustomer ?? null);
  const search = useDebounce(lookup.trim());
  const canSearch =
    lookup.trim().length >= MIN_SEARCH_LENGTH &&
    search.length >= MIN_SEARCH_LENGTH;
  const { customers } = useCustomers(
    { page: 1, limit: MAX_MATCHES, search },
    canSearch,
  );
  const isLocked = lockedCustomer !== undefined;
  const isWholesale = values.customerType === 'WHOLESALE';
  const matches = canSearch
    ? customers.filter(({ type }) => !isTypeFixed || type === 'RETAIL')
    : [];

  function handleType(newValues: Partial<OrderFormValues>, newLookup: string) {
    onChange(newValues);
    setLookup(newLookup);
    if ('contactPhone' in newValues) setChosen(null);
  }

  function handleChoose(customer: Customer) {
    onChange(fillCustomer(customer, values.items));
    setLookup('');
    setChosen(customer);
  }

  function handleChangeType(customerType: CustomerType) {
    if (customerType === values.customerType) return;

    onChange(
      customerType === 'WHOLESALE'
        ? {
            customerType,
            discount: '',
            items: setItemDiscounts(values.items, ''),
            contactName: '',
            contactPhone: '',
          }
        : { customerType, customer: null },
    );
    setLookup('');
    setChosen(null);
  }

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="mb-4 text-lg font-extrabold">Customer</h2>
      {isLocked ? (
        <p className="text-muted">
          {customerTypeLabels[values.customerType]} customer
        </p>
      ) : isTypeFixed ? (
        <p className="text-muted">
          {isWholesale ? 'Wholesale' : 'Retail'} order. This cannot change
          because the order has an invoice.
        </p>
      ) : (
        <ChipGroup
          label="Customer type"
          value={values.customerType}
          options={customerTypes}
          onChange={handleChangeType}
        />
      )}
      {isWholesale ? (
        <WholesaleCustomerPicker
          customer={values.customer}
          isLocked={isLocked}
          initialSearch={values.contactPhone}
          onChoose={handleChoose}
          onClear={() =>
            onChange({
              customer: null,
              contactName: '',
              contactPhone: '',
              items: setItemDiscounts(values.items, ''),
            })
          }
        />
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="contactName" className={labelClass}>
              Name
            </label>
            <input
              type="text"
              id="contactName"
              required
              disabled={isLocked}
              minLength={2}
              maxLength={200}
              autoComplete="off"
              value={values.contactName}
              onChange={(e) =>
                handleType(
                  { contactName: e.target.value },
                  chosen ? '' : e.target.value,
                )
              }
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
              disabled={isLocked}
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              title="10-digit mobile number"
              autoComplete="off"
              value={values.contactPhone}
              onChange={(e) =>
                handleType({ contactPhone: e.target.value }, e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
      )}

      {!isWholesale && matches.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-semibold text-muted">
            Already in the customer list. Choose to fill in the details.
          </p>
          <ul className="mt-2 divide-y divide-border rounded-2xl border border-border">
            {matches.map((customer) => (
              <li key={customer.id}>
                <button
                  type="button"
                  onClick={() => handleChoose(customer)}
                  className="w-full px-4 py-3 text-left transition-colors hover:bg-background"
                >
                  <span className="font-bold">{customer.name}</span>{' '}
                  <WholesaleBadge type={customer.type} />
                  <span className="block text-sm text-muted">
                    {[customer.phone, customer.area].filter(Boolean).join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {chosen && (
        <div className="mt-4 rounded-2xl bg-background px-4 py-3">
          <p>
            {chosen.orderCount} {chosen.orderCount === 1 ? 'order' : 'orders'}{' '}
            so far.{' '}
            {Number(chosen.amountDue) > 0 && (
              <span className="font-bold text-danger">
                {formatAmount(chosen.amountDue)} still due.
              </span>
            )}
          </p>
          {chosen.notes && (
            <p className="wrap-break-word">Note: {chosen.notes}</p>
          )}
        </div>
      )}
    </section>
  );
}
