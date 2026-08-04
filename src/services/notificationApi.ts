import { api } from './api';
import { AppNotification } from '@/types';

export async function fetchNotifications(): Promise<AppNotification[]> {
  const res = await api.get('/notifications');
  return res.data.data;
}

export async function markNotificationRead(id: string): Promise<void> {
  await api.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.patch('/notifications/read-all');
}
