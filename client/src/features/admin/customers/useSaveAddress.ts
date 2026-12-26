import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { saveAddress as saveAddressApi } from '../../../services/apiAdmin';
import type { SaveAddressPayload } from '../../../types/adminTypes';

export function useSaveAddress() {
  const queryClient = useQueryClient();

  const { mutate: saveAddress, isPending: isSaving } = useMutation<
    { id: string },
    Error,
    SaveAddressPayload
  >({
    mutationFn: saveAddressApi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
    onError: (error) => {
      toast.error(error.message || 'Could not save the address');
    },
  });

  return { saveAddress, isSaving };
}
