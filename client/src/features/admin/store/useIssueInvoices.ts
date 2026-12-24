import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { issueMissingInvoices as issueInvoicesApi } from '../../../services/apiAdmin';
import type { IssuedInvoices } from '../../../types/adminTypes';

export function useIssueInvoices() {
  const queryClient = useQueryClient();

  const { mutate: issueInvoices, isPending: isIssuing } = useMutation<
    IssuedInvoices,
    Error,
    void
  >({
    mutationFn: issueInvoicesApi,
    onSuccess: ({ issued }) => {
      toast.success(
        `${issued} ${issued === 1 ? 'invoice' : 'invoices'} issued`,
      );
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not issue the invoices');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { issueInvoices, isIssuing };
}
