import { api } from './api';
import { Favorite } from '@/types';

export async function fetchFavorites(): Promise<Favorite[]> {
  const res = await api.get('/favorites');
  return res.data.data;
}

export async function toggleFavorite(productId: string): Promise<{ isFavorite: boolean }> {
  const res = await api.post(`/favorites/${productId}/toggle`);
  return res.data.data;
}
