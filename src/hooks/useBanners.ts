import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/bannerApi';

export function useBanners(all = false) {
  return useQuery({ queryKey: ['banners', all], queryFn: () => api.fetchBanners(all) });
}

export function useSaveBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: api.BannerInput & { id?: string }) => {
      const { id, ...rest } = payload;
      return id ? api.updateBanner(id, rest) : api.createBanner(rest);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['banners'] }),
  });
}

export function useDeleteBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteBanner,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['banners'] }),
  });
}
