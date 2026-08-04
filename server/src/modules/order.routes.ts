import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok, paginated } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { requireRole } from '../middlewares/rbac';
import { calculateDeliveryFee, calculateEarnedPoints, resolveTierFromPoints } from '../lib/membership';
import { notifyUser } from '../lib/notify';

const router = Router();
router.use('/orders', requireAuth);

const DEFAULT_DELIVERY_FEE = 15000;
const orderInclude = {
  items: true,
  address: true,
  voucher: true,
  driver: true,
  deliveryZone: true,
  statusHistory: { orderBy: { createdAt: 'asc' as const } },
} as const;

interface CreateOrderItemInput {
  productId: string;
  variantName?: string;
  toppingNames?: string[];
  quantity: number;
  note?: string;
}

function generateOrderCode(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `TCT${Date.now().toString().slice(-6)}${rand}`;
}

router.post(
  '/orders',
  asyncHandler(async (req, res) => {
    const { addressId, deliveryMethod, paymentMethod, deliveryZoneId, voucherCode, note } = req.body ?? {};
    const items = (req.body?.items ?? []) as CreateOrderItemInput[];
    if (!items.length) throw new ApiError(422, 'VALIDATION_ERROR', 'Giỏ hàng đang trống');
    if (deliveryMethod === 'delivery' && !addressId) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng chọn địa chỉ giao hàng');
    }

    const productIds: string[] = [...new Set(items.map((i) => i.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { variants: true, toppings: true },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    // Gộp số lượng đặt theo từng món để kiểm tra tồn kho đúng (khách có thể đặt cùng 1 món 2 lần
    // với topping khác nhau trong cùng đơn).
    const quantityByProduct = new Map<string, number>();
    for (const i of items) {
      quantityByProduct.set(i.productId, (quantityByProduct.get(i.productId) ?? 0) + (i.quantity ?? 1));
    }
    for (const [productId, qty] of quantityByProduct) {
      const product = productMap.get(productId);
      if (product?.stock !== null && product?.stock !== undefined && product.stock < qty) {
        throw new ApiError(422, 'OUT_OF_STOCK', `"${product.name}" chỉ còn ${product.stock} phần, không đủ số lượng bạn đặt`);
      }
    }

    const orderItemsData = items.map((i) => {
      const product = productMap.get(i.productId);
      if (!product || !product.isAvailable) throw new ApiError(404, 'NOT_FOUND', `Món ăn không còn phục vụ: ${i.productId}`);

      const variant = product.variants.find((v) => v.name === i.variantName);
      const toppings = product.toppings.filter((t) => (i.toppingNames ?? []).includes(t.name));
      const unitPrice =
        Number(product.basePrice) + (variant ? Number(variant.priceDelta) : 0) + toppings.reduce((s, t) => s + Number(t.price), 0);
      const quantity = i.quantity ?? 1;

      return {
        productId: product.id,
        productName: product.name,
        variantName: i.variantName ?? null,
        toppings: toppings.map((t) => ({ name: t.name, price: Number(t.price) })),
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
        note: i.note,
      };
    });

    const subtotal = orderItemsData.reduce((s: number, i: { lineTotal: number }) => s + i.lineTotal, 0);

    const currentUser = await prisma.user.findUnique({ where: { id: req.user!.sub }, select: { memberTier: true, walletBalance: true } });
    if (!currentUser) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy người dùng');

    let deliveryFee = 0;
    let resolvedZoneId: string | null = null;
    if (deliveryMethod !== 'pickup') {
      if (deliveryZoneId) {
        const zone = await prisma.deliveryZone.findUnique({ where: { id: deliveryZoneId } });
        if (!zone || !zone.isActive) throw new ApiError(422, 'VALIDATION_ERROR', 'Khu vực giao hàng không hợp lệ');
        deliveryFee = Number(zone.fee);
        resolvedZoneId = zone.id;
      } else {
        deliveryFee = DEFAULT_DELIVERY_FEE;
      }
      // Ưu đãi miễn/giảm phí ship theo hạng thành viên (Bạc: đơn từ 100k, Vàng: luôn miễn phí).
      deliveryFee = calculateDeliveryFee(deliveryFee, subtotal, currentUser.memberTier);
    }

    let discount = 0;
    let voucher = null;
    if (voucherCode) {
      voucher = await prisma.voucher.findUnique({ where: { code: String(voucherCode).toUpperCase() } });
      if (voucher && voucher.isActive && Number(voucher.minOrderValue) <= subtotal) {
        discount =
          voucher.discountType === 'percent'
            ? Math.round((subtotal * Number(voucher.value)) / 100)
            : Number(voucher.value);
        discount = Math.min(discount, subtotal);
      } else {
        voucher = null;
      }
    }

    const total = subtotal - discount + deliveryFee;

    if (paymentMethod === 'wallet' && Number(currentUser.walletBalance) < total) {
      throw new ApiError(422, 'INSUFFICIENT_BALANCE', 'Số dư Ví Timmy không đủ để thanh toán đơn này, vui lòng nạp thêm hoặc chọn phương thức khác');
    }

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          code: generateOrderCode(),
          userId: req.user!.sub,
          addressId: deliveryMethod === 'delivery' ? addressId : null,
          deliveryMethod: deliveryMethod ?? 'delivery',
          paymentMethod: paymentMethod ?? 'cash',
          status: 'pending',
          subtotal,
          discount,
          deliveryFee,
          deliveryZoneId: resolvedZoneId,
          total,
          note,
          voucherId: voucher?.id,
          items: { create: orderItemsData },
        },
        include: orderInclude,
      });
      if (voucher) {
        await tx.voucher.update({ where: { id: voucher.id }, data: { usedCount: { increment: 1 } } });
        await tx.userVoucher.updateMany({
          where: { userId: req.user!.sub, voucherId: voucher.id },
          data: { isUsed: true, usedAt: new Date() },
        });
      }
      for (const [productId, qty] of quantityByProduct) {
        const product = productMap.get(productId);
        if (product?.stock !== null && product?.stock !== undefined) {
          await tx.product.update({ where: { id: productId }, data: { stock: { decrement: qty } } });
        }
      }
      if (paymentMethod === 'wallet') {
        await tx.user.update({ where: { id: req.user!.sub }, data: { walletBalance: { decrement: total } } });
        await tx.walletTransaction.create({
          data: { userId: req.user!.sub, amount: total, type: 'payment', orderId: created.id, note: `Thanh toán đơn ${created.code}` },
        });
      }
      await tx.orderStatusHistory.create({ data: { orderId: created.id, status: 'pending' } });
      await tx.cartItem.deleteMany({ where: { userId: req.user!.sub } });
      await notifyUser(tx, req.user!.sub, {
        title: 'Đơn hàng đã được tiếp nhận',
        body: `Timmy đã nhận đơn ${created.code}, đang chuẩn bị món ngon cho bạn!`,
        type: 'order',
        relatedEntityId: created.id,
      });
      return created;
    });

    return ok(res, order, 'Đặt hàng thành công', 201);
  }),
);

