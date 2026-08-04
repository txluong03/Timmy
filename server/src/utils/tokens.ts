import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export function signAccessToken(payload: { sub: string; role: string }) {
  const options: jwt.SignOptions = { expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as jwt.SignOptions['expiresIn'] };
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET!, options);
}

export function signRefreshToken(payload: { sub: string; jti: string }) {
  const options: jwt.SignOptions = { expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as jwt.SignOptions['expiresIn'] };
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, options);
}

const EMAIL_VERIFY_PURPOSE = 'register_email_verified';

/** Token ngắn hạn chứng minh email đã xác thực OTP, dùng để hoàn tất đăng ký (POST /auth/register)
 * mà không cần lưu trạng thái "đã xác thực" ở server giữa 2 bước gửi/nhập OTP và nộp form. */
export function signEmailVerifyToken(email: string) {
  return jwt.sign({ email, purpose: EMAIL_VERIFY_PURPOSE }, process.env.JWT_ACCESS_SECRET!, { expiresIn: '30m' });
}

export function verifyEmailVerifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as { email?: string; purpose?: string };
    if (payload.purpose !== EMAIL_VERIFY_PURPOSE || !payload.email) return null;
    return payload.email;
  } catch {
    return null;
  }
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function refreshExpiryDate(): Date {
  const days = 7;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}
