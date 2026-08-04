import { api } from './api';
import { Order, User } from '@/types';

export interface AdminUserSummary extends User {
  createdAt: string;
  _count: { orders: number };
}

export interface AdminUserDetail extends User {
  orders: Order[];
  totalSpent: number;
}

export async function fetchCustomers(params?: { page?: number; limit?: number; search?: string }): Promise<{
  items: AdminUserSummary[];
  meta: { page: number; limit: number; totalItems: number; totalPages: number };
}> {
  const res = await api.get('/users', { params });
  return res.data.data;
}

export async function fetchCustomerDetail(id: string): Promise<AdminUserDetail> {
  const res = await api.get(`/users/${id}`);
  return res.data.data;
}
