import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { secondaryButton } from '../../../styles/classes';
import type { AdminOrderDetails } from '../../../types/adminTypes';
import {
  getLockedAddress,
  toOrderForm,
  toOrderPayload,
} from './orderFormValues';
import OrderForm from './OrderForm';
import { useEditStaffOrder } from './useEditStaffOrder';
import { useFilledCharge } from './useStandardCharge';

type EditOrderFormProps = {
  order: AdminOrderDetails;
};

export default function EditOrderForm({ order }: EditOrderFormProps) {
  const navigate = useNavigate();
  const { editStaffOrder, isEditing } = useEditStaffOrder();
  const [savedValues] = useState(() => toOrderForm(order));
  const [formValues, setFormValues] = useState(savedValues);
  const values = useFilledCharge(formValues);
  const lockedAddress = getLockedAddress(savedValues);
  const [updatedAt] = useState(order.updatedAt);
  const orderPath = `/admin/orders/${order.id}`;

  function handleSubmit() {
    editStaffOrder(
      {
        orderId: order.id,
        newOrderData: { ...toOrderPayload(values), updatedAt },
      },
      {
        onSuccess: () =>
          navigate(orderPath, { replace: true, viewTransition: true }),
      },
    );
  }

  return (
    <OrderForm
      values={values}
      savedValues={savedValues}
      onChange={(newValues) =>
        setFormValues((current) => ({
          ...current,
          ...newValues,
          ...lockedAddress,
        }))
      }
      onSubmit={handleSubmit}
      isSaving={isEditing}
      isTypeFixed={order.invoice !== null}
      submitLabel="Save changes"
    >
      <Link
        viewTransition
        replace
        to={orderPath}
        className={`${secondaryButton} w-full`}
      >
        Cancel
      </Link>
    </OrderForm>
  );
}
