import { api } from './api';
import { WalletTransaction } from '@/types';

export interface WalletData {
  balance: number;
  transactions: WalletTransaction[];
}

export interface TopupRequest {
  requestId: string;
  amount: number;
  code: string;
  expiresAt: string;
  qrUrl: string;
  bankAccount: { accountNumber: string; bank: string; accountName: string };
}

export interface TopupCheckResult {
  matched: boolean;
  balance?: number;
}

export async function fetchWallet(): Promise<WalletData> {
  const res = await api.get('/wallet');
  return res.data.data;
}

export async function createTopupRequest(amount: number): Promise<TopupRequest> {
  const res = await api.post('/wallet/topup/create', { amount });
  return res.data.data;
}

export async function checkTopupRequest(requestId: string): Promise<TopupCheckResult> {
  const res = await api.post(`/wallet/topup/${requestId}/check`);
  return res.data.data;
}
