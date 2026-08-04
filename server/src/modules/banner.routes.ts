import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

router.get(
  '/banners',
  asyncHandler(async (req, res) => {
    const showAll = req.query.all === 'true';
    const banners = await prisma.banner.findMany({
      where: showAll ? {} : { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    return ok(res, banners);
  }),
);

router.post(
  '/banners',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { imageUrl, title, subtitle, linkTarget, sortOrder } = req.body ?? {};
    const banner = await prisma.banner.create({
      data: { imageUrl, title, subtitle, linkTarget, sortOrder: sortOrder ?? 0 },
    });
    return ok(res, banner, 'Đã tạo banner', 201);
  }),
);

router.patch(
  '/banners/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { imageUrl, title, subtitle, linkTarget, sortOrder, isActive } = req.body ?? {};
    const banner = await prisma.banner.update({
      where: { id: req.params.id },
      data: { imageUrl, title, subtitle, linkTarget, sortOrder, isActive },
    });
    return ok(res, banner, 'Đã cập nhật banner');
  }),
);

router.delete(
  '/banners/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    await prisma.banner.delete({ where: { id: req.params.id } });
    return ok(res, null, 'Đã xoá banner');
  }),
);

export default router;
