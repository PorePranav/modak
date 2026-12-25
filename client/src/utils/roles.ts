import type { User } from '../types/types';

type RoleUser = Pick<User, 'role'> | null;

export function isStaff(user: RoleUser) {
  return user?.role === 'ADMIN' || user?.role === 'OPERATOR';
}

export function getStaffHome(user: RoleUser) {
  return user?.role === 'ADMIN' ? '/admin' : '/admin/orders';
}
