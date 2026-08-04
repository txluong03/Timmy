import React, { useMemo, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useCart, useUpdateCartItem, useRemoveCartItem } from '@/hooks/useCart';
import { useAddresses } from '@/hooks/useAddresses';
import { useDeliveryZones } from '@/hooks/useDeliveryZones';
import { useCreateOrder } from '@/hooks/useOrders';
import { useWallet } from '@/hooks/useWallet';
import { useCartStore } from '@/store/useCartStore';
import * as voucherApi from '@/services/voucherApi';
import { IconButton } from '@/components/common/IconButton';
import { EmptyState } from '@/components/common/EmptyState';
import { FormattedPrice, formatPrice } from '@/components/common/FormattedPrice';
import { ClayButton } from '@/components/common/ClayButton';
import { PaymentMethod } from '@/types';
import { colors } from '@/constants/theme';

const PAYMENT_OPTIONS: Array<{ key: PaymentMethod; label: string; icon: keyof typeof MaterialIcons.glyphMap }> = [
  { key: 'cash', label: 'Tiền mặt', icon: 'payments' },
  { key: 'ewallet', label: 'Ví điện tử', icon: 'account-balance-wallet' },
  { key: 'card', label: 'Thẻ ngân hàng', icon: 'credit-card' },
  { key: 'wallet', label: 'Ví Timmy', icon: 'savings' },
];

type Props = StackScreenProps<RootStackParamList, 'Cart'>;

