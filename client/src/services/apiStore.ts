import api from './api';
import type { Store } from '../types/types';

export async function fetchStore(): Promise<Store> {
  const { data } = await api.get('/store');
  return data.data;
}
