import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';

const router = Router();
router.use('/cart', requireAuth);

router.get(
  '/cart',
  asyncHandler(async (req, res) => {
    const items = await prisma.cartItem.findMany({
      where: { userId: req.user!.sub },
      include: { product: { include: { variants: true, toppings: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return ok(res, items);
  }),
);

router.post(
  '/cart',
  asyncHandler(async (req, res) => {
    const { productId, variantName, toppingNames, quantity, note } = req.body ?? {};
    if (!productId) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu productId');

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.isAvailable) throw new ApiError(404, 'NOT_FOUND', 'Món ăn không còn phục vụ');

    const item = await prisma.cartItem.create({
      data: {
        userId: req.user!.sub,
        productId,
        variantName,
        toppingNames: toppingNames ?? [],
        quantity: quantity ?? 1,
        note,
      },
      include: { product: { include: { variants: true, toppings: true } } },
    });
    return ok(res, item, 'Đã thêm vào giỏ hàng', 201);
  }),
);

router.patch(
  '/cart/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.cartItem.findFirst({ where: { id: req.params.id, userId: req.user!.sub } });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy món trong giỏ hàng');

    const { quantity, note } = req.body ?? {};
    if (quantity !== undefined && quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: existing.id } });
      return ok(res, null, 'Đã xoá món khỏi giỏ hàng');
    }
    const item = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity, note },
      include: { product: { include: { variants: true, toppings: true } } },
    });
    return ok(res, item, 'Đã cập nhật giỏ hàng');
  }),
);

router.delete(
  '/cart/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.cartItem.findFirst({ where: { id: req.params.id, userId: req.user!.sub } });
    if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy món trong giỏ hàng');
    await prisma.cartItem.delete({ where: { id: existing.id } });
    return ok(res, null, 'Đã xoá món khỏi giỏ hàng');
  }),
);

router.delete(
  '/cart',
  asyncHandler(async (req, res) => {
    await prisma.cartItem.deleteMany({ where: { userId: req.user!.sub } });
    return ok(res, null, 'Đã xoá toàn bộ giỏ hàng');
  }),
);

export default router;
