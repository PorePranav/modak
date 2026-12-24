import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { HiEye, HiEyeSlash } from 'react-icons/hi2';

import { inputClass } from '../styles/classes';

type PasswordInputProps = {
  id: string;
  value: string;
  autoComplete: 'current-password' | 'new-password';
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
};

export default function PasswordInput({
  id,
  value,
  autoComplete,
  onChange,
  required = false,
  minLength,
  maxLength,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <input
        type={showPassword ? 'text' : 'password'}
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        autoComplete={autoComplete}
        className={`${inputClass} pr-12`}
      />

      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-primary"
      >
        {showPassword ? (
          <HiEyeSlash className="h-5 w-5" />
        ) : (
          <HiEye className="h-5 w-5" />
        )}
      </button>
    </div>
  );
}
