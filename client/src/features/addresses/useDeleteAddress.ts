import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { deleteAddress as deleteAddressApi } from '../../services/apiAddresses';

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  const { mutate: deleteAddress, isPending: isDeleting } = useMutation<
    void,
    Error,
    string
  >({
    mutationFn: deleteAddressApi,
    onSuccess: () => {
      toast.success('Address deleted');
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not delete the address');
    },
  });

  return { deleteAddress, isDeleting };
}
