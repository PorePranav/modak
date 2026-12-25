import { useId } from 'react';

import { inputClass, labelClass } from '../../../styles/classes';
import type { ProductUnit } from '../../../types/types';
import type { OptionValues } from './productForm';

type OptionFieldsProps = {
  values: OptionValues;
  onChange: (values: OptionValues) => void;
};

export default function OptionFields({ values, onChange }: OptionFieldsProps) {
  const id = useId();

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <div className="space-y-1.5">
        <label htmlFor={`${id}-label`} className={labelClass}>
          Size name
        </label>
        <input
          type="text"
          id={`${id}-label`}
          required
          maxLength={50}
          placeholder="Box of 6"
          value={values.label}
          onChange={(e) => onChange({ ...values, label: e.target.value })}
          className={inputClass}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${id}-amount`} className={labelClass}>
          Amount
        </label>
        <input
          type="number"
          id={`${id}-amount`}
          required
          min={1}
          step={1}
          value={values.amount}
          onChange={(e) => onChange({ ...values, amount: e.target.value })}
          className={inputClass}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${id}-unit`} className={labelClass}>
          Unit
        </label>
        <select
          id={`${id}-unit`}
          value={values.unit}
          onChange={(e) =>
            onChange({ ...values, unit: e.target.value as ProductUnit })
          }
          className={inputClass}
        >
          <option value="PIECE">Pieces</option>
          <option value="GRAM">Grams</option>
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${id}-price`} className={labelClass}>
          Price with GST (₹)
        </label>
        <input
          type="number"
          id={`${id}-price`}
          required
          min={0.01}
          step={0.01}
          value={values.price}
          onChange={(e) => onChange({ ...values, price: e.target.value })}
          className={inputClass}
        />
      </div>
      <div className="col-span-2 space-y-1.5 md:col-span-4">
        <label htmlFor={`${id}-tallyName`} className={labelClass}>
          Tally item name (optional, customers do not see it)
        </label>
        <input
          type="text"
          id={`${id}-tallyName`}
          maxLength={100}
          value={values.tallyName}
          onChange={(e) => onChange({ ...values, tallyName: e.target.value })}
          className={inputClass}
        />
      </div>
    </div>
  );
}
