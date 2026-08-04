import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/cartApi';

export function useCart() {
  return useQuery({ queryKey: ['cart'], queryFn: api.fetchCart });
}

export function useAddToCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.addToCart,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  });
}

export function useUpdateCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: { id: string; quantity?: number; note?: string }) => api.updateCartItem(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  });
}

export function useRemoveCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.removeCartItem(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  });
}

export function useClearCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.clearCart,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  });
}
