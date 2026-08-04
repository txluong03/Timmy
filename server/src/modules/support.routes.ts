import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';
import { notifyUser, notifyUsers } from '../lib/notify';

const router = Router();
router.use('/support-tickets', requireAuth);

router.get(
  '/support-tickets',
  asyncHandler(async (req, res) => {
    if (req.user!.role === 'admin') {
      const tickets = await prisma.supportTicket.findMany({
        include: { user: { select: { fullName: true, phone: true } } },
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      });
      return ok(res, tickets);
    }
    const tickets = await prisma.supportTicket.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
    });
    return ok(res, tickets);
  }),
);

router.post(
  '/support-tickets',
  asyncHandler(async (req, res) => {
    const { subject, message } = req.body ?? {};
    if (!subject?.trim() || !message?.trim()) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập tiêu đề và nội dung');
    }
    const ticket = await prisma.supportTicket.create({
      data: { userId: req.user!.sub, subject: subject.trim(), message: message.trim() },
    });

    const admins = await prisma.user.findMany({ where: { role: 'admin' }, select: { id: true } });
    await notifyUsers(prisma, admins.map((a) => a.id), {
      title: 'Yêu cầu hỗ trợ mới',
      body: subject.trim(),
      type: 'system',
      relatedEntityId: ticket.id,
    });

    return ok(res, ticket, 'Đã gửi yêu cầu hỗ trợ, Timmy sẽ phản hồi sớm nhé!', 201);
  }),
);

router.patch(
  '/support-tickets/:id/respond',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { response } = req.body ?? {};
    if (!response?.trim()) throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập nội dung phản hồi');

    const ticket = await prisma.supportTicket.update({
      where: { id: req.params.id },
      data: { response: response.trim(), status: 'resolved' },
    });
    await notifyUser(prisma, ticket.userId, {
      title: `Yêu cầu hỗ trợ "${ticket.subject}" đã được phản hồi`,
      body: response.trim(),
      type: 'system',
      relatedEntityId: ticket.id,
    });
    return ok(res, ticket, 'Đã gửi phản hồi');
  }),
);

export default router;
