import { login as loginApi } from '../../services/apiAuth';
import type { LoginPayload } from '../../types/types';
import { savePendingLogin } from './pendingLogin';
import { useAuthenticate } from './useAuthenticate';

async function loginWithCode(loginDetails: LoginPayload) {
  const user = await loginApi(loginDetails);
  savePendingLogin(null);

  return user;
}

export function useLogin() {
  const { mutate: login, isPending } = useAuthenticate(
    loginWithCode,
    'Login failed',
  );

  return { login, isPending };
}
