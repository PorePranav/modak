import { useState, type FormEvent } from 'react';

import { inputClass, labelClass, primaryButton } from '../../styles/classes';
import type { PendingLogin } from './pendingLogin';
import ResendCode from './ResendCode';
import { useLogin } from './useLogin';

const CODE_LENGTH = 6;

type CodeFormProps = {
  pendingLogin: PendingLogin;
  onCodeSent: (pendingLogin: PendingLogin) => void;
};

export default function CodeForm({ pendingLogin, onCodeSent }: CodeFormProps) {
  const { login, isPending } = useLogin();
  const [code, setCode] = useState('');

  function submitCode(newCode: string) {
    login(
      { loginCodeId: pendingLogin.loginCodeId, code: newCode },
      { onError: () => setCode('') },
    );
  }

  function handleChange(value: string) {
    const newCode = value.replace(/\D/g, '').slice(0, CODE_LENGTH);

    setCode(newCode);
    if (newCode.length === CODE_LENGTH && newCode !== code) submitCode(newCode);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    submitCode(code);
  }

  function handleCodeSent(newPendingLogin: PendingLogin) {
    setCode('');
    onCodeSent(newPendingLogin);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="code" className={labelClass}>
          Code
        </label>
        <input
          type="text"
          id="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          required
          pattern="\d{6}"
          title="The 6-digit code from the email"
          readOnly={isPending}
          value={code}
          onChange={(e) => handleChange(e.target.value)}
          className={`${inputClass} text-center text-2xl font-bold tracking-[0.4em]`}
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButton} w-full`}
      >
        {isPending ? 'Logging in...' : 'Log in'}
      </button>
      <ResendCode
        key={pendingLogin.loginCodeId}
        pendingLogin={pendingLogin}
        onCodeSent={handleCodeSent}
      />
    </form>
  );
}
