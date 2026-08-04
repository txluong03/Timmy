import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return ok(res, categories);
  }),
);

router.post(
  '/categories',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { name, icon, sortOrder } = req.body ?? {};
    if (!name || !icon) throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập tên và icon danh mục');
    const category = await prisma.category.create({ data: { name, icon, sortOrder: sortOrder ?? 0 } });
    return ok(res, category, 'Đã tạo danh mục', 201);
  }),
);

router.patch(
  '/categories/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { name, icon, sortOrder } = req.body ?? {};
    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: { name, icon, sortOrder },
    });
    return ok(res, category, 'Đã cập nhật danh mục');
  }),
);

router.delete(
  '/categories/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    await prisma.category.delete({ where: { id: req.params.id } });
    return ok(res, null, 'Đã xoá danh mục');
  }),
);

export default router;
