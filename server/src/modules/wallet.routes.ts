import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import { requireAuth } from '../middlewares/auth';
import { buildSepayQrUrl, findMatchingSepayTransaction, generateTopupCode } from '../lib/sepay';

const router = Router();
router.use('/wallet', requireAuth);

const TOPUP_AMOUNTS = [20000, 50000, 100000, 200000, 500000];
const TOPUP_EXPIRY_MS = 15 * 60 * 1000;

router.get(
  '/wallet',
  asyncHandler(async (req, res) => {
    const [user, transactions] = await Promise.all([
      prisma.user.findUnique({ where: { id: req.user!.sub }, select: { walletBalance: true } }),
      prisma.walletTransaction.findMany({ where: { userId: req.user!.sub }, orderBy: { createdAt: 'desc' }, take: 50 }),
    ]);
    return ok(res, { balance: Number(user?.walletBalance ?? 0), transactions });
  }),
);

/** Tạo yêu cầu nạp tiền thật qua SePay: sinh mã QR chuyển khoản ngân hàng (VietQR) kèm nội dung
 * đối soát duy nhất. Khách quét mã bằng app ngân hàng bất kỳ để chuyển khoản. */
router.post(
  '/wallet/topup/create',
  asyncHandler(async (req, res) => {
    const { amount } = req.body ?? {};
    const value = Number(amount);
    if (!value || value <= 0) throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập số tiền hợp lệ');
    if (!TOPUP_AMOUNTS.includes(value) && (value < 10000 || value > 5000000)) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Số tiền nạp phải từ 10.000đ đến 5.000.000đ');
    }

    const code = generateTopupCode();
    const expiresAt = new Date(Date.now() + TOPUP_EXPIRY_MS);
    const request = await prisma.walletTopupRequest.create({
      data: { userId: req.user!.sub, amount: value, code, expiresAt },
    });

    return ok(
      res,
      {
        requestId: request.id,
        amount: value,
        code,
        expiresAt,
        qrUrl: buildSepayQrUrl(value, code),
        bankAccount: {
          accountNumber: process.env.SEPAY_ACCOUNT_NUMBER,
          bank: process.env.SEPAY_BANK_CODE,
          accountName: process.env.SEPAY_ACCOUNT_NAME,
        },
      },
      'Quét mã QR để chuyển khoản, giữ đúng nội dung chuyển khoản',
      201,
    );
  }),
);

/** Đối soát thật: gọi SePay API tra cứu giao dịch vừa về tài khoản khớp nội dung + số tiền.
 * Khách bấm "Tôi đã chuyển khoản" hoặc app tự poll định kỳ trong lúc chờ. */
router.post(
  '/wallet/topup/:id/check',
  asyncHandler(async (req, res) => {
    const request = await prisma.walletTopupRequest.findFirst({ where: { id: req.params.id, userId: req.user!.sub } });
    if (!request) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy yêu cầu nạp tiền');

    if (request.status === 'completed') {
      const user = await prisma.user.findUnique({ where: { id: req.user!.sub }, select: { walletBalance: true } });
      return ok(res, { matched: true, balance: Number(user?.walletBalance ?? 0) }, 'Đã nạp tiền thành công');
    }
    if (request.status === 'expired' || request.expiresAt < new Date()) {
      if (request.status !== 'expired') await prisma.walletTopupRequest.update({ where: { id: request.id }, data: { status: 'expired' } });
      throw new ApiError(410, 'TOPUP_EXPIRED', 'Mã QR đã hết hạn, vui lòng tạo yêu cầu nạp tiền mới');
    }

    const transaction = await findMatchingSepayTransaction(request.code, Number(request.amount));
    if (!transaction) {
      return ok(res, { matched: false }, 'Chưa thấy giao dịch chuyển khoản, vui lòng thử lại sau ít phút');
    }

    const alreadyUsed = await prisma.walletTopupRequest.findFirst({ where: { sepayTxnId: transaction.id } });
    if (alreadyUsed) {
      return ok(res, { matched: false }, 'Giao dịch này đã được đối soát trước đó');
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.walletTopupRequest.update({ where: { id: request.id }, data: { status: 'completed', sepayTxnId: transaction.id } });
      const user = await tx.user.update({ where: { id: req.user!.sub }, data: { walletBalance: { increment: request.amount } } });
      await tx.walletTransaction.create({
        data: {
          userId: req.user!.sub,
          amount: request.amount,
          type: 'topup',
          note: `Nạp tiền qua SePay (chuyển khoản ${request.code}, ref ${transaction.reference_number})`,
        },
      });
      return { balance: Number(user.walletBalance) };
    });

    return ok(res, { matched: true, ...result }, `Đã nạp thành công ${Number(request.amount).toLocaleString('vi-VN')}đ vào Ví Timmy`);
  }),
);

export default router;
