import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok, paginated } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

const productInclude = { variants: true, toppings: true, category: true, images: { orderBy: { sortOrder: 'asc' as const } } } as const;

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 50);
    const { categoryId, search, tag } = req.query as Record<string, string | undefined>;

    const where = {
      ...(categoryId ? { categoryId } : {}),
      ...(tag ? { tag: tag as never } : {}),
      ...(search ? { name: { contains: search, mode: 'insensitive' as const } } : {}),
    };

    const [items, totalItems] = await Promise.all([
      prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return paginated(res, items, { page, limit, totalItems });
  }),
);

router.get(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        ...productInclude,
        reviews: { where: { isHidden: false }, orderBy: { createdAt: 'desc' }, take: 20, include: { user: { select: { fullName: true, avatarUrl: true } } } },
      },
    });
    if (!product) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy món ăn');
    const ratingCount = product.reviews.length;
    const ratingAvg = ratingCount ? product.reviews.reduce((s, r) => s + r.rating, 0) / ratingCount : 0;
    return ok(res, { ...product, ratingAvg, ratingCount });
  }),
);

router.post(
  '/products',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { categoryId, name, description, imageUrl, basePrice, tag, stock, variants, toppings, images } = req.body ?? {};
    if (!categoryId || !name || !imageUrl || basePrice === undefined) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập đầy đủ thông tin món ăn');
    }
    const product = await prisma.product.create({
      data: {
        categoryId,
        name,
        description,
        imageUrl,
        basePrice,
        tag: tag ?? 'none',
        stock: stock ?? null,
        variants: variants?.length ? { create: variants } : undefined,
        toppings: toppings?.length ? { create: toppings } : undefined,
        images: images?.length ? { create: images.map((url: string, i: number) => ({ imageUrl: url, sortOrder: i })) } : undefined,
      },
      include: productInclude,
    });
    return ok(res, product, 'Đã thêm món ăn', 201);
  }),
);

router.patch(
  '/products/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { categoryId, name, description, imageUrl, basePrice, tag, stock } = req.body ?? {};
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: { categoryId, name, description, imageUrl, basePrice, tag, stock },
      include: productInclude,
    });
    return ok(res, product, 'Đã cập nhật món ăn');
  }),
);

router.patch(
  '/products/:id/availability',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { isAvailable } = req.body ?? {};
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: { isAvailable: !!isAvailable },
    });
    return ok(res, product, product.isAvailable ? 'Đã mở bán lại' : 'Đã tạm ẩn món (hết hàng)');
  }),
);

router.delete(
  '/products/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    await prisma.product.delete({ where: { id: req.params.id } });
    return ok(res, null, 'Đã xoá món ăn');
  }),
);

export default router;
