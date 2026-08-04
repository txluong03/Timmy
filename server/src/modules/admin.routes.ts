import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function startOfWeek(d: Date) {
  const x = startOfDay(d);
  const day = x.getDay() === 0 ? 7 : x.getDay();
  x.setDate(x.getDate() - day + 1);
  return x;
}
function startOfMonth(d: Date) {
  const x = startOfDay(d);
  x.setDate(1);
  return x;
}

router.get(
  '/admin/dashboard',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (_req, res) => {
    const now = new Date();
    const completedWhere = { status: 'completed' as const };

    const [revenueToday, revenueWeek, revenueMonth, orderCount, pendingCount, customerCount, newCustomersMonth, topProducts] =
      await Promise.all([
        prisma.order.aggregate({ where: { ...completedWhere, createdAt: { gte: startOfDay(now) } }, _sum: { total: true } }),
        prisma.order.aggregate({ where: { ...completedWhere, createdAt: { gte: startOfWeek(now) } }, _sum: { total: true } }),
        prisma.order.aggregate({ where: { ...completedWhere, createdAt: { gte: startOfMonth(now) } }, _sum: { total: true } }),
        prisma.order.count(),
        prisma.order.count({ where: { status: 'pending' } }),
        prisma.user.count({ where: { role: 'customer' } }),
        prisma.user.count({ where: { role: 'customer', createdAt: { gte: startOfMonth(now) } } }),
        prisma.orderItem.groupBy({
          by: ['productId', 'productName'],
          _sum: { quantity: true, lineTotal: true },
          orderBy: { _sum: { quantity: 'desc' } },
          take: 5,
        }),
      ]);

    return ok(res, {
      revenue: {
        today: Number(revenueToday._sum.total ?? 0),
        week: Number(revenueWeek._sum.total ?? 0),
        month: Number(revenueMonth._sum.total ?? 0),
      },
      orderCount,
      pendingCount,
      customerCount,
      newCustomersMonth,
      topProducts: topProducts.map((p) => ({
        productId: p.productId,
        name: p.productName,
        quantitySold: p._sum.quantity ?? 0,
        revenue: Number(p._sum.lineTotal ?? 0),
      })),
    });
  }),
);

router.get(
  '/admin/reports',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (_req, res) => {
    const now = new Date();
    const sevenDaysAgo = new Date(startOfDay(now));
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [recentOrders, statusCounts, categorySales] = await Promise.all([
      prisma.order.findMany({
        where: { status: 'completed', createdAt: { gte: sevenDaysAgo } },
        select: { total: true, createdAt: true },
      }),
      prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.orderItem.findMany({
        where: { order: { status: 'completed' } },
        select: { lineTotal: true, product: { select: { category: { select: { name: true } } } } },
      }),
    ]);

    // Gộp doanh thu 7 ngày gần nhất theo từng ngày (kể cả ngày 0 đơn) để vẽ biểu đồ cột.
    const dayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const revenueByDay: Array<{ label: string; total: number }> = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const dayTotal = recentOrders
        .filter((o) => {
          const od = new Date(o.createdAt);
          return od.getFullYear() === d.getFullYear() && od.getMonth() === d.getMonth() && od.getDate() === d.getDate();
        })
        .reduce((s, o) => s + Number(o.total), 0);
      revenueByDay.push({ label: dayLabels[d.getDay()], total: dayTotal });
    }

    const categoryMap = new Map<string, number>();
    for (const item of categorySales) {
      const name = item.product.category.name;
      categoryMap.set(name, (categoryMap.get(name) ?? 0) + Number(item.lineTotal));
    }

    return ok(res, {
      revenueByDay,
      statusCounts: statusCounts.map((s) => ({ status: s.status, count: s._count._all })),
      categorySales: Array.from(categoryMap.entries()).map(([name, total]) => ({ name, total })),
    });
  }),
);

export default router;
