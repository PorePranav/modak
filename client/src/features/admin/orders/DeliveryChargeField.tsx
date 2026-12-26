import { inputClass, labelClass } from '../../../styles/classes';
import { formatAmount } from '../../../utils/currency';
import { useSavedAddresses } from '../customers/useSavedAddresses';
import type { ChangeOrderForm, OrderFormValues } from './orderFormValues';
import { findChosenAddress } from './savedAddressValues';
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
  const { savedAddresses } = useSavedAddresses(values.contactPhone);
  const isWaitingForPin =
    !standardCharge &&
    findChosenAddress(savedAddresses, values)?.isWaitingForPin;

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
        aria-describedby={
          standardCharge || isWaitingForPin ? 'deliveryChargeHelp' : undefined
        }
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
      {isWaitingForPin && (
        <p id="deliveryChargeHelp" className="text-sm text-muted">
          {values.isChargeTyped
            ? 'Waiting for the pin. Your charge stays as typed.'
            : 'Fills in when the customer sets the pin. You can also type it.'}
        </p>
      )}
    </div>
  );
}
