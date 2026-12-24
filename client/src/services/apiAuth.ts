import api, { type ApiError } from './api';
import type { LoginPayload, SignupPayload, User } from '../types/types';

export async function login({ email, password }: LoginPayload): Promise<User> {
  const { data } = await api.post('/auth/login', { email, password });
  return data.data;
}

export async function signup(newUser: SignupPayload): Promise<User> {
  const { data } = await api.post('/auth/signup', newUser);
  return data.data;
}

export async function logout() {
  await api.post('/auth/logout');
}

export async function fetchUser(): Promise<User | null> {
  try {
    const { data } = await api.get('/auth/me');
    return data.data;
  } catch (err) {
    if ((err as ApiError).status === 401) return null;
    throw err;
  }
}
