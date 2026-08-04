import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/useOrders';
import { FormattedPrice, formatPrice } from '@/components/common/FormattedPrice';
import { Order, OrderStatus } from '@/types';
import { colors } from '@/constants/theme';

const FILTERS: Array<{ key: OrderStatus; label: string }> = [
  { key: 'pending', label: 'Chờ xử lý' },
  { key: 'preparing', label: 'Đang chuẩn bị' },
  { key: 'delivering', label: 'Đang giao' },
  { key: 'completed', label: 'Hoàn tất' },
  { key: 'cancelled', label: 'Đã huỷ' },
];

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'preparing',
  preparing: 'delivering',
  delivering: 'completed',
};
const NEXT_ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  pending: 'Xác nhận & Chuẩn bị',
  preparing: 'Bắt đầu giao hàng',
  delivering: 'Xác nhận hoàn tất',
};

export default function AdminOrdersScreen() {
  const [filter, setFilter] = useState<OrderStatus>('pending');
  const { data: orders } = useAdminOrders(filter);
  const updateStatus = useUpdateOrderStatus();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm bg-surface-container-low">
        <Text className="font-headline-lg-mobile text-[20px] text-primary flex-1">Tăm Cay Timmy</Text>
      </View>

      <View className="py-md">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                className="px-4 py-2 rounded-full"
                style={{ backgroundColor: active ? colors.primaryContainer : colors.surfaceContainerHigh }}
                onPress={() => setFilter(f.key)}
              >
                <Text className="font-label-caps text-label-caps" style={{ color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant }}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, gap: 16, paddingBottom: 24 }}>
        {!orders?.length ? (
          <Text className="font-body-lg text-body-lg text-on-surface-variant text-center mt-xl">Không có đơn hàng nào</Text>
        ) : (
          orders.map((order) => (
            <View key={order.id} className="bg-surface-container rounded-lg p-md gap-sm">
              <View className="flex-row justify-between items-start">
                <View>
                  <Text className="font-title-md text-title-md text-on-surface">Đơn #{order.code}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">
                    {new Date(order.createdAt).toLocaleString('vi-VN')} • {order.items.length} món
                  </Text>
                </View>
                <View className="px-2 py-1 rounded bg-primary-fixed">
                  <Text className="font-label-caps text-label-caps text-on-primary-fixed-variant">
                    {FILTERS.find((f) => f.key === order.status)?.label}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center gap-sm p-sm bg-surface-container-low rounded-lg">
                <MaterialIcons name="person" size={20} color={colors.tertiary} />
                <View className="flex-1">
                  <Text className="font-body-sm text-body-sm font-bold text-on-surface">{order.user?.fullName ?? 'Khách hàng'}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant" numberOfLines={1}>
                    {order.address?.addressLine ?? 'Tự đến lấy'}
                  </Text>
                </View>
              </View>
              <View className="flex-row justify-between items-center mt-sm pt-sm border-t border-outline-variant/30">
                <FormattedPrice value={order.total} className="font-title-md text-title-md text-primary" />
                <Pressable className="bg-primary-container px-4 py-2 rounded-full" onPress={() => setSelectedOrder(order)}>
                  <Text className="font-title-md text-sm text-on-primary-container">
                    {order.status === 'pending' || order.status === 'preparing' ? 'Xử lý đơn' : 'Xem chi tiết'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={!!selectedOrder} animationType="slide" transparent onRequestClose={() => setSelectedOrder(null)}>
        <View className="flex-1 bg-on-background/50 justify-end">
          <View className="bg-surface w-full rounded-t-[32px] max-h-[85%]">
            <View className="p-container-margin border-b border-outline-variant/30 flex-row justify-between items-center">
              <Text className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">Chi tiết đơn #{selectedOrder?.code}</Text>
              <Pressable className="p-2 bg-surface-container rounded-full" onPress={() => setSelectedOrder(null)}>
                <MaterialIcons name="close" size={20} color={colors.onSurfaceVariant} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
              <View className="bg-surface-container-low p-md rounded-lg gap-sm">
                <Text className="font-title-md text-title-md text-on-surface">Thông tin khách hàng</Text>
                <View className="pl-2">
                  <Text className="font-body-lg text-body-lg font-bold text-on-surface">{selectedOrder?.user?.fullName}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant mt-1">{selectedOrder?.user?.phone}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant mt-1">{selectedOrder?.address?.addressLine ?? 'Tự đến lấy tại cửa hàng'}</Text>
                </View>
              </View>

              <View className="gap-sm">
                <Text className="font-title-md text-title-md text-on-surface">Danh sách món</Text>
                {selectedOrder?.items.map((item) => (
                  <View key={item.id} className="flex-row items-center gap-sm bg-surface-container p-sm rounded-lg">
                    <View className="flex-1">
                      <Text className="font-body-lg text-body-lg font-bold text-on-surface">{item.productName}</Text>
                      <Text className="font-body-sm text-body-sm text-on-surface-variant">{item.variantName ?? 'Mặc định'}</Text>
                    </View>
                    <View className="items-end">
                      <Text className="font-title-md text-title-md text-on-surface">x{item.quantity}</Text>
                      <Text className="font-body-sm text-body-sm text-primary">{formatPrice(item.lineTotal)}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View className="flex-row justify-between items-center py-sm border-t border-b border-outline-variant/30">
                <Text className="font-title-md text-title-md text-on-surface">Tổng cộng</Text>
                {selectedOrder ? <FormattedPrice value={selectedOrder.total} className="font-headline-lg-mobile text-headline-lg-mobile text-primary" /> : null}
              </View>

              {selectedOrder && NEXT_STATUS[selectedOrder.status] ? (
                <Pressable
                  className="bg-primary-container w-full py-3 rounded-full items-center"
                  onPress={async () => {
                    await updateStatus.mutateAsync({ id: selectedOrder.id, status: NEXT_STATUS[selectedOrder.status]! });
                    setSelectedOrder(null);
                  }}
                >
                  <Text className="font-title-md text-title-md text-on-primary-container">{NEXT_ACTION_LABEL[selectedOrder.status]}</Text>
                </Pressable>
              ) : null}
              {selectedOrder && selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' ? (
                <Pressable
                  className="w-full py-3 rounded-full items-center border-2 border-outline-variant"
                  onPress={async () => {
                    await updateStatus.mutateAsync({ id: selectedOrder.id, status: 'cancelled' });
                    setSelectedOrder(null);
                  }}
                >
                  <Text className="font-title-md text-title-md text-on-surface-variant">Huỷ đơn</Text>
                </Pressable>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
