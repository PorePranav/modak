import api, { type ApiError } from './api';
import type { LoginPayload, User } from '../types/types';

export async function sendLoginCode(email: string): Promise<string> {
  const { data } = await api.post('/auth/loginCode', { email });
  return data.data.loginCodeId;
}

export async function login(loginDetails: LoginPayload): Promise<User> {
  const { data } = await api.post('/auth/login', loginDetails);
  return data.data;
}

export async function updateName(name: string): Promise<User> {
  const { data } = await api.patch('/auth/me', { name });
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
