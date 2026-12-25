import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';

import type { ApiError } from '../../services/api';
import { addCartItem as addCartItemApi } from '../../services/apiCart';
import type { AddCartItemPayload } from '../../types/types';
import { isStaff } from '../../utils/roles';
import type { AuthRedirectState } from '../authentication/useAuthRedirect';
import { useUser } from '../authentication/useUser';

export function useAddToCart() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { user } = useUser();

  function askToLogin(pendingItem: AddCartItemPayload) {
    const state: AuthRedirectState = {
      from: `${pathname}${search}`,
      pendingItem,
    };
    navigate('/login', { state, viewTransition: true });
  }

  const { mutate, isPending: isAdding } = useMutation<
    void,
    ApiError,
    AddCartItemPayload
  >({
    mutationFn: addCartItemApi,
    onSuccess: () => {
      toast.success('Added to your cart');
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: (error, newItem) => {
      if (error.status === 401) {
        askToLogin(newItem);
        return;
      }

      toast.error(error.message || 'Could not add this to your cart');
    },
  });

  function addToCart(newItem: AddCartItemPayload) {
    if (isStaff(user)) toast.error('Log in with a customer account to order');
    else if (user) mutate(newItem);
    else askToLogin(newItem);
  }

  return { addToCart, isAdding };
}
