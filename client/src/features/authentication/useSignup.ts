import { signup as signupApi } from '../../services/apiAuth';
import { useAuthenticate } from './useAuthenticate';

export function useSignup() {
  const { mutate: signup, isPending } = useAuthenticate(
    signupApi,
    'Signup failed',
  );

  return { signup, isPending };
}
