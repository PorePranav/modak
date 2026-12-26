import { useState, type ChangeEvent, type FormEvent } from 'react';

import { inputClass, labelClass, primaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import DateInput from '../../../ui/DateInput';
import { formatAmount } from '../../../utils/currency';
import { getTodayInIndia } from '../../../utils/dates';
import { useAddRefund } from './useAddRefund';

type AddRefundFormProps = {
  order: AdminOrder;
  onCloseModal?: () => void;
};

export default function AddRefundForm({
  order,
  onCloseModal,
}: AddRefundFormProps) {
  const { addRefund, isAdding } = useAddRefund();
  const refundableAmount = Number(order.refundableAmount);
  const today = getTodayInIndia();
  const [paidOn, setPaidOn] = useState(today);
  const [formData, setFormData] = useState({
    amount: '',
    reference: '',
    reason: '',
  });

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    addRefund(
      {
        orderId: order.id,
        newRefund: { ...formData, amount: Number(formData.amount), paidOn },
      },
      { onSuccess: onCloseModal },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Record refund
        </h2>
        <p>
          Only for a refund you already sent from the Razorpay dashboard. This
          does not send any money.
        </p>
        <p className="text-muted">
          Up to {formatAmount(refundableAmount)} can be refunded. A saved refund
          cannot be removed.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="refundAmount" className={labelClass}>
            Amount (₹)
          </label>
          <input
            type="number"
            id="refundAmount"
            name="amount"
            required
            min={0.01}
            max={refundableAmount}
            step={0.01}
            value={formData.amount}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="refundedOn" className={labelClass}>
            Refunded on
          </label>
          <DateInput
            id="refundedOn"
            required
            max={today}
            value={paidOn}
            onChange={setPaidOn}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="refundReference" className={labelClass}>
          Razorpay refund ID
        </label>
        <input
          type="text"
          id="refundReference"
          name="reference"
          required
          pattern="\s*rfnd_[A-Za-z0-9]+\s*"
          title="It starts with rfnd_"
          placeholder="rfnd_..."
          maxLength={100}
          autoComplete="off"
          value={formData.reference}
          onChange={handleChange}
          className={inputClass}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="refundReason" className={labelClass}>
          Reason
        </label>
        <input
          type="text"
          id="refundReason"
          name="reason"
          required
          minLength={3}
          maxLength={200}
          placeholder="For example, 1 box arrived damaged"
          value={formData.reason}
          onChange={handleChange}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isAdding}
        className={`${primaryButton} w-full`}
      >
        {isAdding ? 'Saving...' : 'Save refund'}
      </button>
    </form>
  );
}
