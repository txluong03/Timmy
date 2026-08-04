import React from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CustomerTabParamList, RootStackParamList } from '@/navigation/RootNavigator';
import { useMyOrders, useReorder } from '@/hooks/useOrders';
import { ClayCard } from '@/components/common/ClayCard';
import { EmptyState } from '@/components/common/EmptyState';
import { FormattedPrice } from '@/components/common/FormattedPrice';
import { OrderStatus } from '@/types';
import { colors } from '@/constants/theme';

type Nav = StackNavigationProp<RootStackParamList & CustomerTabParamList>;

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Đã tiếp nhận',
  preparing: 'Đang chuẩn bị',
  delivering: 'Đang giao',
  completed: 'Hoàn tất',
  cancelled: 'Đã huỷ',
};

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: colors.tertiary,
  preparing: colors.secondary,
  delivering: colors.primary,
  completed: '#2c4d43',
  cancelled: colors.error,
};

export default function OrdersListScreen() {
  const navigation = useNavigation<Nav>();
  const { data: orders } = useMyOrders();
  const reorder = useReorder();

  const handleReorder = async (orderId: string) => {
    await reorder.mutateAsync(orderId);
    Alert.alert('Đã thêm vào giỏ hàng', 'Timmy đã thêm lại các món vào giỏ hàng cho bạn!');
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base bg-surface-container-low">
        <Text className="font-headline-lg-mobile text-[22px] text-primary">Đơn hàng của bạn</Text>
      </View>

      {!orders?.length ? (
        <EmptyState
          title="Chưa có đơn hàng nào"
          subtitle="Đặt món đầu tiên cùng Timmy thôi nào!"
          ctaLabel="Khám phá ngay"
          onPressCta={() => navigation.navigate('Home')}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
          {orders.map((order) => (
            <Pressable key={order.id} onPress={() => navigation.navigate('OrderTracking', { orderId: order.id })}>
              <ClayCard className="p-md gap-sm">
                <View className="flex-row justify-between items-center">
                  <Text className="font-title-md text-body-lg text-on-surface">#{order.code}</Text>
                  <View className="px-3 py-1 rounded-full" style={{ backgroundColor: `${STATUS_COLOR[order.status]}22` }}>
                    <Text className="font-label-caps text-[11px]" style={{ color: STATUS_COLOR[order.status] }}>
                      {STATUS_LABEL[order.status]}
                    </Text>
                  </View>
                </View>
                <Text className="font-body-sm text-body-sm text-on-surface-variant" numberOfLines={1}>
                  {order.items.map((i) => `${i.productName} x${i.quantity}`).join(', ')}
                </Text>
                <View className="flex-row justify-between items-center mt-xs">
                  <FormattedPrice value={order.total} className="font-title-md text-title-md text-primary" />
                  {order.status === 'completed' ? (
                    <View className="flex-row gap-2">
                      <Pressable
                        className="flex-row items-center gap-1 bg-surface-container-highest px-3 py-2 rounded-full"
                        onPress={() => navigation.navigate('Review', { orderId: order.id })}
                      >
                        <MaterialIcons name="star-border" size={16} color={colors.onSurfaceVariant} />
                        <Text className="font-label-caps text-[11px] text-on-surface-variant">Đánh giá</Text>
                      </Pressable>
                      <Pressable
                        className="flex-row items-center gap-1 bg-primary-container px-3 py-2 rounded-full"
                        onPress={() => handleReorder(order.id)}
                      >
                        <MaterialIcons name="replay" size={16} color={colors.onPrimaryContainer} />
                        <Text className="font-label-caps text-[11px] text-on-primary-container">Đặt lại</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              </ClayCard>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