export default function CartScreen({ navigation }: Props) {
  const { data: items } = useCart();
  const { data: addresses } = useAddresses();
  const { data: zones } = useDeliveryZones();
  const { data: wallet } = useWallet();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const createOrder = useCreateOrder();
  const { addressId, deliveryMethod, deliveryZoneId, paymentMethod, voucherCode, discount, setVoucher, setPaymentMethod, reset } = useCartStore();

  const [voucherInput, setVoucherInput] = useState(voucherCode ?? '');

  const subtotal = useMemo(() => (items ?? []).reduce((s, i) => {
    const variant = i.product.variants.find((v) => v.name === i.variantName);
    const toppingsPrice = i.product.toppings.filter((t) => i.toppingNames.includes(t.name)).reduce((sum, t) => sum + t.price, 0);
    return s + (i.product.basePrice + (variant?.priceDelta ?? 0) + toppingsPrice) * i.quantity;
  }, 0), [items]);

  const selectedZone = zones?.find((z) => z.id === deliveryZoneId) ?? zones?.[0];
  const deliveryFee = deliveryMethod === 'pickup' ? 0 : selectedZone?.fee ?? 0;
  const total = subtotal - discount + deliveryFee;

  const defaultAddress = addresses?.find((a) => a.id === addressId) ?? addresses?.find((a) => a.isDefault) ?? addresses?.[0];

  const applyVoucherMutation = useMutation({
    mutationFn: () => voucherApi.applyVoucher(voucherInput.trim().toUpperCase(), subtotal),
    onSuccess: (res) => setVoucher(res.voucher.code, res.discount),
    onError: (e: any) => Alert.alert('Mã không hợp lệ', e?.response?.data?.message ?? 'Không áp dụng được mã này'),
  });

  const handleCheckout = async () => {
    if (!items?.length) return;
    if (deliveryMethod === 'delivery' && !defaultAddress) {
      Alert.alert('Thiếu địa chỉ', 'Vui lòng chọn địa chỉ giao hàng trước khi đặt');
      navigation.navigate('AddressList');
      return;
    }
    if (paymentMethod === 'wallet' && (wallet?.balance ?? 0) < total) {
      Alert.alert('Số dư không đủ', 'Ví Timmy không đủ số dư cho đơn này. Bạn muốn nạp thêm tiền không?', [
        { text: 'Huỷ' },
        { text: 'Nạp tiền', onPress: () => navigation.navigate('Wallet') },
      ]);
      return;
    }
    try {
      const order = await createOrder.mutateAsync({
        addressId: deliveryMethod === 'delivery' ? defaultAddress?.id : undefined,
        deliveryMethod,
        deliveryZoneId: deliveryMethod === 'delivery' ? selectedZone?.id : undefined,
        paymentMethod,
        voucherCode: voucherCode ?? undefined,
        items: items.map((i) => ({ productId: i.productId, variantName: i.variantName ?? undefined, toppingNames: i.toppingNames, quantity: i.quantity, note: i.note ?? undefined })),
      });
      reset();
      navigation.replace('OrderTracking', { orderId: order.id });
    } catch (e: any) {
      Alert.alert('Đặt hàng thất bại', e?.response?.data?.message ?? 'Có lỗi xảy ra, vui lòng thử lại');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm bg-surface-container-low">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-headline-lg-mobile text-[22px] text-primary">Tăm Cay Timmy</Text>
      </View>

      {!items?.length ? (
        <EmptyState
          title="Giỏ hàng đang trống"
          subtitle="Giỏ hàng đang trống, ghé chọn vài món cùng Timmy nào"
          ctaLabel="Khám phá ngay"
          onPressCta={() => navigation.navigate('CustomerTabs', { screen: 'Home' })}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <Text className="font-title-md text-title-md text-on-surface">Giỏ hàng của bạn</Text>

          <View className="gap-sm">
            {items.map((item) => {
              const variant = item.product.variants.find((v) => v.name === item.variantName);
              const toppings = item.product.toppings.filter((t) => item.toppingNames.includes(t.name));
              const unitPrice = item.product.basePrice + (variant?.priceDelta ?? 0) + toppings.reduce((s, t) => s + t.price, 0);
              return (
                <View key={item.id} className="flex-row items-center bg-surface-container-low rounded-[1.5rem] p-sm">
                  <Image source={{ uri: item.product.imageUrl }} className="w-20 h-20 rounded-xl mr-sm" resizeMode="cover" />
                  <View className="flex-1">
                    <Text className="font-title-md text-body-lg text-on-surface mb-xs">{item.product.name}</Text>
                    {item.variantName || toppings.length ? (
                      <Text className="font-body-sm text-[12px] text-on-surface-variant mb-xs" numberOfLines={1}>
                        {[item.variantName, ...toppings.map((t) => t.name)].filter(Boolean).join(' • ')}
                      </Text>
                    ) : null}
                    <FormattedPrice value={unitPrice * item.quantity} className="font-body-sm text-body-sm text-primary font-bold" />
                  </View>
                  <View className="flex-row items-center bg-surface-container-highest rounded-full p-1 mr-2">
                    <Pressable className="w-8 h-8 items-center justify-center" onPress={() => updateItem.mutate({ id: item.id, quantity: item.quantity - 1 })}>
                      <MaterialIcons name="remove" size={20} color={colors.onSurfaceVariant} />
                    </Pressable>
                    <Text className="font-title-md text-body-lg text-on-surface w-6 text-center">{item.quantity}</Text>
                    <Pressable className="w-8 h-8 items-center justify-center" onPress={() => updateItem.mutate({ id: item.id, quantity: item.quantity + 1 })}>
                      <MaterialIcons name="add" size={20} color={colors.onSurfaceVariant} />
                    </Pressable>
                  </View>
                  <Pressable onPress={() => removeItem.mutate(item.id)}>
                    <MaterialIcons name="close" size={18} color={colors.outline} />
                  </Pressable>
                </View>
              );
            })}
          </View>

          <Pressable className="bg-surface-container-low rounded-[1.5rem] p-md flex-row items-center justify-between" onPress={() => navigation.navigate('AddressList')}>
            <View className="flex-row items-center gap-sm flex-1">
              <MaterialIcons name="location-on" size={20} color={colors.tertiary} />
              <Text className="font-body-sm text-body-sm text-on-surface flex-1" numberOfLines={1}>
                {deliveryMethod === 'pickup' ? 'Tự đến lấy tại cửa hàng' : defaultAddress?.addressLine ?? 'Chọn địa chỉ giao hàng'}
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
          </Pressable>

          <View className="bg-surface-container-low rounded-[1.5rem] p-md">
            <View className="flex-row items-center gap-2 mb-sm">
              <MaterialIcons name="payments" size={20} color={colors.tertiary} />
              <Text className="font-title-md text-body-lg text-on-surface">Phương thức thanh toán</Text>
            </View>
            <View className="flex-row flex-wrap gap-sm">
              {PAYMENT_OPTIONS.map((opt) => {
                const active = paymentMethod === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    className="flex-row items-center gap-1 px-3 py-2 rounded-full border-2"
                    style={{ borderColor: active ? colors.primary : colors.outlineVariant, backgroundColor: active ? colors.primaryContainer : 'transparent' }}
                    onPress={() => setPaymentMethod(opt.key)}
                  >
                    <MaterialIcons name={opt.icon} size={16} color={active ? colors.onPrimaryContainer : colors.onSurfaceVariant} />
                    <Text className="font-body-sm text-[12px]" style={{ color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant }}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {paymentMethod === 'wallet' ? (
              <View className="flex-row items-center justify-between mt-sm pt-sm border-t border-outline-variant/30">
                <Text className="font-body-sm text-[12px] text-on-surface-variant">
                  Số dư Ví Timmy: <Text className="font-title-md" style={{ color: (wallet?.balance ?? 0) < total ? colors.error : colors.secondary }}>{formatPrice(wallet?.balance ?? 0)}</Text>
                </Text>
                <Pressable onPress={() => navigation.navigate('Wallet')}>
                  <Text className="font-label-caps text-[11px] text-primary">Nạp thêm</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          <View className="bg-surface-container-low rounded-[1.5rem] p-md">
            <View className="flex-row items-center justify-between mb-sm">
              <View className="flex-row items-center gap-2">
                <MaterialIcons name="local-offer" size={20} color={colors.tertiary} />
                <Text className="font-title-md text-body-lg text-on-surface">Mã khuyến mãi</Text>
              </View>
              <Pressable onPress={() => navigation.navigate('Vouchers')}>
                <Text className="font-label-caps text-[11px] text-primary">Xem tất cả</Text>
              </Pressable>
            </View>
            <View className="flex-row gap-sm">
              <TextInput
                className="flex-1 rounded-xl bg-surface-container-highest px-sm py-2 text-body-sm font-body-sm text-on-surface"
                placeholder="Nhập mã ở đây..."
                placeholderTextColor={colors.outline}
                autoCapitalize="characters"
                value={voucherInput}
                onChangeText={setVoucherInput}
              />
              <Pressable
                className="bg-secondary-container rounded-xl px-4 py-2 items-center justify-center"
                onPress={() => applyVoucherMutation.mutate()}
              >
                <Text className="font-title-md text-body-sm text-on-secondary-container">Áp dụng</Text>
              </Pressable>
            </View>
          </View>

          <View className="bg-surface-container-high rounded-[2rem] p-md">
            <Text className="font-title-md text-title-md text-on-surface mb-md">Tóm tắt đơn hàng</Text>
            <View className="gap-sm">
              <View className="flex-row justify-between">
                <Text className="font-body-sm text-body-sm text-on-surface-variant">Tạm tính ({items.length} món)</Text>
                <Text className="font-title-md text-body-sm text-on-surface">{formatPrice(subtotal)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="font-body-sm text-body-sm text-on-surface-variant">Phí giao hàng</Text>
                <Text className="font-title-md text-body-sm text-on-surface">{formatPrice(deliveryFee)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="font-body-sm text-body-sm text-tertiary">Giảm giá</Text>
                <Text className="font-title-md text-body-sm text-tertiary">- {formatPrice(discount)}</Text>
              </View>
              <View className="h-px bg-outline-variant opacity-50 my-sm" />
              <View className="flex-row justify-between items-center">
                <Text className="font-title-md text-title-md text-on-surface">Tổng cộng</Text>
                <Text className="font-headline-lg-mobile text-headline-lg-mobile text-primary">{formatPrice(total)}</Text>
              </View>
            </View>
          </View>

          <ClayButton loading={createOrder.isPending} onPress={handleCheckout}>
            <MaterialIcons name="shopping-bag" size={20} color={colors.onPrimaryContainer} />
            <Text className="font-headline-lg-mobile text-title-md text-on-primary-container ml-2">Đặt ngay cùng Timmy</Text>
          </ClayButton>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
