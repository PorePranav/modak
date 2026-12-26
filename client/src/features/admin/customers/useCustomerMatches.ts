import { keepPreviousData, useQuery } from '@tanstack/react-query';

import useDebounce from '../../../hooks/useDebounce';
import { fetchCustomerMatches as fetchCustomerMatchesApi } from '../../../services/apiAdmin';
import type { CustomerType } from '../../../types/adminTypes';

const MIN_SEARCH_LENGTH = 3;

export function useCustomerMatches(lookup: string, type?: CustomerType) {
  const search = useDebounce(lookup.trim());
  const canSearch =
    lookup.trim().length >= MIN_SEARCH_LENGTH &&
    search.length >= MIN_SEARCH_LENGTH;
  const {
    data = [],
    isPending,
    error,
  } = useQuery({
    queryKey: ['admin', 'customerMatches', search, type],
    queryFn: () => fetchCustomerMatchesApi(search, type),
    placeholderData: keepPreviousData,
    enabled: canSearch,
  });

  return { matches: canSearch ? data : [], canSearch, isPending, error };
}
