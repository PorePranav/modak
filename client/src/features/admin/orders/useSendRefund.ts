import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import type { ApiError } from '../../../services/api';
import { sendRefund as sendRefundApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  SendRefundPayload,
} from '../../../types/adminTypes';
import { showRefundResult } from './adminOrderUi';

export function useSendRefund() {
  const queryClient = useQueryClient();

  const { mutate: sendRefund, isPending: isSending } = useMutation<
    AdminOrderDetails,
    ApiError,
    SendRefundPayload
  >({
    mutationFn: sendRefundApi,
    onSuccess: (order) => {
      showRefundResult(order);
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not send the refund');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { sendRefund, isSending };
}
