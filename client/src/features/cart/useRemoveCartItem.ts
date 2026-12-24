import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { removeCartItem as removeCartItemApi } from '../../services/apiCart';

export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  const { mutate: removeCartItem, isPending: isRemoving } = useMutation<
    void,
    Error,
    string
  >({
    mutationFn: removeCartItemApi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    onError: (error) => {
      toast.error(error.message || 'Could not remove this item');
    },
  });

  return { removeCartItem, isRemoving };
}
