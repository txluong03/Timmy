import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';
import { notifyBroadcast } from '../lib/notify';

const router = Router();
router.use('/notifications', requireAuth);

router.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    const notifications = await prisma.notification.findMany({
      where: { OR: [{ userId: req.user!.sub }, { userId: null }] },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return ok(res, notifications);
  }),
);

router.patch(
  '/notifications/:id/read',
  asyncHandler(async (req, res) => {
    const notification = await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true },
    });
    return ok(res, notification);
  }),
);

router.patch(
  '/notifications/read-all',
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({ where: { userId: req.user!.sub, isRead: false }, data: { isRead: true } });
    return ok(res, null, 'Đã đánh dấu tất cả là đã đọc');
  }),
);

router.post(
  '/notifications/broadcast',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { title, body, type } = req.body ?? {};
    const notification = await notifyBroadcast({ title, body, type: type ?? 'promo' });
    return ok(res, notification, 'Đã gửi thông báo tới toàn bộ khách hàng', 201);
  }),
);

export default router;
