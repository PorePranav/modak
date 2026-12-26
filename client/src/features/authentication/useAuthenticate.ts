import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import { addCartItem } from '../../services/apiCart';
import type { User } from '../../types/types';
import { getLandingPath, useAuthRedirect } from './useAuthRedirect';

export function useAuthenticate<Payload>(
  authenticateApi: (payload: Payload) => Promise<User>,
  failureMessage: string,
) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { from, pendingItem } = useAuthRedirect();

  return useMutation<User, Error, Payload>({
    mutationFn: async (payload) => {
      const user = await authenticateApi(payload);

      if (pendingItem && user.role === 'CUSTOMER') {
        try {
          await addCartItem(pendingItem);
          toast.success('Added to your cart');
        } catch (err) {
          toast.error((err as Error).message);
        }
      }

      return user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(['user'], user);
      queryClient.invalidateQueries({ queryKey: ['cart'] });

      if (!user.name) return;

      navigate(getLandingPath(user, from), {
        replace: true,
        viewTransition: true,
      });
    },
    onError: (error) => {
      toast.error(error.message || failureMessage);
    },
  });
}
