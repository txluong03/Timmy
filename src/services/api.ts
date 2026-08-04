import axios from 'axios';
import { getAccessToken, getRefreshToken, saveTokens, clearTokens } from '@/utils/tokenStorage';

/**
 * Địa chỉ backend thật (Node.js + Express + PostgreSQL, xem thư mục server/).
 * Dùng IP LAN (không phải localhost) để điện thoại thật qua Expo Go truy cập được máy chạy backend.
 * Đổi lại IP này nếu máy chạy backend đổi mạng/IP — xem hướng dẫn ở README.md.
 *
 * TẠM THỜI: đang trỏ qua cloudflared quick tunnel (https://athletics-quad-household-rebates.trycloudflare.com)
 * để test qua `expo start --tunnel` khi điện thoại khác wifi với máy chạy backend. Link này đổi mỗi lần
 * chạy lại cloudflared — đổi lại thành dòng LAN IP phía trên khi hết cần test qua tunnel.
 */
export const API_BASE_URL = 'https://athletics-quad-household-rebates.trycloudflare.com/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshingPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;
  try {
    const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
    const { accessToken, refreshToken: newRefreshToken } = res.data.data;
    await saveTokens(accessToken, newRefreshToken);
    return accessToken;
  } catch {
    await clearTokens();
    return null;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      if (!refreshingPromise) refreshingPromise = refreshAccessToken();
      const newToken = await refreshingPromise;
      refreshingPromise = null;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  },
);
