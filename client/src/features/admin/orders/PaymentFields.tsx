import { useId } from 'react';

import { inputClass, labelClass } from '../../../styles/classes';
import ChipGroup from '../../../ui/ChipGroup';
import { staffPaymentMethods } from './adminOrderUi';
import type { PaymentValues } from './orderFormValues';

type PaymentFieldsProps = {
  values: PaymentValues;
  max: number;
  onChange: (values: PaymentValues) => void;
};

export default function PaymentFields({
  values,
  max,
  onChange,
}: PaymentFieldsProps) {
  const id = useId();
  const { amount, method, reference } = values;

  return (
    <div className="space-y-4">
      <ChipGroup
        label="Payment method"
        value={method}
        options={staffPaymentMethods}
        onChange={(newMethod) => onChange({ ...values, method: newMethod })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${id}-amount`} className={labelClass}>
            Amount (₹)
          </label>
          <input
            type="number"
            id={`${id}-amount`}
            required
            min={0.01}
            max={max}
            step={0.01}
            value={amount}
            onChange={(e) => onChange({ ...values, amount: e.target.value })}
            className={inputClass}
          />
        </div>
        {method !== 'CASH' && (
          <div className="space-y-1.5">
            <label htmlFor={`${id}-reference`} className={labelClass}>
              Transaction ID (optional)
            </label>
            <input
              type="text"
              id={`${id}-reference`}
              maxLength={100}
              autoComplete="off"
              value={reference}
              onChange={(e) =>
                onChange({ ...values, reference: e.target.value })
              }
              className={inputClass}
            />
          </div>
        )}
      </div>
    </div>
  );
}
