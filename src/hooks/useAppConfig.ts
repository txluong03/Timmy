import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/configApi';

export function useAppConfig() {
  return useQuery({ queryKey: ['config'], queryFn: api.fetchAppConfig, staleTime: 5 * 60 * 1000 });
}

export function useUpdateAppConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => api.updateAppConfig(key, value),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['config'] }),
  });
}
