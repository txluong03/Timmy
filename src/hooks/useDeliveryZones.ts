import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/deliveryZoneApi';

export function useDeliveryZones(all = false) {
  return useQuery({ queryKey: ['delivery-zones', all], queryFn: () => api.fetchDeliveryZones(all) });
}

export function useSaveDeliveryZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { id?: string; name: string; fee: number; isActive?: boolean }) => {
      const { id, ...rest } = payload;
      return id ? api.updateDeliveryZone(id, rest) : api.createDeliveryZone(rest);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['delivery-zones'] }),
  });
}

export function useDeleteDeliveryZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteDeliveryZone,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['delivery-zones'] }),
  });
}
