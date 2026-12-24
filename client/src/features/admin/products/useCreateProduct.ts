import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { createProduct as createProductApi } from '../../../services/apiAdmin';
import type {
  AdminProduct,
  CreateProductPayload,
} from '../../../types/adminTypes';

export function useCreateProduct() {
  const queryClient = useQueryClient();

  const { mutate: createProduct, isPending: isCreating } = useMutation<
    AdminProduct,
    Error,
    CreateProductPayload
  >({
    mutationFn: createProductApi,
    onSuccess: () => {
      toast.success('Product added');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not add the product');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { createProduct, isCreating };
}
