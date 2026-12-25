import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { removePayment as removePaymentApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  RemovePaymentPayload,
} from '../../../types/adminTypes';

export function useRemovePayment() {
  const queryClient = useQueryClient();

  const { mutate: removePayment, isPending: isRemoving } = useMutation<
    AdminOrderDetails,
    Error,
    RemovePaymentPayload
  >({
    mutationFn: removePaymentApi,
    onSuccess: () => {
      toast.success('Payment removed');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not remove the payment');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { removePayment, isRemoving };
}
