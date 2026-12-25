import { useLocation } from 'react-router-dom';

import type { AddCartItemPayload, User } from '../../types/types';
import { getStaffHome, isStaff } from '../../utils/roles';

export type AuthRedirectState = {
  from?: string;
  pendingItem?: AddCartItemPayload;
};

export function getLandingPath(user: User, from: string) {
  return isStaff(user) && from === '/' ? getStaffHome(user) : from;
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
