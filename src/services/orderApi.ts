import { api } from './api';
import { Order, DeliveryMethod, PaymentMethod } from '@/types';

export interface CreateOrderPayload {
  addressId?: string;
  deliveryMethod: DeliveryMethod;
  deliveryZoneId?: string;
  paymentMethod: PaymentMethod;
  items: Array<{ productId: string; variantName?: string; toppingNames?: string[]; quantity: number; note?: string }>;
  voucherCode?: string;
  note?: string;
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const res = await api.post('/orders', payload);
  return res.data.data;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const res = await api.get('/orders');
  return res.data.data;
}

export async function fetchOrderDetail(id: string): Promise<Order> {
  const res = await api.get(`/orders/${id}`);
  return res.data.data;
}

export async function reorder(id: string): Promise<void> {
  await api.post(`/orders/${id}/reorder`);
}

export async function cancelOrder(id: string): Promise<Order> {
  const res = await api.patch(`/orders/${id}/cancel`);
  return res.data.data;
}

export async function fetchAdminOrders(status?: string): Promise<Order[]> {
  const res = await api.get('/orders/admin/list', { params: status ? { status } : undefined });
  return res.data.data.items;
}

export async function updateOrderStatus(id: string, status: string): Promise<Order> {
  const res = await api.patch(`/orders/${id}/status`, { status });
  return res.data.data;
}
