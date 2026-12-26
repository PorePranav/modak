import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { removeShipment as removeShipmentApi } from '../../../services/apiAdmin';
import type { AdminOrderDetails } from '../../../types/adminTypes';

export function useRemoveShipment() {
  const queryClient = useQueryClient();

  const { mutate: removeShipment, isPending: isRemoving } = useMutation<
    AdminOrderDetails,
    Error,
    string
  >({
    mutationFn: removeShipmentApi,
    onSuccess: () => {
      toast.success('Shipment details removed');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not remove the shipment details');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { removeShipment, isRemoving };
}
