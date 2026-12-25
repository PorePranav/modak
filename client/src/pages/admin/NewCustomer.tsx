import { useNavigate, useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import CustomerForm from '../../features/admin/customers/CustomerForm';
import {
  getEmptyCustomer,
  toCustomerPayload,
  type CustomerFormValues,
} from '../../features/admin/customers/customerFormValues';
import { readCustomerType } from '../../features/admin/customers/customerUi';
import { useCreateCustomer } from '../../features/admin/customers/useCreateCustomer';

export default function NewCustomer() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { createCustomer, isCreating } = useCreateCustomer();
  const type = readCustomerType(searchParams.get('type')) || 'RETAIL';

  function handleSubmit(values: CustomerFormValues) {
    createCustomer(
      { ...toCustomerPayload(values), phone: values.phone },
      {
        onSuccess: ({ id }) =>
          navigate(`/admin/customers/${id}`, {
            replace: true,
            viewTransition: true,
          }),
      },
    );
  }

  return (
    <AdminPage title="Add customer">
      <div className="max-w-2xl">
        <CustomerForm
          isNew
          initialValues={getEmptyCustomer(type)}
          isSaving={isCreating}
          onSubmit={handleSubmit}
        />
      </div>
    </AdminPage>
  );
}
