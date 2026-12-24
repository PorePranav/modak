import { useLocation } from 'react-router-dom';

import type { AddCartItemPayload } from '../../types/types';

export type AuthRedirectState = {
  from?: string;
  pendingItem?: AddCartItemPayload;
};

export function useAuthRedirect() {
  const location = useLocation();
  const state = (location.state ?? {}) as AuthRedirectState;

  return {
    from: state.from ?? '/',
    pendingItem: state.pendingItem,
    state,
  };
}
