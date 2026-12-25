import { useState, type ChangeEvent, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate } from 'react-router-dom';

import { inputClass, labelClass, primaryButton } from '../../styles/classes';
import PasswordInput from '../../ui/PasswordInput';
import PolicyLink from '../policies/PolicyLink';
import AuthCard from './AuthCard';
import { getLandingPath, useAuthRedirect } from './useAuthRedirect';
import { useSignup } from './useSignup';
import { useUser } from './useUser';

export default function Signup() {
  const { user } = useUser();
  const { signup, isPending } = useSignup();
  const { from, pendingItem, state } = useAuthRedirect();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  if (user) return <Navigate to={getLandingPath(user, from)} replace />;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    signup(formData);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;

    setFormData((prev) => ({ ...prev, [id]: value }));
  }

  return (
    <AuthCard
      title="Create an account"
      message={pendingItem && 'Sign up and we will add your item to the cart.'}
      footer={
        <>
          Already have an account?{' '}
          <Link
            viewTransition
            to="/login"
            state={state}
            replace
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="name" className={labelClass}>
            Name
          </label>
          <input
            type="text"
            id="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={50}
            value={formData.name}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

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
            autoComplete="new-password"
            required
            minLength={4}
            maxLength={20}
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirmPassword" className={labelClass}>
            Confirm password
          </label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            required
            value={formData.confirmPassword}
            onChange={handleChange}
          />
        </div>

        <p className="text-sm text-muted">
          By creating an account, you confirm that you are 18 or older and agree
          to our{' '}
          <PolicyLink to="/terms" newTab>
            terms
          </PolicyLink>{' '}
          and{' '}
          <PolicyLink to="/privacy" newTab>
            privacy policy
          </PolicyLink>
          .
        </p>

        <button
          type="submit"
          disabled={isPending}
          className={`${primaryButton} w-full`}
        >
          {isPending ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthCard>
  );
}
