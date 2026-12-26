import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { bookRider as bookRiderApi } from '../../../services/apiAdmin';
import type {
  AdminOrderDetails,
  BookRiderPayload,
} from '../../../types/adminTypes';

export function useBookRider() {
  const queryClient = useQueryClient();

  const { mutate: bookRider, isPending: isBooking } = useMutation<
    AdminOrderDetails,
    Error,
    BookRiderPayload
  >({
    mutationFn: bookRiderApi,
    onSuccess: ({ riderBookings }) => {
      if (riderBookings[0]?.status === 'UNCONFIRMED')
        toast.error('Borzo did not confirm the booking. Check the order');
      else toast.success('Rider booked');

      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not book a rider');
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['riderQuote'] });
    },
  });

  return { bookRider, isBooking };
}
