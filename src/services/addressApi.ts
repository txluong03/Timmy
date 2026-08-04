import { api } from './api';
import { Address } from '@/types';

export async function fetchAddresses(): Promise<Address[]> {
  const res = await api.get('/addresses');
  return res.data.data;
}

export async function createAddress(payload: Omit<Address, 'id' | 'userId'>): Promise<Address> {
  const res = await api.post('/addresses', payload);
  return res.data.data;
}

export async function updateAddress(id: string, payload: Partial<Omit<Address, 'id' | 'userId'>>): Promise<Address> {
  const res = await api.patch(`/addresses/${id}`, payload);
  return res.data.data;
}

export async function deleteAddress(id: string): Promise<void> {
  await api.delete(`/addresses/${id}`);
}
