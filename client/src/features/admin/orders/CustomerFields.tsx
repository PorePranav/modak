import { useState } from 'react';

import { cardClass } from '../../../styles/classes';
import type { Customer, CustomerType } from '../../../types/adminTypes';
import ChipGroup from '../../../ui/ChipGroup';
import { formatAmount } from '../../../utils/currency';
import { customerTypeLabels, customerTypes } from '../customers/customerUi';
import {
  emptyContact,
  fillCustomer,
  setItemDiscounts,
  type ChangeOrderForm,
  type OrderFormValues,
} from './orderFormValues';
import RetailCustomer from './RetailCustomer';
import WholesaleCustomerPicker from './WholesaleCustomerPicker';

type CustomerFieldsProps = {
  values: OrderFormValues;
  isTypeFixed: boolean;
  lockedCustomer?: Customer;
  onChange: ChangeOrderForm;
};

export default function CustomerFields({
  values,
  isTypeFixed,
  lockedCustomer,
  onChange,
}: CustomerFieldsProps) {
  const [chosen, setChosen] = useState(lockedCustomer ?? null);
  const amountDue = Number(chosen?.amountDue ?? 0);
  const isLocked = lockedCustomer !== undefined;
  const isWholesale = values.customerType === 'WHOLESALE';

  function handleChangeType(customerType: CustomerType) {
    if (customerType === values.customerType) return;

    onChange({
      ...emptyContact,
      customerType,
      ...(customerType === 'WHOLESALE' && {
        discount: '',
        items: setItemDiscounts(values.items, ''),
      }),
    });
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
        <>
          <WholesaleCustomerPicker
            customer={values.customer}
            isLocked={isLocked}
            initialSearch={values.contactPhone}
            onChoose={(customer) => {
              onChange(fillCustomer(customer, values.items));
              setChosen(customer);
            }}
            onClear={() => {
              onChange({
                ...emptyContact,
                items: setItemDiscounts(values.items, ''),
              });
              setChosen(null);
            }}
          />
          {amountDue > 0 && (
            <p className="mt-3 font-bold text-danger">
              {formatAmount(amountDue)} still due.
            </p>
          )}
        </>
      ) : (
        <RetailCustomer
          values={values}
          chosen={chosen}
          isLocked={isLocked}
          type={isTypeFixed ? 'RETAIL' : undefined}
          onChoose={setChosen}
          onChange={onChange}
        />
      )}
    </section>
  );
}
