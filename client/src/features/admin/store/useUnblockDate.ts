import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { unblockDate as unblockDateApi } from '../../../services/apiAdmin';

export function useUnblockDate() {
  const queryClient = useQueryClient();

  const { mutate: unblockDate, isPending: isUnblocking } = useMutation<
    void,
    Error,
    string
  >({
    mutationFn: unblockDateApi,
    onSuccess: () => {
      toast.success('Date unblocked');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['store'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not unblock the date');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { unblockDate, isUnblocking };
}
