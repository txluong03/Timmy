import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';

const router = Router();
router.use('/addresses', requireAuth);

router.get(
  '/addresses',
  asyncHandler(async (req, res) => {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user!.sub },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
    return ok(res, addresses);
  }),
);

router.post(
  '/addresses',
  asyncHandler(async (req, res) => {
    const { label, recipientName, phone, addressLine, note, isDefault } = req.body ?? {};
    if (!label || !recipientName || !phone || !addressLine) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập đầy đủ thông tin địa chỉ');
    }
    if (isDefault) {
      await prisma.address.updateMany({ where: { userId: req.user!.sub }, data: { isDefault: false } });
    }
    const address = await prisma.address.create({
      data: { userId: req.user!.sub, label, recipientName, phone, addressLine, note, isDefault: !!isDefault },
    });
    return ok(res, address, 'Đã thêm địa chỉ', 201);
  }),
);

router.patch(
  '/addresses/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.address.findFirst({ where: { id: req.params.id, userId: req.user!.sub } });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy địa chỉ');

    const { label, recipientName, phone, addressLine, note, isDefault } = req.body ?? {};
    if (isDefault) {
      await prisma.address.updateMany({ where: { userId: req.user!.sub }, data: { isDefault: false } });
    }
    const address = await prisma.address.update({
      where: { id: existing.id },
      data: { label, recipientName, phone, addressLine, note, isDefault },
    });
    return ok(res, address, 'Đã cập nhật địa chỉ');
  }),
);

router.delete(
  '/addresses/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.address.findFirst({ where: { id: req.params.id, userId: req.user!.sub } });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy địa chỉ');
    await prisma.address.delete({ where: { id: existing.id } });
    return ok(res, null, 'Đã xoá địa chỉ');
  }),
);

export default router;
