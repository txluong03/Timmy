import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/notificationApi';

export function useNotifications() {
  return useQuery({ queryKey: ['notifications'], queryFn: api.fetchNotifications, refetchInterval: 30000 });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.markNotificationRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.markAllNotificationsRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
