import { useState, type FormEvent } from 'react';

import {
  cardClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from '../../../styles/classes';
import ChipGroup from '../../../ui/ChipGroup';
import PercentInput from '../../../ui/PercentInput';
import type { CustomerFormValues } from './customerFormValues';
import { customerTypes } from './customerUi';

type CustomerFormProps = {
  initialValues: CustomerFormValues;
  isNew?: boolean;
  hasAddressList?: boolean;
  isSaving: boolean;
  onSubmit: (values: CustomerFormValues) => void;
};

export default function CustomerForm({
  initialValues,
  isNew = false,
  hasAddressList = false,
  isSaving,
  onSubmit,
}: CustomerFormProps) {
  const [values, setValues] = useState(initialValues);
  const isWholesale = values.type === 'WHOLESALE';

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit(values);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`${cardClass} space-y-4 p-5 sm:p-6`}
    >
      <div>
        <h2 className="text-lg font-extrabold">Details</h2>
        <p className="text-sm text-muted">
          Used to fill in the next order. Older orders do not change.
        </p>
      </div>
      <ChipGroup
        label="Customer type"
        value={values.type}
        options={customerTypes}
        onChange={(type) => setValues({ ...values, type })}
      />
      <div className="space-y-1.5">
        <label htmlFor="name" className={labelClass}>
          {isWholesale ? 'Business name' : 'Name'}
        </label>
        <input
          type="text"
          id="name"
          required
          minLength={2}
          maxLength={200}
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
          className={inputClass}
        />
      </div>
      {isNew && (
        <div className="space-y-1.5">
          <label htmlFor="phone" className={labelClass}>
            Mobile number
          </label>
          <input
            type="tel"
            id="phone"
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            title="10-digit mobile number"
            autoComplete="off"
            value={values.phone}
            onChange={(e) => setValues({ ...values, phone: e.target.value })}
            className={inputClass}
          />
        </div>
      )}
      {isWholesale && (
        <div className="space-y-1.5">
          <label htmlFor="gstin" className={labelClass}>
            GSTIN (leave empty if not registered)
          </label>
          <input
            type="text"
            id="gstin"
            maxLength={15}
            placeholder="15 characters, starting with 27"
            autoComplete="off"
            value={values.gstin}
            onChange={(e) =>
              setValues({ ...values, gstin: e.target.value.toUpperCase() })
            }
            className={inputClass}
          />
        </div>
      )}
      {(isWholesale || !hasAddressList) && (
        <>
          <div className="space-y-1.5">
            <label htmlFor="address" className={labelClass}>
              {isWholesale ? 'Billing address' : 'Address'}
            </label>
            <textarea
              id="address"
              required={isWholesale}
              rows={2}
              maxLength={300}
              value={values.address}
              onChange={(e) =>
                setValues({ ...values, address: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="area" className={labelClass}>
                {isWholesale ? 'Area or city' : 'Area'}
              </label>
              <input
                type="text"
                id="area"
                required={isWholesale}
                maxLength={50}
                value={values.area}
                onChange={(e) => setValues({ ...values, area: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="postalCode" className={labelClass}>
                PIN code
              </label>
              <input
                type="text"
                id="postalCode"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                title="6-digit PIN code"
                value={values.postalCode}
                onChange={(e) =>
                  setValues({ ...values, postalCode: e.target.value })
                }
                className={inputClass}
              />
            </div>
          </div>
        </>
      )}
      {isWholesale && (
        <div className="space-y-1.5">
          <label htmlFor="discount" className={labelClass}>
            Discount
          </label>
          <PercentInput
            id="discount"
            required
            value={values.discount}
            onChange={(discount) => setValues({ ...values, discount })}
          />
          <p className="text-sm text-muted">
            Filled in on every item of a new order. It can be changed on the
            order.
          </p>
        </div>
      )}
      <div className="space-y-1.5">
        <label htmlFor="notes" className={labelClass}>
          Notes, only staff see these
        </label>
        <textarea
          id="notes"
          rows={2}
          maxLength={500}
          value={values.notes}
          onChange={(e) => setValues({ ...values, notes: e.target.value })}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isSaving}
        className={isNew ? primaryButton : secondaryButton}
      >
        {isSaving ? 'Saving...' : isNew ? 'Add customer' : 'Save details'}
      </button>
    </form>
  );
}
