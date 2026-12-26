import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { saveShipment as saveShipmentApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  SaveShipmentPayload,
} from '../../../types/adminTypes';

export function useSaveShipment() {
  const queryClient = useQueryClient();

  const { mutate: saveShipment, isPending: isSaving } = useMutation<
    AdminOrderDetails,
    Error,
    SaveShipmentPayload
  >({
    mutationFn: saveShipmentApi,
    onSuccess: () => {
      toast.success('Shipment details saved');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the shipment details');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return { saveShipment, isSaving };
}
