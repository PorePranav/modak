import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { cardClass } from '../../../styles/classes';
import type { Customer } from '../../../types/adminTypes';
import ChipGroup from '../../../ui/ChipGroup';
import {
  fillCustomer,
  getEmptyOrder,
  getOrderTotals,
  toOrderPayload,
  toPaymentPayload,
  type PaymentValues,
} from './orderFormValues';
import OrderForm from './OrderForm';
import PaymentFields from './PaymentFields';
import { useCreateStaffOrder } from './useCreateStaffOrder';
import { useFilledCharge } from './useStandardCharge';

type PaidNow = 'NO' | 'FULL' | 'PART';

type NewOrderFormProps = {
  customer?: Customer;
};

export default function NewOrderForm({ customer }: NewOrderFormProps) {
  const navigate = useNavigate();
  const { createStaffOrder, isCreating } = useCreateStaffOrder();
  const [requestId] = useState(() => crypto.randomUUID());
  const [formValues, setFormValues] = useState(() => ({
    ...getEmptyOrder(),
    ...(customer && fillCustomer(customer, [])),
  }));
  const [paidNow, setPaidNow] = useState<PaidNow>('NO');
  const [payment, setPayment] = useState<PaymentValues>({
    amount: '',
    method: 'UPI',
    reference: '',
  });
  const values = useFilledCharge(formValues);
  const { total } = getOrderTotals(values);
  const paymentValues =
    paidNow === 'FULL' ? { ...payment, amount: String(total) } : payment;

  function handleSubmit() {
    createStaffOrder(
      {
        ...toOrderPayload(values),
        requestId,
        payment: paidNow === 'NO' ? null : toPaymentPayload(paymentValues),
      },
      {
        onSuccess: ({ id }) =>
          navigate(`/admin/orders/${id}`, {
            replace: true,
            viewTransition: true,
          }),
      },
    );
  }

  return (
    <OrderForm
      values={values}
      lockedCustomer={customer}
      onChange={(newValues) =>
        setFormValues((current) => ({ ...current, ...newValues }))
      }
      onSubmit={handleSubmit}
      isSaving={isCreating}
      submitLabel="Add order"
    >
      <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
        <h2 className="text-lg font-extrabold">Payment</h2>
        <ChipGroup
          label="Paid now"
          value={paidNow}
          options={[
            { value: 'NO', label: 'Not paid yet' },
            { value: 'FULL', label: 'Paid in full' },
            { value: 'PART', label: 'Part paid' },
          ]}
          onChange={setPaidNow}
        />
        {paidNow !== 'NO' && (
          <PaymentFields
            values={paymentValues}
            max={total}
            onChange={(newPayment) => {
              if (newPayment.amount !== paymentValues.amount)
                setPaidNow('PART');
              setPayment(newPayment);
            }}
          />
        )}
      </section>
    </OrderForm>
  );
}
