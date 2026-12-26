import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateName as updateNameApi } from '../../services/apiAuth';

export function useUpdateName() {
  const queryClient = useQueryClient();

  const { mutate: updateName, isPending: isSaving } = useMutation({
    mutationFn: updateNameApi,
    onSuccess: (user) => {
      queryClient.setQueryData(['user'], user);
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save your name');
    },
  });

  return { updateName, isSaving };
}
