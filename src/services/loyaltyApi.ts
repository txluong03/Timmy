import { api } from './api';
import { LoyaltyTransaction, MemberTier, TierBenefit } from '@/types';

export interface LoyaltyData {
  points: number;
  memberTier: MemberTier;
  transactions: LoyaltyTransaction[];
  tierBenefits: TierBenefit[];
}

export async function fetchLoyalty(): Promise<LoyaltyData> {
  const res = await api.get('/loyalty');
  return res.data.data;
}
