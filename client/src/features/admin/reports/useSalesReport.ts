import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchSalesReport as fetchSalesReportApi } from '../../../services/apiAdmin';
import type { ReportParams } from '../../../types/adminTypes';

export function useSalesReport({ from, to, customerType }: ReportParams) {
  const {
    data: report,
    isPending,
    isPlaceholderData,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'sales-report', from, to, customerType],
    queryFn: () => fetchSalesReportApi({ from, to, customerType }),
    placeholderData: keepPreviousData,
  });

  return { report, isPending, isPlaceholderData, error, refetch };
}
