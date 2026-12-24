import { useQuery } from '@tanstack/react-query';

import { fetchUser as fetchUserApi } from '../../services/apiAuth';

export function useUser() {
  const {
    data: user,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['user'],
    queryFn: fetchUserApi,
    retry: false,
  });

  return {
    user: user ?? null,
    isPending,
    error,
    refetch,
  };
}
