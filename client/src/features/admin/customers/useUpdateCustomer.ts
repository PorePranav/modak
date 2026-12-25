import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateCustomer as updateCustomerApi } from '../../../services/apiAdmin';
import type {
  Customer,
  UpdateCustomerPayload,
} from '../../../types/adminTypes';

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  const { mutate: updateCustomer, isPending: isUpdating } = useMutation<
    Customer,
    Error,
    UpdateCustomerPayload
  >({
    mutationFn: updateCustomerApi,
    onSuccess: () => {
      toast.success('Customer saved');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the customer');
    },
  });

  return { updateCustomer, isUpdating };
}
