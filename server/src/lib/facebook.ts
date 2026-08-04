import { ApiError } from '../utils/envelope';

const GRAPH_API_BASE = 'https://graph.facebook.com/v21.0';

type FacebookProfile = {
  facebookId: string;
  email: string | null;
  fullName: string;
  avatarUrl: string | null;
};

/** Xác thực access token thật của Facebook: kiểm tra token hợp lệ + đúng app (qua debug_token,
 * dùng App Secret — chỉ gọi từ backend), sau đó lấy hồ sơ qua Graph API. Email có thể null nếu
 * người dùng không cấp quyền chia sẻ email. */
export async function verifyFacebookAccessToken(accessToken: string): Promise<FacebookProfile> {
  const appId = process.env.FACEBOOK_APP_ID;
  const appSecret = process.env.FACEBOOK_APP_SECRET;
  if (!appId || !appSecret) throw new ApiError(500, 'FACEBOOK_NOT_CONFIGURED', 'Chưa cấu hình đăng nhập Facebook');

  const debugRes = await fetch(
    `${GRAPH_API_BASE}/debug_token?input_token=${encodeURIComponent(accessToken)}&access_token=${appId}|${appSecret}`,
  );
  const debugJson = (await debugRes.json()) as { data?: { is_valid?: boolean; app_id?: string } };
  if (!debugRes.ok || !debugJson.data?.is_valid || debugJson.data.app_id !== appId) {
    throw new ApiError(401, 'INVALID_FACEBOOK_TOKEN', 'Không xác thực được tài khoản Facebook');
  }

  const profileRes = await fetch(
    `${GRAPH_API_BASE}/me?fields=id,name,email,picture.type(large)&access_token=${encodeURIComponent(accessToken)}`,
  );
  if (!profileRes.ok) throw new ApiError(401, 'INVALID_FACEBOOK_TOKEN', 'Không lấy được hồ sơ Facebook');
  const profile = (await profileRes.json()) as {
    id: string;
    name?: string;
    email?: string;
    picture?: { data?: { url?: string } };
  };

  return {
    facebookId: profile.id,
    email: profile.email ? profile.email.toLowerCase() : null,
    fullName: profile.name ?? 'Bạn của Timmy',
    avatarUrl: profile.picture?.data?.url ?? null,
  };
}
