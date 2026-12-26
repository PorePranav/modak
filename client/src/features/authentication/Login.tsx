import { useState } from 'react';
import { Navigate } from 'react-router-dom';

import PolicyLink from '../policies/PolicyLink';
import AuthCard from './AuthCard';
import CodeForm from './CodeForm';
import EmailForm from './EmailForm';
import NameForm from './NameForm';
import {
  readPendingLogin,
  savePendingLogin,
  type PendingLogin,
} from './pendingLogin';
import { getLandingPath, useAuthRedirect } from './useAuthRedirect';
import { useUser } from './useUser';

export default function Login() {
  const { user } = useUser();
  const { from, pendingItem } = useAuthRedirect();
  const [pendingLogin, setPendingLogin] = useState(readPendingLogin);
  const [email, setEmail] = useState(pendingLogin?.email ?? '');

  if (user && !user.name)
    return (
      <AuthCard title="What is your name?">
        <NameForm />
      </AuthCard>
    );

  if (user) return <Navigate to={getLandingPath(user, from)} replace />;

  function changePendingLogin(newPendingLogin: PendingLogin | null) {
    savePendingLogin(newPendingLogin);
    setPendingLogin(newPendingLogin);
  }

  if (pendingLogin)
    return (
      <AuthCard
        title="Check your email"
        message={`Enter the 6-digit code we sent to ${pendingLogin.email}`}
        footer={
          <button
            type="button"
            onClick={() => changePendingLogin(null)}
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            Use a different email
          </button>
        }
      >
        <CodeForm pendingLogin={pendingLogin} onCodeSent={changePendingLogin} />
      </AuthCard>
    );

  return (
    <AuthCard
      title="Log in or sign up"
      message={
        pendingItem
          ? 'Enter your email and we will add your item to the cart.'
          : 'Enter your email and we will send you a code. No password needed.'
      }
      footer={
        <span className="block text-sm">
          By continuing, you confirm that you are 18 or older and agree to our{' '}
          <PolicyLink to="/terms" newTab>
            terms
          </PolicyLink>{' '}
          and{' '}
          <PolicyLink to="/privacy" newTab>
            privacy policy
          </PolicyLink>
          .
        </span>
      }
    >
      <EmailForm
        email={email}
        onEmailChange={setEmail}
        onCodeSent={changePendingLogin}
      />
    </AuthCard>
  );
}
