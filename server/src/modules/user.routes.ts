import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok, paginated } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

router.patch(
  '/users/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { fullName, email, avatarUrl } = req.body ?? {};
    const user = await prisma.user.update({
      where: { id: req.user!.sub },
      data: {
        ...(fullName ? { fullName } : {}),
        ...(email !== undefined ? { email: email || null } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      },
    });
    return ok(res, user, 'Cập nhật hồ sơ thành công');
  }),
);

/** Đăng ký Expo Push Token của thiết bị hiện tại — gọi mỗi khi app khởi động/đăng nhập
 * để luôn gửi push notification thật tới đúng thiết bị đang dùng gần nhất. */
router.post(
  '/users/push-token',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { pushToken } = req.body ?? {};
    if (!pushToken || typeof pushToken !== 'string') {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu pushToken');
    }
    await prisma.user.update({ where: { id: req.user!.sub }, data: { pushToken } });
    return ok(res, null, 'Đã đăng ký nhận thông báo đẩy');
  }),
);

router.get(
  '/users',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);
    const search = String(req.query.search ?? '').trim();

    const where = {
      role: 'customer' as const,
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' as const } },
              { phone: { contains: search } },
            ],
          }
        : {}),
    };

    const [items, totalItems] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { _count: { select: { orders: true } } },
      }),
      prisma.user.count({ where }),
    ]);

    return paginated(res, items, { page, limit, totalItems });
  }),
);

router.get(
  '/users/:id',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { orders: { orderBy: { createdAt: 'desc' }, take: 20 } },
    });
    if (!user) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy khách hàng');
    const totalSpent = user.orders
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + Number(o.total), 0);
    return ok(res, { ...user, totalSpent });
  }),
);

export default router;
