import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/categoryApi';

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: api.fetchCategories });
}

export function useSaveCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { id?: string; name: string; icon: string; sortOrder?: number }) =>
      payload.id ? api.updateCategory(payload.id, payload) : api.createCategory(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteCategory(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
}
