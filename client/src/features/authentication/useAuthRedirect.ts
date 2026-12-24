import { useLocation } from 'react-router-dom';

import type { AddCartItemPayload, User } from '../../types/types';

export type AuthRedirectState = {
  from?: string;
  pendingItem?: AddCartItemPayload;
};

export function getLandingPath({ role }: User, from: string) {
  return role === 'ADMIN' && from === '/' ? '/admin' : from;
}

export function useAuthRedirect() {
  const location = useLocation();
  const state = (location.state ?? {}) as AuthRedirectState;

  return {
    from: state.from ?? '/',
    pendingItem: state.pendingItem,
    state,
  };
}
