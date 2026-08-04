import React from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useOrderDetail, useCancelOrder } from '@/hooks/useOrders';
import { IconButton } from '@/components/common/IconButton';
import { ClayButton } from '@/components/common/ClayButton';
import { FormattedPrice, formatPrice } from '@/components/common/FormattedPrice';
import { OrderStatus } from '@/types';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'OrderTracking'>;

const TIMMY_SCOOTER_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDCJBZF-TYiJThBhh3BANmu3PfTxf7eJk8KWvqEyrxBZQWkBj1OfiPhExHfWj1ca26FvzhRsvlRoFLLNRwaZBCXbOyHOZuq38J6w4H_uZF_xF-zYWBVv78xjqrWwjnUenlL1hwO6uyBRybuda3FqIQMKCRH72jBDjfUt6-cNAkAXbZq798e-JLbWDPAvpVM7P__EZZvdLljOcshAN8zWWfPLioT-Q7VZKCzQ9AgTm3DFkgwgP1tmHS46A';

const STEPS: Array<{ key: OrderStatus; label: string; icon: keyof typeof MaterialIcons.glyphMap }> = [
  { key: 'pending', label: 'Đã nhận', icon: 'check' },
  { key: 'preparing', label: 'Chuẩn bị', icon: 'soup-kitchen' },
  { key: 'delivering', label: 'Đang giao', icon: 'two-wheeler' },
  { key: 'completed', label: 'Hoàn thành', icon: 'task-alt' },
];

const STATUS_MESSAGE: Record<OrderStatus, string> = {
  pending: 'Timmy đã nhận được đơn của bạn, đang chuẩn bị bắt tay vào bếp!',
  preparing: 'Timmy đang tất bật chuẩn bị món ngon cho bạn.',
  delivering: 'Timmy đang trên đường tới! Xin vui lòng để ý điện thoại nhé.',
  completed: 'Đơn hàng đã giao thành công. Chúc bạn ngon miệng!',
  cancelled: 'Đơn hàng đã bị huỷ.',
};

