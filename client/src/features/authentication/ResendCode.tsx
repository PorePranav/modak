import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import type { PendingLogin } from './pendingLogin';
import { useSendLoginCode } from './useSendLoginCode';

const RESEND_WAIT_SECONDS = 30;

type ResendCodeProps = {
  pendingLogin: PendingLogin;
  onCodeSent: (pendingLogin: PendingLogin) => void;
};

function getSecondsLeft(sentAt: number) {
  const secondsPassed = Math.floor((Date.now() - sentAt) / 1000);
  return Math.max(0, RESEND_WAIT_SECONDS - secondsPassed);
}

export default function ResendCode({
  pendingLogin: { email, sentAt },
  onCodeSent,
}: ResendCodeProps) {
  const { sendLoginCode, isSending } = useSendLoginCode();
  const [secondsLeft, setSecondsLeft] = useState(() => getSecondsLeft(sentAt));
  const isWaiting = secondsLeft > 0;

  useEffect(() => {
    if (!isWaiting) return;

    const timer = setInterval(
      () => setSecondsLeft(getSecondsLeft(sentAt)),
      1000,
    );
    return () => clearInterval(timer);
  }, [isWaiting, sentAt]);

  function handleResend() {
    sendLoginCode(email, {
      onSuccess: (newPendingLogin) => {
        toast.success('We sent you a new code');
        onCodeSent(newPendingLogin);
      },
    });
  }

  return (
    <p className="text-center text-sm text-muted">
      Not there yet? Check your spam folder, or{' '}
      {isWaiting ? (
        <span>ask for a new code in {secondsLeft} s</span>
      ) : (
        <button
          type="button"
          disabled={isSending}
          onClick={handleResend}
          className="font-bold text-primary underline-offset-4 hover:underline disabled:opacity-60"
        >
          {isSending ? 'sending...' : 'send a new code'}
        </button>
      )}
    </p>
  );
}
