import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateOrderStatus as updateOrderStatusApi } from '../../../services/apiAdmin';
import type { UpdateOrderStatusPayload } from '../../../types/adminTypes';

export function useMarkPacked() {
  const queryClient = useQueryClient();

  const { mutate: markPacked, isPending: isMarking } = useMutation<
    number,
    Error,
    UpdateOrderStatusPayload[]
  >({
    mutationFn: async (updates) => {
      const results = await Promise.allSettled(
        updates.map(updateOrderStatusApi),
      );
      const failedCount = results.filter(
        ({ status }) => status === 'rejected',
      ).length;

      if (failedCount > 0)
        throw new Error(
          `${failedCount} of ${updates.length} orders could not be updated. Please check them`,
        );

      return updates.length;
    },
    onSuccess: (count) => {
      toast.success(
        count === 1 ? 'Order marked packed' : `${count} orders marked packed`,
      );
    },
    onError: (error) => {
      toast.error(error.message || 'Could not update the orders');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });

  return { markPacked, isMarking };
}