router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const orders = await prisma.order.findMany({
      where: { userId: req.user!.sub },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
    return ok(res, orders);
  }),
);

router.get(
  '/orders/admin/list',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);
    const status = req.query.status as string | undefined;
    const where = status ? { status: status as never } : {};

    const [items, totalItems] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { ...orderInclude, user: { select: { fullName: true, phone: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);
    return paginated(res, items, { page, limit, totalItems });
  }),
);

router.get(
  '/orders/:id',
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { ...orderInclude, user: { select: { fullName: true, phone: true } } },
    });
    if (!order) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đơn hàng');
    if (order.userId !== req.user!.sub && req.user!.role !== 'admin') {
      throw new ApiError(403, 'FORBIDDEN', 'Bạn không có quyền xem đơn hàng này');
    }
    return ok(res, order);
  }),
);

router.post(
  '/orders/:id/reorder',
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findFirst({ where: { id: req.params.id, userId: req.user!.sub }, include: { items: true } });
    if (!order) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đơn hàng');

    await prisma.cartItem.createMany({
      data: order.items.map((i) => ({
        userId: req.user!.sub,
        productId: i.productId,
        variantName: i.variantName,
        toppingNames: Array.isArray(i.toppings) ? (i.toppings as Array<{ name: string }>).map((t) => t.name) : [],
        quantity: i.quantity,
        note: i.note,
      })),
    });
    return ok(res, null, 'Đã thêm lại các món vào giỏ hàng');
  }),
);

