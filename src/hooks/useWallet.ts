import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/walletApi';

export function useWallet() {
  return useQuery({ queryKey: ['wallet'], queryFn: api.fetchWallet });
}

export function useCreateTopupRequest() {
  return useMutation({ mutationFn: api.createTopupRequest });
}

export function useCheckTopupRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.checkTopupRequest,
    onSuccess: (result) => {
      if (result.matched) qc.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
}
