import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

router.get(
  '/vouchers',
  asyncHandler(async (_req, res) => {
    const now = new Date();
    const vouchers = await prisma.voucher.findMany({
      where: {
        isActive: true,
        OR: [{ startAt: null }, { startAt: { lte: now } }],
        AND: [{ OR: [{ endAt: null }, { endAt: { gte: now } }] }],
      },
      orderBy: { createdAt: 'desc' },
    });
    return ok(res, vouchers);
  }),
);

router.get(
  '/vouchers/mine',
  requireAuth,
  asyncHandler(async (req, res) => {
    const saved = await prisma.userVoucher.findMany({
      where: { userId: req.user!.sub },
      include: { voucher: true },
      orderBy: { savedAt: 'desc' },
    });
    return ok(res, saved);
  }),
);

router.post(
  '/vouchers/:id/save',
  requireAuth,
  asyncHandler(async (req, res) => {
    const voucher = await prisma.voucher.findUnique({ where: { id: req.params.id } });
    if (!voucher) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy mã giảm giá');
    const saved = await prisma.userVoucher.upsert({
      where: { userId_voucherId: { userId: req.user!.sub, voucherId: voucher.id } },
      create: { userId: req.user!.sub, voucherId: voucher.id },
      update: {},
    });
    return ok(res, saved, 'Đã lưu mã giảm giá vào ví ưu đãi');
  }),
);

router.post(
  '/vouchers/apply',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { code, subtotal } = req.body ?? {};
    if (!code || subtotal === undefined) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu mã giảm giá hoặc tổng tiền');

    const voucher = await prisma.voucher.findUnique({ where: { code: String(code).toUpperCase() } });
    const now = new Date();
    if (
      !voucher ||
      !voucher.isActive ||
      (voucher.startAt && voucher.startAt > now) ||
      (voucher.endAt && voucher.endAt < now) ||
      (voucher.usageLimit !== null && voucher.usedCount >= voucher.usageLimit)
    ) {
      throw new ApiError(422, 'VOUCHER_INVALID', 'Mã giảm giá không hợp lệ hoặc đã hết hạn');
    }
    if (Number(voucher.minOrderValue) > Number(subtotal)) {
      throw new ApiError(422, 'VOUCHER_MIN_ORDER', `Đơn hàng cần tối thiểu ${Number(voucher.minOrderValue).toLocaleString('vi-VN')}đ để dùng mã này`);
    }

    const discount =
      voucher.discountType === 'percent'
        ? Math.round((Number(subtotal) * Number(voucher.value)) / 100)
        : Number(voucher.value);

    return ok(res, { voucher, discount: Math.min(discount, Number(subtotal)) });
  }),
);

router.post(
  '/vouchers',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { code, description, discountType, value, minOrderValue, startAt, endAt, usageLimit } = req.body ?? {};
    if (!code || !description || !discountType || value === undefined) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập đầy đủ thông tin mã giảm giá');
    }
    const voucher = await prisma.voucher.create({
      data: {
        code: String(code).toUpperCase(),
        description,
        discountType,
        value,
        minOrderValue: minOrderValue ?? 0,
        startAt: startAt ? new Date(startAt) : null,
        endAt: endAt ? new Date(endAt) : null,
        usageLimit: usageLimit ?? null,
      },
    });
    return ok(res, voucher, 'Đã tạo mã giảm giá', 201);
  }),
);

router.patch(
  '/vouchers/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { description, value, minOrderValue, startAt, endAt, usageLimit, isActive } = req.body ?? {};
    const voucher = await prisma.voucher.update({
      where: { id: req.params.id },
      data: {
        description,
        value,
        minOrderValue,
        startAt: startAt ? new Date(startAt) : undefined,
        endAt: endAt ? new Date(endAt) : undefined,
        usageLimit,
        isActive,
      },
    });
    return ok(res, voucher, 'Đã cập nhật mã giảm giá');
  }),
);

router.delete(
  '/vouchers/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    await prisma.voucher.delete({ where: { id: req.params.id } });
    return ok(res, null, 'Đã xoá mã giảm giá');
  }),
);

export default router;
