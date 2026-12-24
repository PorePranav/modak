import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { blockDate as blockDateApi } from '../../../services/apiAdmin';
import type { BlockDatePayload } from '../../../types/adminTypes';

export function useBlockDate() {
  const queryClient = useQueryClient();

  const { mutate: blockDate, isPending: isBlocking } = useMutation<
    void,
    Error,
    BlockDatePayload
  >({
    mutationFn: blockDateApi,
    onSuccess: () => {
      toast.success('Date blocked');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['store'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not block the date');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { blockDate, isBlocking };
}
