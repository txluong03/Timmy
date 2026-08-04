import React from 'react';
import { Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAdminDashboard } from '@/hooks/useAdminDashboard';
import { useAuthStore } from '@/store/useAuthStore';
import { TIMMY_LOGO } from '@/components/common/EmptyState';
import { FormattedPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

const STAT_CARDS = [
  { key: 'revenueToday', label: 'Doanh thu hôm nay', icon: 'payments' as const, bg: colors.primaryContainer, fg: colors.primary },
  { key: 'orderCount', label: 'Tổng đơn hàng', icon: 'local-shipping' as const, bg: colors.secondaryContainer, fg: colors.secondary },
  { key: 'customerCount', label: 'Khách hàng', icon: 'group' as const, bg: colors.tertiaryContainer, fg: colors.tertiary },
  { key: 'pendingCount', label: 'Đơn chờ xử lý', icon: 'pending-actions' as const, bg: colors.errorContainer, fg: colors.error },
];

export default function AdminDashboardScreen() {
  const { data: stats } = useAdminDashboard();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const statValue: Record<string, string | number> = {
    revenueToday: stats ? `${(stats.revenue.today / 1000).toLocaleString('vi-VN')}k` : '—',
    orderCount: stats?.orderCount ?? '—',
    customerCount: stats?.customerCount ?? '—',
    pendingCount: stats?.pendingCount ?? '—',
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center justify-between bg-surface">
        <View className="flex-row items-center gap-sm">
          <View style={{ width: 40, height: 40 }} className="rounded-full overflow-hidden border-2 border-surface bg-surface-container items-center justify-center">
            <Image source={TIMMY_LOGO} style={{ width: 32, height: 32 }} resizeMode="contain" />
          </View>
          <Text className="font-headline-lg-mobile text-[20px] text-primary">Tăm Cay Timmy</Text>
        </View>
        <Pressable
          className="w-10 h-10 rounded-full bg-surface-container items-center justify-center"
          onPress={() =>
            Alert.alert('Đăng xuất', `Xin chào Admin, đăng xuất khỏi ${user.fullName}?`, [{ text: 'Huỷ' }, { text: 'Đăng xuất', onPress: logout, style: 'destructive' }])
          }
        >
          <MaterialIcons name="logout" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View>
          <Text className="font-headline-lg-mobile text-headline-lg-mobile text-on-background mb-xs">Tổng quan cửa hàng</Text>
          <Text className="font-body-lg text-body-lg text-on-surface-variant">Chào Admin! Đây là tình hình bán hàng hôm nay.</Text>
        </View>

        <View className="flex-row flex-wrap gap-gutter">
          {STAT_CARDS.map((card) => (
            <View key={card.key} className="w-[47%] bg-surface rounded-2xl p-md" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 5 }}>
              <View className="w-10 h-10 rounded-lg items-center justify-center mb-sm" style={{ backgroundColor: card.bg }}>
                <MaterialIcons name={card.icon} size={20} color={card.fg} />
              </View>
              <Text className="font-body-sm text-body-sm text-on-surface-variant mb-xs">{card.label}</Text>
              <Text className="font-title-md text-title-md text-on-background">{statValue[card.key]}</Text>
            </View>
          ))}
        </View>

        <View className="bg-surface rounded-3xl p-md" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 5 }}>
          <Text className="font-title-md text-title-md text-on-background mb-md">Doanh thu</Text>
          <View className="gap-sm">
            <View className="flex-row justify-between">
              <Text className="font-body-sm text-body-sm text-on-surface-variant">Hôm nay</Text>
              <FormattedPrice value={stats?.revenue.today ?? 0} className="font-title-md text-body-sm text-on-background" />
            </View>
            <View className="flex-row justify-between">
              <Text className="font-body-sm text-body-sm text-on-surface-variant">Tuần này</Text>
              <FormattedPrice value={stats?.revenue.week ?? 0} className="font-title-md text-body-sm text-on-background" />
            </View>
            <View className="flex-row justify-between">
              <Text className="font-body-sm text-body-sm text-on-surface-variant">Tháng này</Text>
              <FormattedPrice value={stats?.revenue.month ?? 0} className="font-title-md text-body-sm text-on-background" />
            </View>
          </View>
        </View>

        <View className="bg-surface rounded-3xl p-md" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 5 }}>
          <Text className="font-title-md text-title-md text-on-background mb-md">Món bán chạy</Text>
          <View className="gap-sm">
            {stats?.topProducts?.length ? (
              stats.topProducts.map((p, index) => (
                <View key={p.productId} className="flex-row items-center gap-sm p-3 bg-surface-container rounded-2xl">
                  <View className="w-8 h-8 rounded-full bg-primary-container items-center justify-center">
                    <Text className="font-title-md text-on-primary-container">{index + 1}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-title-md text-on-background" numberOfLines={1}>
                      {p.name}
                    </Text>
                    <Text className="font-body-sm text-body-sm text-on-surface-variant">{p.quantitySold} đã bán</Text>
                  </View>
                  <FormattedPrice value={p.revenue} className="font-title-md text-primary" />
                </View>
              ))
            ) : (
              <Text className="font-body-sm text-body-sm text-on-surface-variant">Chưa có dữ liệu bán hàng</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
