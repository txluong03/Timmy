import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

router.get(
  '/delivery-zones',
  asyncHandler(async (req, res) => {
    const showAll = req.query.all === 'true';
    const zones = await prisma.deliveryZone.findMany({
      where: showAll ? {} : { isActive: true },
      orderBy: { fee: 'asc' },
    });
    return ok(res, zones);
  }),
);

router.post(
  '/delivery-zones',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { name, fee } = req.body ?? {};
    if (!name || fee === undefined) throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập tên khu vực và phí giao hàng');
    const zone = await prisma.deliveryZone.create({ data: { name, fee } });
    return ok(res, zone, 'Đã tạo khu vực giao hàng', 201);
  }),
);

router.patch(
  '/delivery-zones/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { name, fee, isActive } = req.body ?? {};
    const zone = await prisma.deliveryZone.update({ where: { id: req.params.id }, data: { name, fee, isActive } });
    return ok(res, zone, 'Đã cập nhật khu vực giao hàng');
  }),
);

router.delete(
  '/delivery-zones/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    await prisma.deliveryZone.delete({ where: { id: req.params.id } });
    return ok(res, null, 'Đã xoá khu vực giao hàng');
  }),
);

export default router;
