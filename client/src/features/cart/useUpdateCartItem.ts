import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateCartItem as updateCartItemApi } from '../../services/apiCart';
import type { UpdateCartItemPayload } from '../../types/types';

export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  const { mutate: updateCartItem, isPending: isUpdating } = useMutation<
    void,
    Error,
    UpdateCartItemPayload
  >({
    mutationFn: updateCartItemApi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    onError: (error) => {
      toast.error(error.message || 'Could not change the quantity');
    },
  });

  return { updateCartItem, isUpdating };
}
