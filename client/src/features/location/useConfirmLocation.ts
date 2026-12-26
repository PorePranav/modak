import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { confirmLocation as confirmLocationApi } from '../../services/apiLocations';
import type { ConfirmLocationPayload } from '../../types/types';

export function useConfirmLocation() {
  const { mutate: confirmLocation, isPending: isConfirming } = useMutation<
    void,
    Error,
    ConfirmLocationPayload
  >({
    mutationFn: confirmLocationApi,
    onError: (error) =>
      toast.error(error.message || 'Could not save your location'),
  });

  return { confirmLocation, isConfirming };
}
