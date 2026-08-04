import { useQuery } from '@tanstack/react-query';
import * as api from '@/services/adminApi';

export function useAdminDashboard() {
  return useQuery({ queryKey: ['admin', 'dashboard'], queryFn: api.fetchDashboardStats, refetchInterval: 30000 });
}

export function useAdminReports() {
  return useQuery({ queryKey: ['admin', 'reports'], queryFn: api.fetchAdminReports });
}
