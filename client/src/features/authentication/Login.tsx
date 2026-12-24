import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { inputClass, labelClass, primaryButton } from '../../styles/classes';
import PasswordInput from '../../ui/PasswordInput';
import AuthCard from './AuthCard';
import { getLandingPath, useAuthRedirect } from './useAuthRedirect';
import { useLogin } from './useLogin';
import { useUser } from './useUser';

export default function Login() {
  const { user } = useUser();
  const { login, isPending } = useLogin();
  const { from, pendingItem, state } = useAuthRedirect();

  const [formData, setFormData] = useState({ email: '', password: '' });

  if (user) return <Navigate to={getLandingPath(user, from)} replace />;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    login(formData);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;

    setFormData((prev) => ({ ...prev, [id]: value }));
  }

  return (
    <AuthCard
      title="Log in"
      message={pendingItem && 'Log in and we will add your item to the cart.'}
      footer={
        <>
          New here?{' '}
          <Link
            viewTransition
            to="/signup"
            state={state}
            replace
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            required
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className={`${primaryButton} w-full`}
        >
          {isPending ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthCard>
  );
}