export default function OrderTrackingScreen({ route, navigation }: Props) {
  const { orderId } = route.params;
  const { data: order } = useOrderDetail(orderId);
  const cancelOrder = useCancelOrder();

  if (!order) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="font-body-lg text-body-lg text-on-surface-variant">Đang tải...</Text>
      </SafeAreaView>
    );
  }

  const activeStepIndex = Math.max(0, STEPS.findIndex((s) => s.key === order.status));

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center justify-between">
        <View className="flex-row items-center gap-sm">
          <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
          <Text className="font-headline-lg-mobile text-[20px] text-primary">Tăm Cay Timmy</Text>
        </View>
        <IconButton icon="help-outline" />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, gap: 16, paddingBottom: 40 }}>
        <View className="items-center mt-sm">
          <Text className="font-headline-lg-mobile text-headline-lg-mobile text-on-background">Đơn hàng của bạn</Text>
          <Text className="font-body-sm text-body-sm text-on-surface-variant mt-xs">Mã đơn: #{order.code}</Text>
        </View>

        {order.status !== 'cancelled' && order.status !== 'completed' ? (
          <View className="w-full h-[220px] rounded-xl overflow-hidden bg-surface-container border-4 border-surface-container-low items-center justify-center">
            <View className="absolute inset-0 bg-[#e0d6c8] opacity-50" />
            <View className="absolute top-8 right-8 items-center justify-center">
              <Image source={{ uri: TIMMY_SCOOTER_URL }} style={{ width: 64, height: 64 }} resizeMode="contain" />
            </View>
            <View className="absolute bottom-4 right-4 bg-surface/90 px-4 py-2 rounded-full">
              <Text className="font-title-md text-title-md text-primary text-center">15 Phút</Text>
              <Text className="font-label-caps text-label-caps text-on-surface-variant text-center">Dự kiến</Text>
            </View>
          </View>
        ) : null}

        <View className="bg-surface rounded-xl p-md" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24, elevation: 6 }}>
          <Text className="font-title-md text-title-md text-on-background mb-sm">Trạng thái</Text>
          <View className="flex-row justify-between items-start">
            {STEPS.map((step, index) => {
              const done = index <= activeStepIndex && order.status !== 'cancelled';
              const isCurrent = index === activeStepIndex;
              return (
                <View key={step.key} className="items-center gap-2 w-1/4">
                  <View
                    className="rounded-full items-center justify-center"
                    style={{
                      width: isCurrent ? 40 : 32,
                      height: isCurrent ? 40 : 32,
                      backgroundColor: done ? (isCurrent ? colors.primaryContainer : colors.primary) : colors.surfaceContainerHighest,
                    }}
                  >
                    <MaterialIcons name={step.icon} size={isCurrent ? 22 : 16} color={done ? (isCurrent ? colors.onPrimaryContainer : colors.onPrimary) : colors.onSurfaceVariant} />
                  </View>
                  <Text className="font-label-caps text-[10px] text-center" style={{ color: done ? colors.primary : colors.onSurfaceVariant }}>
                    {step.label}
                  </Text>
                </View>
              );
            })}
          </View>
          <View className="mt-sm p-sm bg-surface-container-low rounded-lg">
            <Text className="font-body-sm text-body-sm text-on-surface">{STATUS_MESSAGE[order.status]}</Text>
          </View>
        </View>

        {order.driver ? (
          <View className="bg-surface rounded-xl p-sm flex-row items-center justify-between" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24, elevation: 6 }}>
            <View className="flex-row items-center gap-sm">
              <View className="w-12 h-12 rounded-full bg-surface-container border-2 border-primary-container items-center justify-center">
                <MaterialIcons name="person" size={24} color={colors.primary} />
              </View>
              <View>
                <Text className="font-title-md text-body-lg text-on-background">{order.driver.fullName}</Text>
                <View className="flex-row items-center gap-1">
                  <MaterialIcons name="star" size={12} color={colors.primary} />
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">
                    {Number(order.driver.rating).toFixed(1)} ({order.driver.totalDeliveries}+ đơn)
                  </Text>
                </View>
              </View>
            </View>
            <View className="flex-row gap-2">
              <View className="w-10 h-10 rounded-full bg-secondary-container items-center justify-center">
                <MaterialIcons name="chat" size={18} color={colors.onSecondaryContainer} />
              </View>
              <View className="w-10 h-10 rounded-full bg-primary-container items-center justify-center">
                <MaterialIcons name="call" size={18} color={colors.onPrimaryContainer} />
              </View>
            </View>
          </View>
        ) : null}

        <View className="bg-surface rounded-xl p-md" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24, elevation: 6 }}>
          <Text className="font-title-md text-title-md text-on-background mb-sm pb-2" style={{ borderBottomWidth: 1, borderBottomColor: colors.outlineVariant }}>
            Chi tiết đơn hàng
          </Text>
          <View className="gap-sm">
            {order.items.map((item) => (
              <View key={item.id} className="flex-row justify-between items-start">
                <View className="flex-1 pr-sm">
                  <Text className="font-body-lg text-body-lg text-on-background">{item.productName}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">
                    x{item.quantity}
                    {item.variantName ? ` • ${item.variantName}` : ''}
                  </Text>
                </View>
                <Text className="font-body-lg text-body-lg text-on-background">{formatPrice(item.lineTotal)}</Text>
              </View>
            ))}
          </View>
          <View className="mt-md pt-sm flex-row justify-between items-center" style={{ borderTopWidth: 1, borderTopColor: colors.outlineVariant }}>
            <Text className="font-title-md text-title-md text-on-background">Tổng cộng</Text>
            <FormattedPrice value={order.total} className="font-headline-lg-mobile text-headline-lg-mobile text-primary" />
          </View>
        </View>

        {order.status === 'pending' ? (
          <ClayButton variant="outline" label="Huỷ đơn hàng" onPress={() => cancelOrder.mutate(order.id)} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
