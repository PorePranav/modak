import { useState, type FormEvent } from 'react';

import { labelClass, primaryButton } from '../../../styles/classes';
import type { Operator } from '../../../types/adminTypes';
import PasswordInput from '../../../ui/PasswordInput';
import { useUpdateOperator } from './useUpdateOperator';

type ResetPasswordFormProps = {
  operator: Operator;
  onCloseModal?: () => void;
};

export default function ResetPasswordForm({
  operator,
  onCloseModal,
}: ResetPasswordFormProps) {
  const { updateOperator, isUpdating } = useUpdateOperator();
  const [password, setPassword] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateOperator(
      { operatorId: operator.id, newOperatorData: { password } },
      { onSuccess: onCloseModal },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          New password for {operator.name}
        </h2>
        <p className="text-muted">
          They are logged out everywhere and have to use the new password.
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="newPassword" className={labelClass}>
          New password (8 to 20 characters)
        </label>
        <PasswordInput
          id="newPassword"
          required
          minLength={8}
          maxLength={20}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <button type="submit" disabled={isUpdating} className={primaryButton}>
        {isUpdating ? 'Saving...' : 'Save password'}
      </button>
    </form>
  );
}
