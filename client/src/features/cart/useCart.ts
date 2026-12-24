import { useQuery } from '@tanstack/react-query';

import { fetchCart as fetchCartApi } from '../../services/apiCart';
import type { Cart } from '../../types/types';
import { useUser } from '../authentication/useUser';

const sortItems = (cart: Cart): Cart => ({
  ...cart,
  items: [...cart.items].sort((a, b) => a.id.localeCompare(b.id)),
});

export function useCart() {
  const { user } = useUser();

  const {
    data: cart,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['cart'],
    queryFn: fetchCartApi,
    select: sortItems,
    enabled: user?.role === 'CUSTOMER',
  });

  const itemCount =
    cart?.items.reduce((total, { quantity }) => total + quantity, 0) ?? 0;

  return { cart, itemCount, isPending, error, refetch };
}
