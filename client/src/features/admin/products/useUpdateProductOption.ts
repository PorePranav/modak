import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateProductOption as updateProductOptionApi } from '../../../services/apiAdmin';
import type { UpdateProductOptionPayload } from '../../../types/adminTypes';

export function useUpdateProductOption() {
  const queryClient = useQueryClient();

  const { mutate: updateProductOption, isPending: isUpdating } = useMutation<
    void,
    Error,
    UpdateProductOptionPayload
  >({
    mutationFn: updateProductOptionApi,
    onSuccess: () => {
      toast.success('Size saved');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the size');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { updateProductOption, isUpdating };
}
