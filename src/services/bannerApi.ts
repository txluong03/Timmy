import { api } from './api';
import { Banner } from '@/types';

export async function fetchBanners(all = false): Promise<Banner[]> {
  const res = await api.get('/banners', { params: all ? { all: 'true' } : undefined });
  return res.data.data;
}

export interface BannerInput {
  imageUrl: string;
  title: string;
  subtitle?: string;
  linkTarget?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export async function createBanner(payload: BannerInput): Promise<Banner> {
  const res = await api.post('/banners', payload);
  return res.data.data;
}

export async function updateBanner(id: string, payload: Partial<BannerInput>): Promise<Banner> {
  const res = await api.patch(`/banners/${id}`, payload);
  return res.data.data;
}

export async function deleteBanner(id: string): Promise<void> {
  await api.delete(`/banners/${id}`);
}
