import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { addRefund as addRefundApi } from '../../../services/apiAdmin';
import type {
  AddRefundPayload,
  AdminOrderDetails,
} from '../../../types/adminTypes';

export function useAddRefund() {
  const queryClient = useQueryClient();

  const { mutate: addRefund, isPending: isAdding } = useMutation<
    AdminOrderDetails,
    Error,
    AddRefundPayload
  >({
    mutationFn: addRefundApi,
    onSuccess: () => {
      toast.success('Refund saved');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the refund');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { addRefund, isAdding };
}
