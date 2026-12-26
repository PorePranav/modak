import { useQuery } from '@tanstack/react-query';

import type { ApiError } from '../../services/api';
import { fetchLocationStatus } from '../../services/apiLocations';

export function useLocationStatus(code: string) {
  const { isPending, error, refetch } = useQuery<string, ApiError>({
    queryKey: ['locationStatus', code],
    queryFn: () => fetchLocationStatus(code),
    refetchOnWindowFocus: false,
  });

  return { isPending, error, refetch };
}
