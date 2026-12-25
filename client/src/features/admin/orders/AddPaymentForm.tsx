import { useState, type FormEvent } from 'react';

import { labelClass, primaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import DateInput from '../../../ui/DateInput';
import { getTodayInIndia } from '../../../utils/dates';
import { toPaymentPayload, type PaymentValues } from './orderFormValues';
import PaymentFields from './PaymentFields';
import { useAddPayment } from './useAddPayment';

type AddPaymentFormProps = {
  order: AdminOrder;
  onCloseModal?: () => void;
};

export default function AddPaymentForm({
  order,
  onCloseModal,
}: AddPaymentFormProps) {
  const { addPayment, isAdding } = useAddPayment();
  const isReturn = Number(order.balanceDue) < 0;
  const amount = Math.abs(Number(order.balanceDue));
  const today = getTodayInIndia();
  const [paidOn, setPaidOn] = useState(today);
  const [values, setValues] = useState<PaymentValues>({
    amount: String(amount),
    method: 'UPI',
    reference: '',
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    addPayment(
      {
        orderId: order.id,
        newPayment: {
          ...toPaymentPayload(values),
          type: isReturn ? 'RETURNED' : 'RECEIVED',
          paidOn,
        },
      },
      { onSuccess: onCloseModal },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="pr-10 text-2xl font-extrabold tracking-tight">
        {isReturn ? 'Record money returned' : 'Record payment'}
      </h2>
      <PaymentFields values={values} max={amount} onChange={setValues} />
      <div className="space-y-1.5">
        <label htmlFor="paidOn" className={labelClass}>
          {isReturn ? 'Returned on' : 'Paid on'}
        </label>
        <DateInput
          id="paidOn"
          required
          max={today}
          value={paidOn}
          onChange={setPaidOn}
        />
      </div>
      <button
        type="submit"
        disabled={isAdding}
        className={`${primaryButton} w-full`}
      >
        {isAdding ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
