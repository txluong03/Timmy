import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/addressApi';
import { Address } from '@/types';

export function useAddresses() {
  return useQuery({ queryKey: ['addresses'], queryFn: api.fetchAddresses });
}

export function useSaveAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Address> & { id?: string }) => {
      const { id, ...rest } = payload;
      return id ? api.updateAddress(id, rest) : api.createAddress(rest as Omit<Address, 'id' | 'userId'>);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteAddress(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  });
}
