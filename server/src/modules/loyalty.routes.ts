import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { TIER_BENEFITS } from '../lib/membership';

const router = Router();

router.get(
  '/loyalty',
  requireAuth,
  asyncHandler(async (req, res) => {
    const [user, transactions] = await Promise.all([
      prisma.user.findUnique({ where: { id: req.user!.sub }, select: { points: true, memberTier: true } }),
      prisma.loyaltyTransaction.findMany({ where: { userId: req.user!.sub }, orderBy: { createdAt: 'desc' }, take: 50 }),
    ]);
    return ok(res, { points: user?.points ?? 0, memberTier: user?.memberTier ?? 'bronze', transactions, tierBenefits: TIER_BENEFITS });
  }),
);

export default router;
