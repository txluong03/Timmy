import { useQuery } from '@tanstack/react-query';
import * as api from '@/services/userApi';

export function useCustomers(search: string, page = 1) {
  return useQuery({
    queryKey: ['customers', page, search],
    queryFn: () => api.fetchCustomers({ page, limit: 20, search: search || undefined }),
  });
}

export function useCustomerDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['customers', 'detail', id],
    queryFn: () => api.fetchCustomerDetail(id as string),
    enabled: !!id,
  });
}
