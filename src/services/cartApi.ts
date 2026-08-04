import { api } from './api';
import { CartItem } from '@/types';

export async function fetchCart(): Promise<CartItem[]> {
  const res = await api.get('/cart');
  return res.data.data;
}

export async function addToCart(payload: {
  productId: string;
  variantName?: string;
  toppingNames?: string[];
  quantity?: number;
  note?: string;
}): Promise<CartItem> {
  const res = await api.post('/cart', payload);
  return res.data.data;
}

export async function updateCartItem(id: string, payload: { quantity?: number; note?: string }): Promise<CartItem | null> {
  const res = await api.patch(`/cart/${id}`, payload);
  return res.data.data;
}

export async function removeCartItem(id: string): Promise<void> {
  await api.delete(`/cart/${id}`);
}

export async function clearCart(): Promise<void> {
  await api.delete('/cart');
}
