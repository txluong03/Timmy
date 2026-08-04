import { api } from './api';
import { User } from '@/types';

interface AuthPayload {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export async function login(phone: string, password: string): Promise<AuthPayload> {
  const res = await api.post('/auth/login', { phone, password });
  return res.data.data;
}

export async function register(payload: {
  phone: string;
  password: string;
  fullName: string;
  emailToken: string;
  referralCode?: string;
}): Promise<AuthPayload> {
  const res = await api.post('/auth/register', payload);
  return res.data.data;
}

export async function sendRegisterOtp(email: string): Promise<{ message: string; email: string }> {
  const res = await api.post('/auth/register/send-otp', { email });
  return { message: res.data.message, email: res.data.data.email };
}

export async function verifyRegisterOtp(email: string, otp: string): Promise<{ emailToken: string }> {
  const res = await api.post('/auth/register/verify-otp', { email, otp });
  return res.data.data;
}

export async function sendOtp(phone: string, email?: string): Promise<{ message: string; email: string }> {
  const res = await api.post('/auth/send-otp', { phone, email });
  return { message: res.data.message, email: res.data.data.email };
}

export async function verifyOtp(
  phone: string,
  otp: string,
): Promise<{ needRegister: boolean; email?: string } & Partial<AuthPayload>> {
  const res = await api.post('/auth/verify-otp', { phone, otp });
  return res.data.data;
}

export async function fetchMe(): Promise<User> {
  const res = await api.get('/auth/me');
  return res.data.data;
}

export async function updateProfile(payload: { fullName?: string; email?: string; avatarUrl?: string }): Promise<User> {
  const res = await api.patch('/users/me', payload);
  return res.data.data;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
  const res = await api.post('/auth/change-password', { currentPassword, newPassword });
  return { message: res.data.message };
}

export async function logout(refreshToken: string | null): Promise<void> {
  await api.post('/auth/logout', { refreshToken }, { timeout: 4000 });
}

export async function registerPushToken(pushToken: string): Promise<void> {
  await api.post('/users/push-token', { pushToken });
}

export async function googleLogin(
  idToken: string,
): Promise<{ needPhone: boolean; email?: string; fullName?: string; avatarUrl?: string } & Partial<AuthPayload>> {
  const res = await api.post('/auth/google', { idToken });
  return res.data.data;
}

export async function completeGoogleRegister(idToken: string, phone: string): Promise<AuthPayload> {
  const res = await api.post('/auth/google/complete', { idToken, phone });
  return res.data.data;
}

export async function facebookLogin(
  accessToken: string,
): Promise<{ needPhone: boolean; email?: string; fullName?: string; avatarUrl?: string } & Partial<AuthPayload>> {
  const res = await api.post('/auth/facebook', { accessToken });
  return res.data.data;
}

export async function completeFacebookRegister(accessToken: string, phone: string, email?: string): Promise<AuthPayload> {
  const res = await api.post('/auth/facebook/complete', { accessToken, phone, email });
  return res.data.data;
}
