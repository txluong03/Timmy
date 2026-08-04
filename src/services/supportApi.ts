import { api } from './api';
import { SupportTicket } from '@/types';

export async function fetchSupportTickets(): Promise<SupportTicket[]> {
  const res = await api.get('/support-tickets');
  return res.data.data;
}

export async function createSupportTicket(payload: { subject: string; message: string }): Promise<SupportTicket> {
  const res = await api.post('/support-tickets', payload);
  return res.data.data;
}

export async function respondSupportTicket(id: string, response: string): Promise<SupportTicket> {
  const res = await api.patch(`/support-tickets/${id}/respond`, { response });
  return res.data.data;
}
