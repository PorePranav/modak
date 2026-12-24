import { login as loginApi } from '../../services/apiAuth';
import { useAuthenticate } from './useAuthenticate';

export function useLogin() {
  const { mutate: login, isPending } = useAuthenticate(
    loginApi,
    'Login failed',
  );

  return { login, isPending };
}
