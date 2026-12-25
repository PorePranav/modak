import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { addPayment as addPaymentApi } from '../../../services/apiAdmin';
import type {
  AddPaymentPayload,
  AdminOrderDetails,
} from '../../../types/adminTypes';

export function useAddPayment() {
  const queryClient = useQueryClient();

  const { mutate: addPayment, isPending: isAdding } = useMutation<
    AdminOrderDetails,
    Error,
    AddPaymentPayload
  >({
    mutationFn: addPaymentApi,
    onSuccess: () => {
      toast.success('Payment saved');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the payment');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { addPayment, isAdding };
}
