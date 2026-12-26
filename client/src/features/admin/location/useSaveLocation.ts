import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { saveLocation as saveLocationApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  SaveLocationPayload,
} from '../../../types/adminTypes';

export function useSaveLocation() {
  const queryClient = useQueryClient();

  const { mutate: saveLocation, isPending: isSaving } = useMutation<
    AdminOrderDetails,
    Error,
    SaveLocationPayload
  >({
    mutationFn: saveLocationApi,
    onSuccess: () => {
      toast.success('Location saved');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the location');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { saveLocation, isSaving };
}
