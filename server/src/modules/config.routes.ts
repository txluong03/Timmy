import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';

const router = Router();

router.get(
  '/config',
  asyncHandler(async (_req, res) => {
    const configs = await prisma.appConfig.findMany();
    const map: Record<string, string> = {};
    for (const c of configs) map[c.key] = c.value;
    return ok(res, map);
  }),
);

router.put(
  '/config/:key',
  requireAuth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { value } = req.body ?? {};
    const config = await prisma.appConfig.upsert({
      where: { key: req.params.key },
      update: { value: String(value ?? '') },
      create: { key: req.params.key, value: String(value ?? '') },
    });
    return ok(res, config, 'Đã cập nhật cấu hình');
  }),
);

export default router;
