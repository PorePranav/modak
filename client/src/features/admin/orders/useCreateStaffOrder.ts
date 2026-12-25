import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { createStaffOrder as createStaffOrderApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  CreateStaffOrderPayload,
} from '../../../types/adminTypes';

export function useCreateStaffOrder() {
  const queryClient = useQueryClient();

  const { mutate: createStaffOrder, isPending: isCreating } = useMutation<
    AdminOrderDetails,
    Error,
    CreateStaffOrderPayload
  >({
    mutationFn: createStaffOrderApi,
    onSuccess: () => {
      toast.success('Order added');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not add the order');
    },
  });

  return { createStaffOrder, isCreating };
}
