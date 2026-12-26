import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { cancelOrder as cancelOrderApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  CancelOrderPayload,
} from '../../../types/adminTypes';
import { showRefundResult } from './adminOrderUi';

export function useCancelOrder() {
  const queryClient = useQueryClient();

  const { mutate: cancelOrder, isPending: isCancelling } = useMutation<
    AdminOrderDetails,
    Error,
    CancelOrderPayload
  >({
    mutationFn: cancelOrderApi,
    onSuccess: (order, { refundAmount }) => {
      showRefundResult(order, refundAmount !== 0);
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not cancel the order');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { cancelOrder, isCancelling };
}
