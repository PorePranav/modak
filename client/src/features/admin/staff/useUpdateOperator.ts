import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateOperator as updateOperatorApi } from '../../../services/apiAdmin';
import type { UpdateOperatorPayload } from '../../../types/adminTypes';

export function useUpdateOperator() {
  const queryClient = useQueryClient();

  const { mutate: updateOperator, isPending: isUpdating } = useMutation<
    void,
    Error,
    UpdateOperatorPayload
  >({
    mutationFn: updateOperatorApi,
    onSuccess: () => {
      toast.success('Operator updated');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not update the operator');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { updateOperator, isUpdating };
}
