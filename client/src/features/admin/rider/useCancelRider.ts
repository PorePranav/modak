import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { cancelRider as cancelRiderApi } from '../../../services/apiAdmin';
import type { AdminOrderDetails } from '../../../types/adminTypes';

export function useCancelRider() {
  const queryClient = useQueryClient();

  const { mutate: cancelRider, isPending: isCancelling } = useMutation<
    AdminOrderDetails,
    Error,
    string
  >({
    mutationFn: cancelRiderApi,
    onSuccess: () => {
      toast.success('Rider cancelled');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not cancel the rider');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { cancelRider, isCancelling };
}
