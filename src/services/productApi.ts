import { api } from './api';
import { Product } from '@/types';

export async function fetchProducts(params?: { categoryId?: string; search?: string; tag?: string }): Promise<Product[]> {
  const res = await api.get('/products', { params });
  return res.data.data.items;
}

export async function fetchProductDetail(id: string): Promise<Product> {
  const res = await api.get(`/products/${id}`);
  return res.data.data;
}

export async function createProduct(payload: Record<string, unknown>): Promise<Product> {
  const res = await api.post('/products', payload);
  return res.data.data;
}

export async function updateProduct(id: string, payload: Record<string, unknown>): Promise<Product> {
  const res = await api.patch(`/products/${id}`, payload);
  return res.data.data;
}

export async function setProductAvailability(id: string, isAvailable: boolean): Promise<Product> {
  const res = await api.patch(`/products/${id}/availability`, { isAvailable });
  return res.data.data;
}

export async function deleteProduct(id: string): Promise<void> {
  await api.delete(`/products/${id}`);
}
