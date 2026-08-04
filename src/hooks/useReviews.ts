import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/reviewApi';

export function useProductReviews(productId: string | undefined) {
  return useQuery({
    queryKey: ['reviews', 'product', productId],
    queryFn: () => api.fetchProductReviews(productId as string),
    enabled: !!productId,
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createReview,
    onSuccess: (_data, variables) => qc.invalidateQueries({ queryKey: ['reviews', 'product', variables.productId] }),
  });
}

export function useAdminReviews() {
  return useQuery({ queryKey: ['reviews', 'admin'], queryFn: api.fetchAdminReviews });
}

export function useSetReviewHidden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isHidden }: { id: string; isHidden: boolean }) => api.setReviewHidden(id, isHidden),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reviews'] }),
  });
}
