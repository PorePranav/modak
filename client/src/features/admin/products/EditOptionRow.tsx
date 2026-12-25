import { useState, type FormEvent } from 'react';

import {
  inputClass,
  labelClass,
  secondaryButton,
} from '../../../styles/classes';
import type { AdminProductOption } from '../../../types/adminTypes';
import { amountLabel } from './productForm';
import { useUpdateProductOption } from './useUpdateProductOption';

type EditOptionRowProps = {
  option: AdminProductOption;
  onClose?: () => void;
};

export default function EditOptionRow({ option, onClose }: EditOptionRowProps) {
  const { id, productId, unit, amount, isActive } = option;
  const { updateProductOption, isUpdating } = useUpdateProductOption();
  const [label, setLabel] = useState(option.label);
  const [price, setPrice] = useState(
    Number(option.price) ? String(Number(option.price)) : '',
  );
  const [tallyName, setTallyName] = useState(option.tallyName ?? '');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateProductOption(
      {
        productId,
        optionId: id,
        newOptionData: { label, price: Number(price), tallyName },
      },
      { onSuccess: onClose },
    );
  }

  return (
    <li className="py-4">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-2 items-end gap-3 md:grid-cols-[1fr_1fr_auto_auto]"
      >
        <div className="space-y-1.5">
          <label htmlFor={`label-${id}`} className={labelClass}>
            Size name
          </label>
          <input
            type="text"
            id={`label-${id}`}
            required
            maxLength={50}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`price-${id}`} className={labelClass}>
            Price with GST (₹)
          </label>
          <input
            type="number"
            id={`price-${id}`}
            required
            min={0.01}
            step={0.01}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="col-span-2 space-y-1.5 md:order-last md:col-span-4">
          <label htmlFor={`tallyName-${id}`} className={labelClass}>
            Tally item name (optional, customers do not see it)
          </label>
          <input
            type="text"
            id={`tallyName-${id}`}
            maxLength={100}
            value={tallyName}
            onChange={(e) => setTallyName(e.target.value)}
            className={inputClass}
          />
        </div>
        <button type="submit" disabled={isUpdating} className={secondaryButton}>
          Save
        </button>
        <button
          type="button"
          disabled={isUpdating}
          onClick={
            onClose ??
            (() =>
              updateProductOption({
                productId,
                optionId: id,
                newOptionData: { isActive: !isActive },
              }))
          }
          className={secondaryButton}
        >
          {onClose ? 'Cancel' : isActive ? 'Hide' : 'Show'}
        </button>
      </form>
      <p className="mt-2 text-sm text-muted">
        {amountLabel(unit, amount)}
        {!isActive && ', hidden from the website'}
      </p>
    </li>
  );
}
