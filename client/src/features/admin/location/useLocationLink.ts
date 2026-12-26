import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { LocationTarget } from '../../../types/adminTypes';
import { createLocationLink as createLocationLinkApi } from '../../../services/apiAdmin';

export function useLocationLink(target: LocationTarget) {
  const queryClient = useQueryClient();

  const {
    data: link,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['locationLink', target],
    queryFn: async () => {
      const newLink = await createLocationLinkApi(target);
      queryClient.invalidateQueries({ queryKey: ['admin'] });

      return newLink;
    },
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
  });

  return { link, isFetching, error, refetch };
}
