import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { createOperator as createOperatorApi } from '../../../services/apiAdmin';
import type { CreateOperatorPayload } from '../../../types/adminTypes';

export function useCreateOperator() {
  const queryClient = useQueryClient();

  const { mutate: createOperator, isPending: isCreating } = useMutation<
    void,
    Error,
    CreateOperatorPayload
  >({
    mutationFn: createOperatorApi,
    onSuccess: () => {
      toast.success('Operator added');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not add the operator');
    },
  });

  return { createOperator, isCreating };
}
