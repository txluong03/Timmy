import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/orderApi';

export function useMyOrders() {
  return useQuery({ queryKey: ['orders', 'mine'], queryFn: api.fetchMyOrders });
}

export function useOrderDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['orders', 'detail', id],
    queryFn: () => api.fetchOrderDetail(id as string),
    enabled: !!id,
    refetchInterval: 15000,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createOrder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useReorder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.reorder,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.cancelOrder,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
}

export function useAdminOrders(status?: string) {
  return useQuery({
    queryKey: ['orders', 'admin', status ?? 'all'],
    queryFn: () => api.fetchAdminOrders(status),
    refetchInterval: 20000,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.updateOrderStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
}
