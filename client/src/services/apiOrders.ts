import api from './api';
import type { Order, OrderPage } from '../types/types';

export async function fetchOrders({
  page,
  limit,
}: {
  page: number;
  limit: number;
}): Promise<OrderPage> {
  const { data } = await api.get('/orders', { params: { page, limit } });
  return {
    orders: data.data,
    total: data.total,
    page: data.page,
    limit: data.limit,
  };
}

export async function fetchOrder(orderId: string): Promise<Order> {
  const { data } = await api.get(`/orders/${orderId}`);
  return data.data;
}
