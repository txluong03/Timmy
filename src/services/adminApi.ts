import { api } from './api';
import { DashboardStats } from '@/types';

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await api.get('/admin/dashboard');
  return res.data.data;
}

export interface AdminReports {
  revenueByDay: Array<{ label: string; total: number }>;
  statusCounts: Array<{ status: string; count: number }>;
  categorySales: Array<{ name: string; total: number }>;
}

export async function fetchAdminReports(): Promise<AdminReports> {
  const res = await api.get('/admin/reports');
  return res.data.data;
}
