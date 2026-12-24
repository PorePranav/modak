import api from './api';
import type {
  CreatedOrder,
  CreateOrderPayload,
  VerifyPaymentPayload,
} from '../types/types';

export async function createOrder(
  newOrder: CreateOrderPayload,
): Promise<CreatedOrder> {
  const { data } = await api.post('/payments/createOrder', newOrder);
  return data.data;
}

export async function verifyPayment(payment: VerifyPaymentPayload) {
  await api.post('/payments/verify', payment);
}
