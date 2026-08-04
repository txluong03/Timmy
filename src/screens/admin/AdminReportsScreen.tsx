import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useAdminReports } from '@/hooks/useAdminDashboard';
import { IconButton } from '@/components/common/IconButton';
import { formatPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'AdminReports'>;

const STATUS_LABEL: Record<string, string> = {
  pending: 'Chờ xử lý',
  preparing: 'Đang chuẩn bị',
  delivering: 'Đang giao',
  completed: 'Hoàn tất',
  cancelled: 'Đã huỷ',
};

const STATUS_COLOR: Record<string, string> = {
  pending: colors.tertiary,
  preparing: colors.secondary,
  delivering: colors.primary,
  completed: '#2c4d43',
  cancelled: colors.error,
};

export default function AdminReportsScreen({ navigation }: Props) {
  const { data: reports } = useAdminReports();

  const maxRevenue = Math.max(1, ...(reports?.revenueByDay.map((d) => d.total) ?? [1]));
  const totalOrders = reports?.statusCounts.reduce((s, c) => s + c.count, 0) ?? 0;
  const maxCategorySales = Math.max(1, ...(reports?.categorySales.map((c) => c.total) ?? [1]));

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Thống kê & báo cáo</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        <View className="bg-surface rounded-3xl p-md" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 5 }}>
          <Text className="font-title-md text-title-md text-on-background mb-md">Doanh thu 7 ngày qua</Text>
          <View className="flex-row items-end justify-between" style={{ height: 140 }}>
            {reports?.revenueByDay.map((day, i) => {
              const heightPct = (day.total / maxRevenue) * 100;
              const isToday = i === reports.revenueByDay.length - 1;
              return (
                <View key={i} className="items-center flex-1 h-full justify-end">
                  <View
                    style={{
                      width: '60%',
                      height: `${Math.max(heightPct, 3)}%`,
                      backgroundColor: isToday ? colors.primary : colors.primaryContainer,
                      borderRadius: 8,
                    }}
                  />
                  <Text className="font-label-caps text-[10px] text-on-surface-variant mt-xs">{day.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View className="bg-surface rounded-3xl p-md" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 5 }}>
          <Text className="font-title-md text-title-md text-on-background mb-md">Đơn hàng theo trạng thái</Text>
          <View className="gap-sm">
            {reports?.statusCounts.map((s) => (
              <View key={s.status}>
                <View className="flex-row justify-between mb-xs">
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">{STATUS_LABEL[s.status] ?? s.status}</Text>
                  <Text className="font-title-md text-body-sm text-on-surface">
                    {s.count} ({totalOrders ? Math.round((s.count / totalOrders) * 100) : 0}%)
                  </Text>
                </View>
                <View className="h-2 rounded-full bg-surface-container-highest overflow-hidden">
                  <View
                    style={{
                      width: `${totalOrders ? (s.count / totalOrders) * 100 : 0}%`,
                      height: '100%',
                      backgroundColor: STATUS_COLOR[s.status] ?? colors.primary,
                    }}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className="bg-surface rounded-3xl p-md" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 5 }}>
          <Text className="font-title-md text-title-md text-on-background mb-md">Doanh thu theo danh mục</Text>
          <View className="gap-sm">
            {reports?.categorySales.length ? (
              reports.categorySales
                .sort((a, b) => b.total - a.total)
                .map((cat) => (
                  <View key={cat.name}>
                    <View className="flex-row justify-between mb-xs">
                      <Text className="font-body-sm text-body-sm text-on-surface-variant">{cat.name}</Text>
                      <Text className="font-title-md text-body-sm text-on-surface">{formatPrice(cat.total)}</Text>
                    </View>
                    <View className="h-2 rounded-full bg-surface-container-highest overflow-hidden">
                      <View style={{ width: `${(cat.total / maxCategorySales) * 100}%`, height: '100%', backgroundColor: colors.secondary }} />
                    </View>
                  </View>
                ))
            ) : (
              <Text className="font-body-sm text-body-sm text-on-surface-variant">Chưa có dữ liệu doanh thu</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
