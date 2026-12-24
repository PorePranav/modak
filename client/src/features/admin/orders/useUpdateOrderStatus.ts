import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateOrderStatus as updateOrderStatusApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  UpdateOrderStatusPayload,
} from '../../../types/adminTypes';

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  const { mutate: updateOrderStatus, isPending: isUpdating } = useMutation<
    AdminOrderDetails,
    Error,
    UpdateOrderStatusPayload
  >({
    mutationFn: updateOrderStatusApi,
    onSuccess: () => {
      toast.success('Order updated');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not update the order');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { updateOrderStatus, isUpdating };
}
