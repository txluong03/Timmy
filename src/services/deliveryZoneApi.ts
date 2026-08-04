import { api } from './api';
import { DeliveryZone } from '@/types';

export async function fetchDeliveryZones(all = false): Promise<DeliveryZone[]> {
  const res = await api.get('/delivery-zones', { params: all ? { all: 'true' } : undefined });
  return res.data.data;
}

export async function createDeliveryZone(payload: { name: string; fee: number }): Promise<DeliveryZone> {
  const res = await api.post('/delivery-zones', payload);
  return res.data.data;
}

export async function updateDeliveryZone(id: string, payload: Partial<{ name: string; fee: number; isActive: boolean }>): Promise<DeliveryZone> {
  const res = await api.patch(`/delivery-zones/${id}`, payload);
  return res.data.data;
}

export async function deleteDeliveryZone(id: string): Promise<void> {
  await api.delete(`/delivery-zones/${id}`);
}
