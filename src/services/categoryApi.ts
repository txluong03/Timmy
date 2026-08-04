import { api } from './api';
import { Category } from '@/types';

export async function fetchCategories(): Promise<Category[]> {
  const res = await api.get('/categories');
  return res.data.data;
}

export async function createCategory(payload: { name: string; icon: string; sortOrder?: number }): Promise<Category> {
  const res = await api.post('/categories', payload);
  return res.data.data;
}

export async function updateCategory(id: string, payload: Partial<{ name: string; icon: string; sortOrder: number }>): Promise<Category> {
  const res = await api.patch(`/categories/${id}`, payload);
  return res.data.data;
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/categories/${id}`);
}
