import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { createCustomer as createCustomerApi } from '../../../services/apiAdmin';
import type {
  CreateCustomerPayload,
  Customer,
} from '../../../types/adminTypes';

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  const { mutate: createCustomer, isPending: isCreating } = useMutation<
    Customer,
    Error,
    CreateCustomerPayload
  >({
    mutationFn: createCustomerApi,
    onSuccess: () => {
      toast.success('Customer added');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not add the customer');
    },
  });

  return { createCustomer, isCreating };
}
