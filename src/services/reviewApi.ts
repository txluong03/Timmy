import { api } from './api';
import { Review } from '@/types';

export async function fetchProductReviews(productId: string): Promise<Review[]> {
  const res = await api.get(`/reviews/product/${productId}`);
  return res.data.data;
}

export async function createReview(payload: { orderId: string; productId: string; rating: number; comment?: string }): Promise<Review> {
  const res = await api.post('/reviews', payload);
  return res.data.data;
}

export async function fetchAdminReviews(): Promise<Review[]> {
  const res = await api.get('/reviews/admin');
  return res.data.data;
}

export async function setReviewHidden(id: string, isHidden: boolean): Promise<Review> {
  const res = await api.patch(`/reviews/${id}/hide`, { isHidden });
  return res.data.data;
}
