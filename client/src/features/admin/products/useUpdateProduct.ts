import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateProduct as updateProductApi } from '../../../services/apiAdmin';
import type {
  AdminProduct,
  UpdateProductPayload,
} from '../../../types/adminTypes';

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  const { mutate: updateProduct, isPending: isUpdating } = useMutation<
    AdminProduct,
    Error,
    UpdateProductPayload
  >({
    mutationFn: updateProductApi,
    onSuccess: () => {
      toast.success('Product saved');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the product');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { updateProduct, isUpdating };
}
