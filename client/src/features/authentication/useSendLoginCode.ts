import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { sendLoginCode as sendLoginCodeApi } from '../../services/apiAuth';
import type { PendingLogin } from './pendingLogin';

export function useSendLoginCode() {
  const { mutate: sendLoginCode, isPending: isSending } = useMutation<
    PendingLogin,
    Error,
    string
  >({
    mutationFn: async (email) => ({
      email,
      loginCodeId: await sendLoginCodeApi(email),
      sentAt: Date.now(),
    }),
    onError: (error) => {
      toast.error(error.message || 'Could not send the code');
    },
  });

  return { sendLoginCode, isSending };
}
