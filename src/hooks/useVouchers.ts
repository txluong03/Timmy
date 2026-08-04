import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/voucherApi';

export function useVouchers() {
  return useQuery({ queryKey: ['vouchers'], queryFn: api.fetchVouchers });
}

export function useMyVouchers() {
  return useQuery({ queryKey: ['vouchers', 'mine'], queryFn: api.fetchMyVouchers });
}

export function useSaveVoucher() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.saveVoucher,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vouchers', 'mine'] }),
  });
}

export function useSaveVoucherAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: api.VoucherInput & { id?: string }) => {
      const { id, ...rest } = payload;
      return id ? api.updateVoucher(id, rest) : api.createVoucher(rest);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vouchers'] }),
  });
}

export function useDeleteVoucher() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteVoucher,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vouchers'] }),
  });
}
