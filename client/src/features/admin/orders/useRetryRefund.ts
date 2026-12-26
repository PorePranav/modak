import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { retryRefund as retryRefundApi } from '../../../services/apiAdmin';
import type { AdminOrderDetails } from '../../../types/adminTypes';
import { showRefundResult } from './adminOrderUi';

export function useRetryRefund() {
  const queryClient = useQueryClient();

  const { mutate: retryRefund, isPending: isSending } = useMutation<
    AdminOrderDetails,
    Error,
    string
  >({
    mutationFn: retryRefundApi,
    onSuccess: (order) => {
      showRefundResult(order);
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not send the refund');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { retryRefund, isSending };
}
