import { useState, type FormEvent, type ReactNode } from 'react';
import toast from 'react-hot-toast';

import { cardClass, primaryButton } from '../../../styles/classes';
import type { Customer } from '../../../types/adminTypes';
import ChipGroup from '../../../ui/ChipGroup';
import { useAllProducts } from '../../products/useAllProducts';
import { useStore } from '../../store/useStore';
import { staffOrderSources } from './adminOrderUi';
import CustomerFields from './CustomerFields';
import FulfilmentFields from './FulfilmentFields';
import ItemFields from './ItemFields';
import {
  getDateWarnings,
  type ChangeOrderForm,
  type OrderFormValues,
} from './orderFormValues';
import TotalFields from './TotalFields';

type OrderFormProps = {
  values: OrderFormValues;
  savedValues?: OrderFormValues;
  onChange: ChangeOrderForm;
  onSubmit: () => void;
  isSaving: boolean;
  isTypeFixed?: boolean;
  lockedCustomer?: Customer;
  submitLabel: string;
  children?: ReactNode;
};

export default function OrderForm({
  values,
  savedValues,
  onChange,
  onSubmit,
  isSaving,
  isTypeFixed = false,
  lockedCustomer,
  submitLabel,
  children,
}: OrderFormProps) {
  const { products, isPending } = useAllProducts('');
  const { store } = useStore();
  const isWholesale = values.customerType === 'WHOLESALE';
  const [savedItems] = useState(savedValues?.items ?? []);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (isWholesale && !values.customer) {
      toast.error('Choose a wholesale customer from the list');
      return;
    }

    if (values.items.length === 0) {
      toast.error('Add at least one product');
      return;
    }

    onSubmit();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-4 xl:grid-cols-[1.5fr_1fr]"
    >
      <div className="min-w-0 space-y-4">
        <section className={`${cardClass} p-5 sm:p-6`}>
          <h2 className="mb-4 text-lg font-extrabold">Order from</h2>
          <ChipGroup
            label="Order from"
            value={values.source}
            options={staffOrderSources}
            onChange={(source) => onChange({ source })}
          />
        </section>
        <CustomerFields
          values={values}
          isTypeFixed={isTypeFixed}
          lockedCustomer={lockedCustomer}
          onChange={onChange}
        />
        <ItemFields
          items={values.items}
          savedItems={savedItems}
          products={products}
          isLoading={isPending}
          customer={values.customer}
          onChange={(items) => onChange({ items })}
        />
        <FulfilmentFields
          values={values}
          savedDate={savedValues?.requestedDate}
          warnings={getDateWarnings(values, products, store)}
          onChange={onChange}
        />
      </div>
      <div className="min-w-0 space-y-4 xl:sticky xl:top-20">
        <TotalFields values={values} onChange={onChange} />
        {children}
        <button
          type="submit"
          disabled={isSaving}
          className={`${primaryButton} w-full`}
        >
          {isSaving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
