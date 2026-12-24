import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { addProductOption as addProductOptionApi } from '../../../services/apiAdmin';
import type { AddProductOptionPayload } from '../../../types/adminTypes';

export function useAddProductOption() {
  const queryClient = useQueryClient();

  const { mutate: addProductOption, isPending: isAdding } = useMutation<
    void,
    Error,
    AddProductOptionPayload
  >({
    mutationFn: addProductOptionApi,
    onSuccess: () => {
      toast.success('Size added');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not add the size');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { addProductOption, isAdding };
}
