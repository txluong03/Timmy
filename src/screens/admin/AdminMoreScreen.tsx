import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/constants/theme';

type Nav = StackNavigationProp<RootStackParamList>;

const MENU_ITEMS = [
  { key: 'AdminReports', label: 'Thống kê & báo cáo', icon: 'bar-chart' as const, bg: colors.secondaryContainer, fg: colors.onSecondaryContainer },
  { key: 'AdminUsers', label: 'Quản lý khách hàng', icon: 'group' as const, bg: colors.secondaryContainer, fg: colors.onSecondaryContainer },
  { key: 'AdminVouchers', label: 'Khuyến mãi', icon: 'local-offer' as const, bg: colors.primaryContainer, fg: colors.onPrimaryContainer },
  { key: 'AdminBanners', label: 'Banner trang chủ', icon: 'image' as const, bg: colors.tertiaryContainer, fg: colors.onTertiaryContainer },
  { key: 'AdminReviews', label: 'Quản lý đánh giá', icon: 'star' as const, bg: colors.errorContainer, fg: colors.error },
  { key: 'AdminSettings', label: 'Cấu hình hệ thống', icon: 'settings' as const, bg: colors.surfaceContainerHighest, fg: colors.onSurfaceVariant },
] as const;

export default function AdminMoreScreen() {
  const navigation = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base bg-surface-container-low">
        <Text className="font-headline-lg-mobile text-[20px] text-primary">Quản trị khác</Text>
        <Text className="font-body-sm text-body-sm text-on-surface-variant mt-xs">Xin chào, {user.fullName}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        {MENU_ITEMS.map((item) => (
          <Pressable key={item.key} onPress={() => navigation.navigate(item.key as never)}>
            <View
              className="flex-row items-center p-md rounded-xl bg-surface-container"
              style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 }}
            >
              <View className="w-11 h-11 rounded-full items-center justify-center mr-sm" style={{ backgroundColor: item.bg }}>
                <MaterialIcons name={item.icon} size={22} color={item.fg} />
              </View>
              <Text className="flex-1 font-body-lg text-body-lg font-bold text-on-surface">{item.label}</Text>
              <MaterialIcons name="chevron-right" size={22} color={colors.outline} />
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
