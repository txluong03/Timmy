export type MemberTier = 'bronze' | 'silver' | 'gold';

export interface TierBenefit {
  tier: MemberTier;
  label: string;
  minPoints: number;
  /** Hệ số nhân điểm thưởng khi hoàn tất đơn (bronze x1, silver x1.2, gold x1.5). */
  pointsMultiplier: number;
  /** Đơn từ giá trị này (đ) trở lên được miễn phí giao hàng — null nghĩa là không áp dụng. */
  freeShipThreshold: number | null;
}

// Ngưỡng điểm lên hạng + quyền lợi từng hạng — dùng chung cho tính điểm thưởng (order status update)
// và miễn/giảm phí ship (order creation), tránh lặp số ma-thuật ở nhiều nơi.
export const TIER_BENEFITS: TierBenefit[] = [
  { tier: 'bronze', label: 'Đồng', minPoints: 0, pointsMultiplier: 1, freeShipThreshold: null },
  { tier: 'silver', label: 'Bạc', minPoints: 500, pointsMultiplier: 1.2, freeShipThreshold: 100000 },
  { tier: 'gold', label: 'Vàng', minPoints: 2000, pointsMultiplier: 1.5, freeShipThreshold: 0 },
];

export function getTierBenefit(tier: MemberTier): TierBenefit {
  return TIER_BENEFITS.find((t) => t.tier === tier) ?? TIER_BENEFITS[0];
}

export function resolveTierFromPoints(points: number): MemberTier {
  let resolved: MemberTier = 'bronze';
  for (const t of TIER_BENEFITS) {
    if (points >= t.minPoints) resolved = t.tier;
  }
  return resolved;
}

export function calculateDeliveryFee(baseFee: number, subtotal: number, tier: MemberTier): number {
  const benefit = getTierBenefit(tier);
  if (benefit.freeShipThreshold !== null && subtotal >= benefit.freeShipThreshold) return 0;
  return baseFee;
}

export function calculateEarnedPoints(total: number, tier: MemberTier): number {
  const benefit = getTierBenefit(tier);
  return Math.floor((total / 1000) * benefit.pointsMultiplier);
}
