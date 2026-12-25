import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { clearCart as clearCartApi } from '../../services/apiCart';

export function useClearCart() {
  const queryClient = useQueryClient();

  const { mutate: clearCart, isPending: isClearing } = useMutation<void, Error>(
    {
      mutationFn: clearCartApi,
      onSuccess: () => {
        toast.success('Your cart is now empty');
        return queryClient.invalidateQueries({ queryKey: ['cart'] });
      },
      onError: (error) => {
        toast.error(error.message || 'Could not clear your cart');
      },
    },
  );

  return { clearCart, isClearing };
}
