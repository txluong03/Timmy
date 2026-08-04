import crypto from 'crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError, ok } from '../utils/envelope';
import {
  signAccessToken,
  signRefreshToken,
  hashToken,
  refreshExpiryDate,
  signEmailVerifyToken,
  verifyEmailVerifyToken,
} from '../utils/tokens';
import { requireAuth } from '../middlewares/auth';
import { notifyUser } from '../lib/notify';
import { sendOtpEmail } from '../lib/mailer';
import { verifyFacebookAccessToken } from '../lib/facebook';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

async function verifyGoogleIdToken(idToken: string) {
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'INVALID_GOOGLE_TOKEN', 'Không xác thực được tài khoản Google');
  }
  if (!payload?.email || !payload.email_verified) {
    throw new ApiError(401, 'INVALID_GOOGLE_TOKEN', 'Email Google chưa được xác thực');
  }
  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    fullName: payload.name ?? payload.email,
    avatarUrl: payload.picture ?? null,
  };
}

const router = Router();

function serializeUser(user: {
  id: string;
  phone: string;
  email: string | null;
  fullName: string;
  avatarUrl: string | null;
  role: string;
  points: number;
  memberTier: string;
  referralCode: string;
}) {
  return {
    id: user.id,
    phone: user.phone,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    role: user.role,
    points: user.points,
    memberTier: user.memberTier,
    referralCode: user.referralCode,
  };
}

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // bỏ ký tự dễ nhầm (0/O, 1/I)
  let code = 'TM';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

