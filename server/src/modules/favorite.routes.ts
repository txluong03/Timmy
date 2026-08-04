import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';

const router = Router();
router.use('/favorites', requireAuth);

router.get(
  '/favorites',
  asyncHandler(async (req, res) => {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user!.sub },
      include: { product: { include: { variants: true, toppings: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return ok(res, favorites);
  }),
);

router.post(
  '/favorites/:productId/toggle',
  asyncHandler(async (req, res) => {
    const existing = await prisma.favorite.findUnique({
      where: { userId_productId: { userId: req.user!.sub, productId: req.params.productId } },
    });
    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return ok(res, { isFavorite: false }, 'Đã bỏ yêu thích');
    }
    await prisma.favorite.create({ data: { userId: req.user!.sub, productId: req.params.productId } });
    return ok(res, { isFavorite: true }, 'Đã thêm vào yêu thích');
  }),
);

export default router;
