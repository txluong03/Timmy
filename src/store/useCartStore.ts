import { create } from 'zustand';
import { DeliveryMethod, PaymentMethod } from '@/types';

/** State cho luồng đặt hàng (Cart -> Checkout) — giỏ hàng thật (CartItem) nằm ở server, quản lý
 * qua React Query (xem hooks/useCart.ts). Store này chỉ giữ các lựa chọn tạm thời của người dùng. */
interface CheckoutState {
  addressId: string | null;
  deliveryMethod: DeliveryMethod;
  deliveryZoneId: string | null;
  paymentMethod: PaymentMethod;
  voucherCode: string | null;
  discount: number;
  setAddressId: (id: string | null) => void;
  setDeliveryMethod: (m: DeliveryMethod) => void;
  setDeliveryZoneId: (id: string | null) => void;
  setPaymentMethod: (m: PaymentMethod) => void;
  setVoucher: (code: string | null, discount: number) => void;
  reset: () => void;
}

export const useCartStore = create<CheckoutState>((set) => ({
  addressId: null,
  deliveryMethod: 'delivery',
  deliveryZoneId: null,
  paymentMethod: 'cash',
  voucherCode: null,
  discount: 0,
  setAddressId: (addressId) => set({ addressId }),
  setDeliveryMethod: (deliveryMethod) => set({ deliveryMethod }),
  setDeliveryZoneId: (deliveryZoneId) => set({ deliveryZoneId }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setVoucher: (voucherCode, discount) => set({ voucherCode, discount }),
  reset: () => set({ addressId: null, deliveryMethod: 'delivery', deliveryZoneId: null, paymentMethod: 'cash', voucherCode: null, discount: 0 }),
}));
