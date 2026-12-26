import type { FormEvent } from 'react';

import { inputClass, labelClass, primaryButton } from '../../styles/classes';
import type { PendingLogin } from './pendingLogin';
import { useSendLoginCode } from './useSendLoginCode';

type EmailFormProps = {
  email: string;
  onEmailChange: (email: string) => void;
  onCodeSent: (pendingLogin: PendingLogin) => void;
};

export default function EmailForm({
  email,
  onEmailChange,
  onCodeSent,
}: EmailFormProps) {
  const { sendLoginCode, isSending } = useSendLoginCode();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendLoginCode(email.trim(), { onSuccess: onCodeSent });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          type="email"
          id="email"
          autoComplete="email"
          autoFocus
          required
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isSending}
        className={`${primaryButton} w-full`}
      >
        {isSending ? 'Sending code...' : 'Continue'}
      </button>
    </form>
  );
}
