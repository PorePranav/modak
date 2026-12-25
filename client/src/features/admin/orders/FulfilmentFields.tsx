import { cardClass, inputClass, labelClass } from '../../../styles/classes';
import DateInput from '../../../ui/DateInput';
import ChipGroup from '../../../ui/ChipGroup';
import { getTodayInIndia } from '../../../utils/dates';
import DeliveryAddressFields from './DeliveryAddressFields';
import type { ChangeOrderForm, OrderFormValues } from './orderFormValues';

type FulfilmentFieldsProps = {
  values: OrderFormValues;
  savedDate?: string;
  warnings: string[];
  onChange: ChangeOrderForm;
};

export default function FulfilmentFields({
  values,
  savedDate,
  warnings,
  onChange,
}: FulfilmentFieldsProps) {
  const { fulfilmentType, requestedDate } = values;
  const isDelivery = fulfilmentType === 'DELIVERY';
  const today = getTodayInIndia();

  return (
    <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Pickup or delivery</h2>
      <ChipGroup
        label="Pickup or delivery"
        value={fulfilmentType}
        options={[
          { value: 'PICKUP', label: 'Pickup' },
          { value: 'DELIVERY', label: 'Delivery' },
        ]}
        onChange={(newType) => onChange({ fulfilmentType: newType })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="requestedDate" className={labelClass}>
            {isDelivery ? 'Delivery date' : 'Pickup date'}
          </label>
          <DateInput
            id="requestedDate"
            required
            min={savedDate && savedDate < today ? savedDate : today}
            value={requestedDate}
            onChange={(newDate) => onChange({ requestedDate: newDate })}
          />
        </div>
        {isDelivery && (
          <>
            <div className="space-y-1.5">
              <label htmlFor="deliveryCharge" className={labelClass}>
                Delivery charge (₹)
              </label>
              <input
                type="number"
                id="deliveryCharge"
                min={0}
                step={0.01}
                placeholder="0"
                value={values.deliveryCharge}
                onChange={(e) => onChange({ deliveryCharge: e.target.value })}
                className={inputClass}
              />
            </div>
            <DeliveryAddressFields values={values} onChange={onChange} />
          </>
        )}
      </div>
      {warnings.length > 0 && (
        <ul role="status" className="rounded-2xl bg-warning/25 px-4 py-3">
          {warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
