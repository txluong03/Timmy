import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useCustomers, useCustomerDetail } from '@/hooks/useCustomers';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { FormattedPrice, formatPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'AdminUsers'>;

const TIER_LABEL: Record<string, string> = { bronze: 'Đồng', silver: 'Bạc', gold: 'Vàng' };

export default function AdminUsersScreen({ navigation }: Props) {
  const [search, setSearch] = useState('');
  const { data } = useCustomers(search);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: detail } = useCustomerDetail(selectedId ?? undefined);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Quản lý khách hàng</Text>
      </View>

      <View className="px-container-margin pb-sm">
        <View className="flex-row items-center bg-surface-container rounded-full px-sm py-2">
          <MaterialIcons name="search" size={20} color={colors.outline} />
          <TextInput
            className="flex-1 ml-2 font-body-sm text-body-sm text-on-surface"
            placeholder="Tìm theo tên hoặc số điện thoại..."
            placeholderTextColor={colors.outline}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, gap: 10, paddingBottom: 24 }}>
        <Text className="font-body-sm text-body-sm text-on-surface-variant">{data?.meta.totalItems ?? 0} khách hàng</Text>
        {data?.items.map((customer) => (
          <Pressable key={customer.id} onPress={() => setSelectedId(customer.id)}>
            <ClayCard className="p-md flex-row items-center gap-sm">
              <View className="w-10 h-10 rounded-full bg-secondary-container items-center justify-center">
                <MaterialIcons name="person" size={20} color={colors.onSecondaryContainer} />
              </View>
              <View className="flex-1">
                <Text className="font-title-md text-body-lg text-on-surface">{customer.fullName}</Text>
                <Text className="font-body-sm text-body-sm text-on-surface-variant">{customer.phone}</Text>
              </View>
              <View className="items-end">
                <Text className="font-label-caps text-[10px] text-primary">{TIER_LABEL[customer.memberTier]}</Text>
                <Text className="font-body-sm text-body-sm text-on-surface-variant">{customer._count.orders} đơn</Text>
              </View>
            </ClayCard>
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={!!selectedId} animationType="slide" transparent onRequestClose={() => setSelectedId(null)}>
        <View className="flex-1 bg-on-background/50 justify-end">
          <View className="bg-surface w-full rounded-t-[32px] max-h-[85%]">
            <View className="p-container-margin border-b border-outline-variant/30 flex-row justify-between items-center">
              <Text className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">{detail?.fullName ?? 'Khách hàng'}</Text>
              <Pressable className="p-2 bg-surface-container rounded-full" onPress={() => setSelectedId(null)}>
                <MaterialIcons name="close" size={20} color={colors.onSurfaceVariant} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
              {detail ? (
                <>
                  <View className="flex-row gap-sm">
                    <ClayCard className="flex-1 p-sm items-center">
                      <Text className="font-body-sm text-body-sm text-on-surface-variant">Điểm</Text>
                      <Text className="font-title-md text-title-md text-primary">{detail.points}</Text>
                    </ClayCard>
                    <ClayCard className="flex-1 p-sm items-center">
                      <Text className="font-body-sm text-body-sm text-on-surface-variant">Hạng</Text>
                      <Text className="font-title-md text-title-md text-primary">{TIER_LABEL[detail.memberTier]}</Text>
                    </ClayCard>
                    <ClayCard className="flex-1 p-sm items-center">
                      <Text className="font-body-sm text-body-sm text-on-surface-variant">Đã chi</Text>
                      <FormattedPrice value={detail.totalSpent} className="font-title-md text-title-md text-primary" />
                    </ClayCard>
                  </View>
                  <Text className="font-title-md text-title-md text-on-surface mt-sm">Lịch sử đơn hàng</Text>
                  {detail.orders.map((order) => (
                    <View key={order.id} className="flex-row justify-between items-center p-sm bg-surface-container rounded-lg">
                      <View>
                        <Text className="font-body-lg text-body-lg text-on-surface">#{order.code}</Text>
                        <Text className="font-body-sm text-body-sm text-on-surface-variant">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</Text>
                      </View>
                      <Text className="font-title-md text-body-lg text-primary">{formatPrice(order.total)}</Text>
                    </View>
                  ))}
                </>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
