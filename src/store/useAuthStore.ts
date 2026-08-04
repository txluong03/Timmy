import { create } from 'zustand';
import { User } from '@/types';
import * as authApi from '@/services/authApi';
import { saveTokens, getAccessToken, getRefreshToken, clearTokens, hasSeenOnboarding, markOnboardingSeen } from '@/utils/tokenStorage';

const GUEST_USER: User = {
  id: '',
  phone: '',
  email: null,
  fullName: '',
  avatarUrl: null,
  role: 'customer',
  points: 0,
  memberTier: 'bronze',
  referralCode: '',
};

type AuthResult = { ok: true; message?: string } | { ok: false; message: string };

interface AuthState {
  user: User;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  onboardingSeen: boolean;
  refreshToken: string | null;
  bootstrap: () => Promise<void>;
  completeOnboarding: () => void;
  login: (phone: string, password: string) => Promise<AuthResult>;
  loginWithTokens: (user: User, accessToken: string, refreshToken: string) => Promise<void>;
  register: (payload: { phone: string; password: string; fullName: string; emailToken: string; referralCode?: string }) => Promise<AuthResult>;
  updateProfile: (payload: { fullName?: string; email?: string; avatarUrl?: string }) => Promise<AuthResult>;
  completeGoogleRegister: (idToken: string, phone: string) => Promise<AuthResult>;
  completeFacebookRegister: (accessToken: string, phone: string, email?: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
}

function extractErrorMessage(e: any): string {
  return e?.response?.data?.message ?? 'Không thể kết nối máy chủ. Vui lòng kiểm tra mạng.';
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: GUEST_USER,
  isAuthenticated: false,
  isBootstrapping: true,
  onboardingSeen: false,
  refreshToken: null,

  bootstrap: async () => {
    const onboardingSeen = await hasSeenOnboarding();
    try {
      const accessToken = await getAccessToken();
      const refreshToken = await getRefreshToken();
      if (!accessToken || !refreshToken) {
        set({ isBootstrapping: false, onboardingSeen });
        return;
      }
      const user = await authApi.fetchMe();
      set({ user, isAuthenticated: true, refreshToken, isBootstrapping: false, onboardingSeen });
    } catch {
      await clearTokens();
      set({ isBootstrapping: false, onboardingSeen });
    }
  },

  completeOnboarding: () => {
    markOnboardingSeen().catch(() => {});
    set({ onboardingSeen: true });
  },

  login: async (phone, password) => {
    try {
      const { user, accessToken, refreshToken } = await authApi.login(phone, password);
      await saveTokens(accessToken, refreshToken);
      set({ user, isAuthenticated: true, refreshToken });
      return { ok: true };
    } catch (e: any) {
      return { ok: false, message: extractErrorMessage(e) };
    }
  },

  loginWithTokens: async (user, accessToken, refreshToken) => {
    await saveTokens(accessToken, refreshToken);
    set({ user, isAuthenticated: true, refreshToken });
  },

  register: async (payload) => {
    try {
      const { user, accessToken, refreshToken } = await authApi.register(payload);
      await saveTokens(accessToken, refreshToken);
      set({ user, isAuthenticated: true, refreshToken });
      return { ok: true };
    } catch (e: any) {
      return { ok: false, message: extractErrorMessage(e) };
    }
  },

  updateProfile: async (payload) => {
    try {
      const user = await authApi.updateProfile(payload);
      set({ user });
      return { ok: true };
    } catch (e: any) {
      return { ok: false, message: extractErrorMessage(e) };
    }
  },

  completeGoogleRegister: async (idToken, phone) => {
    try {
      const { user, accessToken, refreshToken } = await authApi.completeGoogleRegister(idToken, phone);
      await saveTokens(accessToken, refreshToken);
      set({ user, isAuthenticated: true, refreshToken });
      return { ok: true };
    } catch (e: any) {
      return { ok: false, message: extractErrorMessage(e) };
    }
  },

  completeFacebookRegister: async (accessToken, phone, email) => {
    try {
      const { user, accessToken: at, refreshToken } = await authApi.completeFacebookRegister(accessToken, phone, email);
      await saveTokens(at, refreshToken);
      set({ user, isAuthenticated: true, refreshToken });
      return { ok: true };
    } catch (e: any) {
      return { ok: false, message: extractErrorMessage(e) };
    }
  },

  logout: async () => {
    const token = get().refreshToken;
    await clearTokens();
    set({ user: GUEST_USER, isAuthenticated: false, refreshToken: null });
    authApi.logout(token).catch(() => {});
  },
}));
