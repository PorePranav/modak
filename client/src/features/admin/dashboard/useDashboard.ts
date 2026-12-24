import { useQuery } from '@tanstack/react-query';

import { fetchDashboard as fetchDashboardApi } from '../../../services/apiAdmin';

export function useDashboard() {
  const {
    data: dashboard,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: fetchDashboardApi,
  });

  return { dashboard, isPending, error, refetch };
}
