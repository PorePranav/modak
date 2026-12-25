import { cardClass, inputClass, labelClass } from '../../../styles/classes';
import PriceRow from '../../../ui/PriceRow';
import { formatAmount } from '../../../utils/currency';
import {
  getOrderTotals,
  type ChangeOrderForm,
  type OrderFormValues,
} from './orderFormValues';

type TotalFieldsProps = {
  values: OrderFormValues;
  onChange: ChangeOrderForm;
};

export default function TotalFields({ values, onChange }: TotalFieldsProps) {
  const { discount, discountType, notes, fulfilmentType } = values;
  const { subtotal, discountAmount, deliveryCharge, roundOff, total } =
    getOrderTotals(values);
  const isWholesale = values.customerType === 'WHOLESALE';

  return (
    <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Total</h2>
      {!isWholesale && (
        <div className="space-y-1.5">
          <label htmlFor="discount" className={labelClass}>
            Discount on items (optional)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              id="discount"
              min={0}
              max={discountType === 'PERCENT' ? 100 : subtotal}
              step={0.01}
              placeholder="0"
              value={discount}
              onChange={(e) => onChange({ discount: e.target.value })}
              className={inputClass}
            />
            <select
              aria-label="Discount type"
              value={discountType}
              onChange={(e) =>
                onChange({
                  discountType: e.target
                    .value as OrderFormValues['discountType'],
                })
              }
              className={`${inputClass} w-24!`}
            >
              <option value="RUPEES">₹</option>
              <option value="PERCENT">%</option>
            </select>
          </div>
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor="notes" className={labelClass}>
          Notes for the kitchen or delivery (optional)
        </label>
        <textarea
          id="notes"
          rows={2}
          maxLength={500}
          value={notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          className={inputClass}
        />
      </div>
      <dl className="space-y-2 border-t border-border pt-4">
        <PriceRow label="Items" value={formatAmount(subtotal)} />
        {discountAmount > 0 && (
          <PriceRow
            label="Discount"
            value={`- ${formatAmount(discountAmount)}`}
          />
        )}
        {fulfilmentType === 'DELIVERY' && (
          <PriceRow label="Delivery" value={formatAmount(deliveryCharge)} />
        )}
        {roundOff !== 0 && (
          <PriceRow label="Round off" value={formatAmount(roundOff)} />
        )}
        <PriceRow strong label="Total with GST" value={formatAmount(total)} />
      </dl>
    </section>
  );
}