router.patch(
  '/orders/:id/cancel',
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findFirst({ where: { id: req.params.id, userId: req.user!.sub }, include: { items: true } });
    if (!order) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đơn hàng');
    if (order.status !== 'pending') throw new ApiError(422, 'ORDER_NOT_CANCELLABLE', 'Đơn hàng đang xử lý, không thể huỷ');

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.order.update({ where: { id: order.id }, data: { status: 'cancelled' } });
      // Hoàn lại tồn kho cho các món có theo dõi số lượng khi khách tự huỷ đơn.
      for (const item of order.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId }, select: { stock: true } });
        if (product?.stock !== null && product?.stock !== undefined) {
          await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        }
      }
      if (order.paymentMethod === 'wallet') {
        await tx.user.update({ where: { id: order.userId }, data: { walletBalance: { increment: order.total } } });
        await tx.walletTransaction.create({
          data: { userId: order.userId, amount: Number(order.total), type: 'refund', orderId: order.id, note: `Hoàn tiền đơn ${order.code} bị huỷ` },
        });
      }
      await tx.orderStatusHistory.create({ data: { orderId: order.id, status: 'cancelled', note: 'Khách hàng tự huỷ đơn' } });
      return result;
    });
    return ok(res, updated, 'Đã huỷ đơn hàng');
  }),
);

router.patch(
  '/orders/:id/status',
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { status } = req.body ?? {};
    const validStatuses = ['pending', 'preparing', 'delivering', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) throw new ApiError(422, 'VALIDATION_ERROR', 'Trạng thái không hợp lệ');

    const order = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!order) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đơn hàng');

    const updated = await prisma.$transaction(async (tx) => {
      let driverId: string | undefined;
      if (status === 'delivering' && !order.driverId) {
        const availableDrivers = await tx.driver.findMany({ where: { isActive: true } });
        if (availableDrivers.length) {
          driverId = availableDrivers[Math.floor(Math.random() * availableDrivers.length)].id;
        }
      }

      const result = await tx.order.update({ where: { id: order.id }, data: { status, ...(driverId ? { driverId } : {}) } });
      await tx.orderStatusHistory.create({ data: { orderId: order.id, status } });

      if (status === 'completed' && order.status !== 'completed') {
        const currentUser = await tx.user.findUnique({ where: { id: order.userId } });
        const points = calculateEarnedPoints(Number(order.total), currentUser?.memberTier ?? 'bronze');
        const updatedUser = await tx.user.update({ where: { id: order.userId }, data: { points: { increment: points } } });
        await tx.loyaltyTransaction.create({
          data: { userId: order.userId, orderId: order.id, points, type: 'earn', note: `Tích điểm đơn ${order.code}` },
        });
        const newTier = resolveTierFromPoints(updatedUser.points);
        if (newTier !== updatedUser.memberTier) await tx.user.update({ where: { id: updatedUser.id }, data: { memberTier: newTier } });
        if (order.driverId) {
          await tx.driver.update({ where: { id: order.driverId }, data: { totalDeliveries: { increment: 1 } } });
        }
      }

      if (status === 'cancelled' && order.status !== 'cancelled' && order.paymentMethod === 'wallet') {
        await tx.user.update({ where: { id: order.userId }, data: { walletBalance: { increment: order.total } } });
        await tx.walletTransaction.create({
          data: { userId: order.userId, amount: Number(order.total), type: 'refund', orderId: order.id, note: `Hoàn tiền đơn ${order.code} bị huỷ` },
        });
      }

      const statusLabel: Record<string, string> = {
        pending: 'đã tiếp nhận',
        preparing: 'đang được chuẩn bị',
        delivering: 'đang được giao',
        completed: 'đã hoàn tất',
        cancelled: 'đã bị huỷ',
      };
      await notifyUser(tx, order.userId, {
        title: `Đơn hàng ${order.code} ${statusLabel[status]}`,
        body:
          status === 'completed'
            ? `Cảm ơn bạn đã ủng hộ Timmy! Bạn vừa nhận thêm điểm thưởng cho đơn ${order.code}.`
            : `Đơn hàng ${order.code} của bạn ${statusLabel[status]}.`,
        type: 'order',
        relatedEntityId: order.id,
      });

      return result;
    });

    return ok(res, updated, 'Đã cập nhật trạng thái đơn hàng');
  }),
);

export default router;
