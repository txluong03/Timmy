import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@/services/supportApi';

export function useSupportTickets() {
  return useQuery({ queryKey: ['support-tickets'], queryFn: api.fetchSupportTickets });
}

export function useCreateSupportTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createSupportTicket,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['support-tickets'] }),
  });
}

export function useRespondSupportTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, response }: { id: string; response: string }) => api.respondSupportTicket(id, response),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['support-tickets'] }),
  });
}
