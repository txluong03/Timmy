import { useQuery } from '@tanstack/react-query';
import * as api from '@/services/loyaltyApi';

export function useLoyalty() {
  return useQuery({ queryKey: ['loyalty'], queryFn: api.fetchLoyalty });
}
