import { api } from './api';
import { Voucher, UserVoucher } from '@/types';

export async function fetchVouchers(): Promise<Voucher[]> {
  const res = await api.get('/vouchers');
  return res.data.data;
}

export async function fetchMyVouchers(): Promise<UserVoucher[]> {
  const res = await api.get('/vouchers/mine');
  return res.data.data;
}

export async function saveVoucher(id: string): Promise<void> {
  await api.post(`/vouchers/${id}/save`);
}

export async function applyVoucher(code: string, subtotal: number): Promise<{ voucher: Voucher; discount: number }> {
  const res = await api.post('/vouchers/apply', { code, subtotal });
  return res.data.data;
}

export interface VoucherInput {
  code: string;
  description: string;
  discountType: 'percent' | 'amount';
  value: number;
  minOrderValue?: number;
  usageLimit?: number;
  isActive?: boolean;
}

export async function createVoucher(payload: VoucherInput): Promise<Voucher> {
  const res = await api.post('/vouchers', payload);
  return res.data.data;
}

export async function updateVoucher(id: string, payload: Partial<VoucherInput>): Promise<Voucher> {
  const res = await api.patch(`/vouchers/${id}`, payload);
  return res.data.data;
}

export async function deleteVoucher(id: string): Promise<void> {
  await api.delete(`/vouchers/${id}`);
}
