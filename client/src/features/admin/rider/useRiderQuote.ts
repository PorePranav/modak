import { useQuery } from '@tanstack/react-query';

import { fetchRiderQuote as fetchRiderQuoteApi } from '../../../services/apiAdmin';
import type { RiderQuoteParams } from '../../../types/adminTypes';

export function useRiderQuote(params: RiderQuoteParams) {
  const {
    data: quote,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['riderQuote', params],
    queryFn: () => fetchRiderQuoteApi(params),
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return { quote, isFetching, error, refetch };
}
