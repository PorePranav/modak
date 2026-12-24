import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchSalesReport as fetchSalesReportApi } from '../../../services/apiAdmin';
import type { ReportPeriod } from '../../../types/adminTypes';

export function useSalesReport({ from, to }: ReportPeriod) {
  const {
    data: report,
    isPending,
    isPlaceholderData,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'sales-report', from, to],
    queryFn: () => fetchSalesReportApi({ from, to }),
    placeholderData: keepPreviousData,
  });

  return { report, isPending, isPlaceholderData, error, refetch };
}
