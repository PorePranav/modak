import api from './api';
import type {
  AddCartItemPayload,
  Cart,
  UpdateCartItemPayload,
} from '../types/types';

export async function fetchCart(): Promise<Cart> {
  const { data } = await api.get('/cart');
  return data.data;
}

export async function addCartItem(newItem: AddCartItemPayload) {
  await api.post('/cart', newItem);
}

export async function updateCartItem({
  cartItemId,
  quantity,
}: UpdateCartItemPayload) {
  await api.patch(`/cart/item/${cartItemId}`, { quantity });
}

export async function removeCartItem(cartItemId: string) {
  await api.delete(`/cart/item/${cartItemId}`);
}

export async function clearCart() {
  await api.delete('/cart');
}
