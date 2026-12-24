import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateStore as updateStoreApi } from '../../../services/apiAdmin';
import type { UpdateStorePayload } from '../../../types/adminTypes';

export function useUpdateStore() {
  const queryClient = useQueryClient();

  const { mutate: updateStore, isPending: isUpdating } = useMutation<
    void,
    Error,
    UpdateStorePayload
  >({
    mutationFn: updateStoreApi,
    onSuccess: () => {
      toast.success('Store updated');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['store'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-fee'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not update the store');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { updateStore, isUpdating };
}
