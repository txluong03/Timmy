import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/productApi';

export function useProducts(params?: { categoryId?: string; search?: string; tag?: string }) {
  return useQuery({
    queryKey: ['products', 'list', params ?? {}],
    queryFn: () => api.fetchProducts(params),
  });
}

export function useProductDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: () => api.fetchProductDetail(id as string),
    enabled: !!id,
  });
}

export function useSetProductAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) => api.setProductAvailability(id, isAvailable),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteProduct(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
}
