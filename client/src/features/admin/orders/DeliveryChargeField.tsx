import { inputClass, labelClass } from '../../../styles/classes';
import { formatAmount } from '../../../utils/currency';
import type { ChangeOrderForm, OrderFormValues } from './orderFormValues';
import { useStandardCharge } from './useStandardCharge';

type DeliveryChargeFieldProps = {
  values: OrderFormValues;
  onChange: ChangeOrderForm;
};

export default function DeliveryChargeField({
  values,
  onChange,
}: DeliveryChargeFieldProps) {
  const standardCharge = useStandardCharge(values);

  return (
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
        onChange={(e) =>
          onChange({ deliveryCharge: e.target.value, isChargeTyped: true })
        }
        aria-describedby={standardCharge ? 'deliveryChargeHelp' : undefined}
        className={inputClass}
      />
      {standardCharge && (
        <p id="deliveryChargeHelp" className="text-sm text-muted">
          {standardCharge.charge === null
            ? `${standardCharge.distance.toFixed(1)} km is over the ${standardCharge.maxDistance} km limit. Enter the charge yourself.`
            : standardCharge.freeAbove !== null
              ? `Usually free, because the items are over ${formatAmount(standardCharge.freeAbove)}. You can change it.`
              : `Usually ${formatAmount(standardCharge.charge)} for ${standardCharge.distance.toFixed(1)} km. You can change it.`}
        </p>
      )}
    </div>
  );
}