async function issueTokens(userId: string, role: string) {
  const accessToken = signAccessToken({ sub: userId, role });
  const jti = crypto.randomUUID();
  const refreshToken = signRefreshToken({ sub: userId, jti });
  await prisma.refreshToken.create({
    data: { id: jti, userId, tokenHash: hashToken(refreshToken), expiresAt: refreshExpiryDate() },
  });
  return { accessToken, refreshToken };
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { phone, password, fullName, emailToken, referralCode } = req.body ?? {};
    if (!phone || !password || !fullName || !emailToken) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập đầy đủ số điện thoại, mật khẩu, họ tên và xác thực email');
    }
    if (String(password).length < 6) throw new ApiError(422, 'VALIDATION_ERROR', 'Mật khẩu tối thiểu 6 ký tự');

    const normalizedEmail = verifyEmailVerifyToken(String(emailToken));
    if (!normalizedEmail) {
      throw new ApiError(401, 'EMAIL_NOT_VERIFIED', 'Email chưa được xác thực hoặc đã hết hạn, vui lòng xác thực lại');
    }

    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) throw new ApiError(409, 'PHONE_TAKEN', 'Số điện thoại này đã được đăng ký');

    const emailTaken = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (emailTaken) throw new ApiError(409, 'EMAIL_TAKEN', 'Email này đã được sử dụng cho tài khoản khác');

    let referredById: string | undefined;
    if (referralCode) {
      const referrer = await prisma.user.findUnique({ where: { referralCode: String(referralCode).toUpperCase() } });
      if (referrer) referredById = referrer.id;
    }

    let code = generateReferralCode();
    for (let i = 0; i < 5 && (await prisma.user.findUnique({ where: { referralCode: code } })); i++) {
      code = generateReferralCode();
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await prisma.user.create({
      data: { phone, passwordHash, fullName, email: normalizedEmail, referralCode: code, referredById },
    });

    await notifyUser(prisma, user.id, {
      title: 'Chào mừng đến với Tăm Cay Timmy!',
      body: 'Timmy rất vui vì bạn đã gia nhập. Đặt món đầu tiên để nhận ngay ưu đãi nhé!',
      type: 'system',
    });

    const tokens = await issueTokens(user.id, user.role);
    return ok(res, { user: serializeUser(user), ...tokens }, 'Đăng ký thành công', 201);
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { phone, password } = req.body ?? {};
    if (!phone || !password) throw new ApiError(422, 'VALIDATION_ERROR', 'Số điện thoại và mật khẩu là bắt buộc');

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Số điện thoại hoặc mật khẩu không đúng');

    const passwordOk = await bcrypt.compare(String(password), user.passwordHash);
    if (!passwordOk) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Số điện thoại hoặc mật khẩu không đúng');

    const tokens = await issueTokens(user.id, user.role);
    return ok(res, { user: serializeUser(user), ...tokens }, 'Đăng nhập thành công');
  }),
);

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(1, local.length - 2))}@${domain}`;
}

/** Xác thực email trước khi cho vào bước nhập thông tin đăng ký (số điện thoại/họ tên/mật khẩu).
 * Dùng chung bảng otp_codes với `phone: null` để phân biệt với OTP đăng nhập theo số điện thoại. */
router.post(
  '/register/send-otp',
  asyncHandler(async (req, res) => {
    const { email } = req.body ?? {};
    if (!email) throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập email');
    const normalizedEmail = String(email).trim().toLowerCase();

    const emailTaken = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (emailTaken) throw new ApiError(409, 'EMAIL_TAKEN', 'Email này đã được sử dụng cho tài khoản khác');

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const codeHash = await bcrypt.hash(otpCode, 10);
    await prisma.otpCode.updateMany({ where: { email: normalizedEmail, phone: null, consumed: false }, data: { consumed: true } });
    await prisma.otpCode.create({
      data: { phone: null, email: normalizedEmail, codeHash, expiresAt: new Date(Date.now() + 5 * 60 * 1000) },
    });

    try {
      await sendOtpEmail(normalizedEmail, otpCode);
    } catch (err) {
      console.error('[auth] Gửi email OTP đăng ký thất bại', err);
      throw new ApiError(502, 'EMAIL_SEND_FAILED', 'Không gửi được email OTP, vui lòng thử lại sau');
    }

    return ok(res, { email: normalizedEmail }, `Đã gửi mã xác thực tới email ${maskEmail(normalizedEmail)}`);
  }),
);

router.post(
  '/register/verify-otp',
  asyncHandler(async (req, res) => {
    const { email, otp } = req.body ?? {};
    if (!email || !otp) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu email hoặc mã xác thực');
    const normalizedEmail = String(email).trim().toLowerCase();

    const record = await prisma.otpCode.findFirst({
      where: { email: normalizedEmail, phone: null, consumed: false },
      orderBy: { createdAt: 'desc' },
    });
    if (!record || record.expiresAt < new Date()) {
      throw new ApiError(401, 'INVALID_OTP', 'Mã xác thực đã hết hạn, vui lòng gửi lại mã mới');
    }
    if (record.attempts >= 5) {
      await prisma.otpCode.update({ where: { id: record.id }, data: { consumed: true } });
      throw new ApiError(401, 'INVALID_OTP', 'Bạn đã nhập sai quá nhiều lần, vui lòng gửi lại mã mới');
    }

    const matches = await bcrypt.compare(String(otp), record.codeHash);
    if (!matches) {
      await prisma.otpCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
      throw new ApiError(401, 'INVALID_OTP', 'Mã xác thực không đúng');
    }
    await prisma.otpCode.update({ where: { id: record.id }, data: { consumed: true } });

    const emailToken = signEmailVerifyToken(normalizedEmail);
    return ok(res, { emailToken }, 'Xác thực email thành công');
  }),
);

/** OTP thật — sinh mã ngẫu nhiên, băm rồi lưu (hết hạn 5 phút), gửi qua email thật bằng Gmail
 * SMTP. Số điện thoại đã có tài khoản -> gửi tới email đã lưu của tài khoản đó; số điện thoại
 * mới (chưa đăng ký) -> bắt buộc kèm email để biết gửi đi đâu. */
router.post(
  '/send-otp',
  asyncHandler(async (req, res) => {
    const { phone, email } = req.body ?? {};
    if (!phone) throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập số điện thoại');

    const existingUser = await prisma.user.findUnique({ where: { phone } });
    const targetEmail = existingUser?.email ?? (email ? String(email).trim().toLowerCase() : undefined);
    if (!targetEmail) {
      throw new ApiError(422, 'EMAIL_REQUIRED', 'Số điện thoại chưa có tài khoản, vui lòng nhập email để nhận mã OTP');
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const codeHash = await bcrypt.hash(otpCode, 10);
    await prisma.otpCode.updateMany({ where: { phone, consumed: false }, data: { consumed: true } });
    await prisma.otpCode.create({
      data: { phone, email: targetEmail, codeHash, expiresAt: new Date(Date.now() + 5 * 60 * 1000) },
    });

    try {
      await sendOtpEmail(targetEmail, otpCode);
    } catch (err) {
      console.error('[auth] Gửi email OTP thất bại', err);
      throw new ApiError(502, 'EMAIL_SEND_FAILED', 'Không gửi được email OTP, vui lòng thử lại sau');
    }

    return ok(res, { email: targetEmail }, `Đã gửi mã OTP tới email ${maskEmail(targetEmail)}`);
  }),
);

router.post(
  '/verify-otp',
  asyncHandler(async (req, res) => {
    const { phone, otp } = req.body ?? {};
    if (!phone || !otp) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu số điện thoại hoặc mã OTP');

    const record = await prisma.otpCode.findFirst({
      where: { phone, consumed: false },
      orderBy: { createdAt: 'desc' },
    });
    if (!record || record.expiresAt < new Date()) {
      throw new ApiError(401, 'INVALID_OTP', 'Mã OTP đã hết hạn, vui lòng gửi lại mã mới');
    }
    if (record.attempts >= 5) {
      await prisma.otpCode.update({ where: { id: record.id }, data: { consumed: true } });
      throw new ApiError(401, 'INVALID_OTP', 'Bạn đã nhập sai quá nhiều lần, vui lòng gửi lại mã mới');
    }

    const matches = await bcrypt.compare(String(otp), record.codeHash);
    if (!matches) {
      await prisma.otpCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
      throw new ApiError(401, 'INVALID_OTP', 'Mã OTP không đúng');
    }
    await prisma.otpCode.update({ where: { id: record.id }, data: { consumed: true } });

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user) return ok(res, { needRegister: true, email: record.email }, 'Số điện thoại chưa có tài khoản, vui lòng đăng ký');

    if (!user.email) {
      try {
        await prisma.user.update({ where: { id: user.id }, data: { email: record.email } });
      } catch {
        // email đã được dùng cho tài khoản khác — bỏ qua, không chặn đăng nhập
      }
    }

    const tokens = await issueTokens(user.id, user.role);
    return ok(res, { needRegister: false, user: serializeUser(user), ...tokens }, 'Xác thực OTP thành công');
  }),
);

/** Đăng nhập bằng Google thật — xác thực idToken (JWT do Google ký) qua google-auth-library.
 * Tài khoản đã tồn tại theo email -> đăng nhập luôn; chưa có -> yêu cầu nhập số điện thoại
 * (POST /auth/google/complete) để hoàn tất đăng ký, vì số điện thoại vẫn là định danh chính
 * của toàn bộ app (đơn hàng, địa chỉ giao, liên hệ...). */
router.post(
  '/google',
  asyncHandler(async (req, res) => {
    const { idToken } = req.body ?? {};
    if (!idToken) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu idToken');
    const profile = await verifyGoogleIdToken(idToken);

    let user = await prisma.user.findUnique({ where: { googleId: profile.googleId } });
    if (!user) {
      // Tài khoản có sẵn đăng ký bằng số điện thoại nhưng trùng email Google -> liên kết luôn.
      const byEmail = await prisma.user.findUnique({ where: { email: profile.email } });
      if (byEmail) user = await prisma.user.update({ where: { id: byEmail.id }, data: { googleId: profile.googleId } });
    }
    if (user) {
      const tokens = await issueTokens(user.id, user.role);
      return ok(res, { needPhone: false, user: serializeUser(user), ...tokens }, 'Đăng nhập Google thành công');
    }
    return ok(
      res,
      { needPhone: true, email: profile.email, fullName: profile.fullName, avatarUrl: profile.avatarUrl },
      'Vui lòng nhập số điện thoại để hoàn tất đăng ký',
    );
  }),
);

router.post(
  '/google/complete',
  asyncHandler(async (req, res) => {
    const { idToken, phone } = req.body ?? {};
    if (!idToken || !phone) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu idToken hoặc số điện thoại');
    const profile = await verifyGoogleIdToken(idToken);

    const existingPhone = await prisma.user.findUnique({ where: { phone } });
    if (existingPhone) throw new ApiError(409, 'PHONE_TAKEN', 'Số điện thoại này đã được đăng ký');
    const existingEmail = await prisma.user.findUnique({ where: { email: profile.email } });
    if (existingEmail) throw new ApiError(409, 'EMAIL_TAKEN', 'Email này đã có tài khoản, vui lòng đăng nhập bằng Google');

    let code = generateReferralCode();
    for (let i = 0; i < 5 && (await prisma.user.findUnique({ where: { referralCode: code } })); i++) {
      code = generateReferralCode();
    }

    const passwordHash = await bcrypt.hash(crypto.randomUUID(), 10);
    const user = await prisma.user.create({
      data: {
        phone,
        passwordHash,
        fullName: profile.fullName,
        email: profile.email,
        avatarUrl: profile.avatarUrl,
        googleId: profile.googleId,
        referralCode: code,
      },
    });

    await notifyUser(prisma, user.id, {
      title: 'Chào mừng đến với Tăm Cay Timmy!',
      body: 'Timmy rất vui vì bạn đã gia nhập qua Google. Đặt món đầu tiên để nhận ngay ưu đãi nhé!',
      type: 'system',
    });

    const tokens = await issueTokens(user.id, user.role);
    return ok(res, { user: serializeUser(user), ...tokens }, 'Đăng ký qua Google thành công', 201);
  }),
);

/** Đăng nhập bằng Facebook thật — xác thực access token qua Graph API (debug_token + /me).
 * Email có thể null (Facebook không bắt buộc cấp quyền email) nên định danh chính là facebookId,
 * không phải email như Google. */
router.post(
  '/facebook',
  asyncHandler(async (req, res) => {
    const { accessToken } = req.body ?? {};
    if (!accessToken) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu accessToken');
    const profile = await verifyFacebookAccessToken(accessToken);

    let user = await prisma.user.findUnique({ where: { facebookId: profile.facebookId } });
    if (!user && profile.email) {
      const byEmail = await prisma.user.findUnique({ where: { email: profile.email } });
      if (byEmail) user = await prisma.user.update({ where: { id: byEmail.id }, data: { facebookId: profile.facebookId } });
    }
    if (user) {
      const tokens = await issueTokens(user.id, user.role);
      return ok(res, { needPhone: false, user: serializeUser(user), ...tokens }, 'Đăng nhập Facebook thành công');
    }
    return ok(
      res,
      { needPhone: true, email: profile.email, fullName: profile.fullName, avatarUrl: profile.avatarUrl },
      'Vui lòng nhập số điện thoại để hoàn tất đăng ký',
    );
  }),
);

router.post(
  '/facebook/complete',
  asyncHandler(async (req, res) => {
    const { accessToken, phone, email } = req.body ?? {};
    if (!accessToken || !phone) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu accessToken hoặc số điện thoại');
    const profile = await verifyFacebookAccessToken(accessToken);
    // Facebook có thể không cấp quyền chia sẻ email -> cho phép người dùng tự nhập thêm.
    const resolvedEmail = profile.email ?? (email ? String(email).trim().toLowerCase() : null);

    const existingPhone = await prisma.user.findUnique({ where: { phone } });
    if (existingPhone) throw new ApiError(409, 'PHONE_TAKEN', 'Số điện thoại này đã được đăng ký');
    if (resolvedEmail) {
      const existingEmail = await prisma.user.findUnique({ where: { email: resolvedEmail } });
      if (existingEmail) throw new ApiError(409, 'EMAIL_TAKEN', 'Email này đã có tài khoản, vui lòng đăng nhập bằng Facebook');
    }

    let code = generateReferralCode();
    for (let i = 0; i < 5 && (await prisma.user.findUnique({ where: { referralCode: code } })); i++) {
      code = generateReferralCode();
    }

    const passwordHash = await bcrypt.hash(crypto.randomUUID(), 10);
    const user = await prisma.user.create({
      data: {
        phone,
        passwordHash,
        fullName: profile.fullName,
        email: resolvedEmail,
        avatarUrl: profile.avatarUrl,
        facebookId: profile.facebookId,
        referralCode: code,
      },
    });

    await notifyUser(prisma, user.id, {
      title: 'Chào mừng đến với Tăm Cay Timmy!',
      body: 'Timmy rất vui vì bạn đã gia nhập qua Facebook. Đặt món đầu tiên để nhận ngay ưu đãi nhé!',
      type: 'system',
    });

    const tokens = await issueTokens(user.id, user.role);
    return ok(res, { user: serializeUser(user), ...tokens }, 'Đăng ký qua Facebook thành công', 201);
  }),
);

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const { refreshToken } = req.body ?? {};
    if (!refreshToken) throw new ApiError(422, 'VALIDATION_ERROR', 'Thiếu refreshToken');

    let payload: { sub: string; jti: string };
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { sub: string; jti: string };
    } catch {
      throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token không hợp lệ hoặc đã hết hạn');
    }

    const stored = await prisma.refreshToken.findUnique({ where: { id: payload.jti } });
    if (!stored || stored.revoked || stored.tokenHash !== hashToken(refreshToken) || stored.expiresAt < new Date()) {
      throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token không hợp lệ hoặc đã bị thu hồi');
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new ApiError(401, 'INVALID_REFRESH_TOKEN', 'Tài khoản không còn tồn tại');

    await prisma.refreshToken.update({ where: { id: payload.jti }, data: { revoked: true } });
    const tokens = await issueTokens(user.id, user.role);
    return ok(res, { user: serializeUser(user), ...tokens }, 'Làm mới token thành công');
  }),
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    const { refreshToken } = req.body ?? {};
    if (refreshToken) {
      try {
        const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { jti: string };
        await prisma.refreshToken.updateMany({ where: { id: payload.jti }, data: { revoked: true } });
      } catch {
        // token đã hết hạn/không hợp lệ — vẫn coi như logout thành công phía client
      }
    }
    return ok(res, null, 'Đăng xuất thành công');
  }),
);

router.post(
  '/change-password',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body ?? {};
    if (!currentPassword || !newPassword) {
      throw new ApiError(422, 'VALIDATION_ERROR', 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới');
    }
    if (String(newPassword).length < 6) throw new ApiError(422, 'VALIDATION_ERROR', 'Mật khẩu mới tối thiểu 6 ký tự');

    const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
    if (!user) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy người dùng');

    const passwordOk = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!passwordOk) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Mật khẩu hiện tại không đúng');

    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    await prisma.refreshToken.updateMany({ where: { userId: user.id, revoked: false }, data: { revoked: true } });

    return ok(res, null, 'Đổi mật khẩu thành công');
  }),
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
    if (!user) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy người dùng');
    return ok(res, serializeUser(user));
  }),
);

export default router;
