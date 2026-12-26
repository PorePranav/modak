import type { ConfirmLocationPayload } from '../types/types';
import api from './api';

export async function fetchLocationStatus(code: string): Promise<string> {
  const { data } = await api.get(`/locations/${encodeURIComponent(code)}`);
  return data.status;
}

export async function confirmLocation({
  code,
  location,
}: ConfirmLocationPayload) {
  await api.put(`/locations/${encodeURIComponent(code)}`, location);
}
