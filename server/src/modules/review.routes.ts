import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

router.post(
  '/reviews',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { orderId, productId, rating, comment, imageUrl } = req.body ?? {};
    if (!orderId || !productId || !rating) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu thông tin đánh giá');
    }
    const order = await prisma.order.findFirst({ where: { id: orderId, userId: req.user!.sub, status: 'completed' } });
    if (!order) throw new ApiError(404, 'NOT_FOUND', 'Chỉ có thể đánh giá đơn hàng đã hoàn tất');

    const review = await prisma.review.create({
      data: { userId: req.user!.sub, orderId, productId, rating, comment, imageUrl },
    });
    return ok(res, review, 'Cảm ơn bạn đã đánh giá!', 201);
  }),
);

router.get(
  '/reviews/product/:productId',
  asyncHandler(async (req, res) => {
    const reviews = await prisma.review.findMany({
      where: { productId: req.params.productId, isHidden: false },
      include: { user: { select: { fullName: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return ok(res, reviews);
  }),
);

router.get(
  '/reviews/admin',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (_req, res) => {
    const reviews = await prisma.review.findMany({
      include: { user: { select: { fullName: true } }, product: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return ok(res, reviews);
  }),
);

router.patch(
  '/reviews/:id/hide',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { isHidden } = req.body ?? {};
    const review = await prisma.review.update({ where: { id: req.params.id }, data: { isHidden: !!isHidden } });
    return ok(res, review, isHidden ? 'Đã ẩn đánh giá' : 'Đã hiện lại đánh giá');
  }),
);

export default router;
