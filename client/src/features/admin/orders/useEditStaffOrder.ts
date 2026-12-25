import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { editStaffOrder as editStaffOrderApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  EditStaffOrderPayload,
} from '../../../types/adminTypes';

export function useEditStaffOrder() {
  const queryClient = useQueryClient();

  const { mutate: editStaffOrder, isPending: isEditing } = useMutation<
    AdminOrderDetails,
    Error,
    EditStaffOrderPayload
  >({
    mutationFn: editStaffOrderApi,
    onSuccess: () => {
      toast.success('Order changed');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not change the order');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { editStaffOrder, isEditing };
}
