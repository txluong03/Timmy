import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from './prisma';
import { sendExpoPush, sendExpoPushBatch } from './push';

type DbClient = PrismaClient | Prisma.TransactionClient;

type NotifyInput = {
  title: string;
  body: string;
  type: 'order' | 'promo' | 'system' | 'reward';
  relatedEntityId?: string;
};

/** Tạo 1 dòng Notification trong DB + gửi push thật ngay tới thiết bị của user (nếu có pushToken). */
export async function notifyUser(db: DbClient, userId: string, input: NotifyInput) {
  const [notification, user] = await Promise.all([
    db.notification.create({ data: { userId, ...input } }),
    db.user.findUnique({ where: { id: userId }, select: { pushToken: true } }),
  ]);
  await sendExpoPush(user?.pushToken, { title: input.title, body: input.body, data: { type: input.type, relatedEntityId: input.relatedEntityId } });
  return notification;
}

/** Tạo Notification cho nhiều user cùng lúc (vd: toàn bộ admin) + gửi push hàng loạt. */
export async function notifyUsers(db: DbClient, userIds: string[], input: NotifyInput) {
  if (!userIds.length) return;
  const [, users] = await Promise.all([
    db.notification.createMany({ data: userIds.map((userId) => ({ userId, ...input })) }),
    db.user.findMany({ where: { id: { in: userIds } }, select: { pushToken: true } }),
  ]);
  await sendExpoPushBatch(users.map((u) => u.pushToken), { title: input.title, body: input.body, data: { type: input.type, relatedEntityId: input.relatedEntityId } });
}

/** Thông báo hệ thống/khuyến mãi tới TOÀN BỘ khách hàng (userId=null trong DB, nhưng push riêng từng token). */
export async function notifyBroadcast(input: NotifyInput) {
  const [notification, users] = await Promise.all([
    prisma.notification.create({ data: { userId: null, ...input } }),
    prisma.user.findMany({ where: { role: 'customer', pushToken: { not: null } }, select: { pushToken: true } }),
  ]);
  await sendExpoPushBatch(users.map((u) => u.pushToken), { title: input.title, body: input.body, data: { type: input.type } });
  return notification;
}
