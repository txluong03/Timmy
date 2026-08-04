import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useNotifications, useMarkNotificationRead } from '@/hooks/useNotifications';
import { IconButton } from '@/components/common/IconButton';
import { EmptyState } from '@/components/common/EmptyState';
import { AppNotification, NotificationType } from '@/types';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Notification'>;

const TYPE_ICON: Record<NotificationType, keyof typeof MaterialIcons.glyphMap> = {
  order: 'local-shipping',
  promo: 'celebration',
  system: 'info',
  reward: 'loyalty',
};
const TYPE_BG: Record<NotificationType, string> = {
  order: colors.secondaryContainer,
  promo: colors.primaryFixed,
  system: colors.surfaceContainerHighest,
  reward: colors.tertiaryContainer,
};
const TYPE_FG: Record<NotificationType, string> = {
  order: colors.secondary,
  promo: colors.primary,
  system: colors.onSurfaceVariant,
  reward: colors.onTertiaryContainer,
};

const FILTERS: Array<{ key: 'all' | NotificationType; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'order', label: 'Đơn hàng' },
  { key: 'promo', label: 'Khuyến mãi' },
];

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Hôm qua' : `${days} ngày trước`;
}

export default function NotificationScreen({ navigation }: Props) {
  const { data: notifications } = useNotifications();
  const markRead = useMarkNotificationRead();
  const [filter, setFilter] = useState<'all' | NotificationType>('all');

  const filtered = useMemo(
    () => (notifications ?? []).filter((n) => filter === 'all' || n.type === filter),
    [notifications, filter],
  );

  const handlePress = (item: AppNotification) => {
    if (!item.isRead) markRead.mutate(item.id);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center justify-between bg-surface">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-headline-lg-mobile text-headline-lg-mobile text-primary">Thông báo</Text>
        <View className="w-10 h-10 rounded-full bg-secondary-container items-center justify-center">
          <MaterialIcons name="notifications" size={20} color={colors.onSecondaryContainer} />
        </View>
      </View>

      <View className="py-md">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                className="px-4 py-2 rounded-xl"
                style={{ backgroundColor: active ? colors.primaryContainer : colors.surfaceContainerHigh }}
                onPress={() => setFilter(f.key)}
              >
                <Text className="font-title-md text-sm" style={{ color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant }}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {!filtered.length ? (
        <EmptyState title="Chưa có thông báo" subtitle="Khi có cập nhật mới, Timmy sẽ báo cho bạn ngay!" />
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingBottom: 24 }}>
          {filtered.map((item) => (
            <Pressable
              key={item.id}
              className="bg-surface-container-low rounded-lg p-sm flex-row gap-sm relative"
              style={{ opacity: item.isRead ? 0.8 : 1 }}
              onPress={() => handlePress(item)}
            >
              <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: TYPE_BG[item.type] }}>
                <MaterialIcons name={TYPE_ICON[item.type]} size={24} color={TYPE_FG[item.type]} />
              </View>
              <View className="flex-1">
                <View className="flex-row justify-between items-start mb-1">
                  <Text className="font-title-md text-title-md text-on-surface flex-1 pr-sm">{item.title}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant opacity-70">{timeAgo(item.createdAt)}</Text>
                </View>
                <Text className="font-body-sm text-body-sm text-on-surface-variant">{item.body}</Text>
              </View>
              {!item.isRead ? <View className="absolute top-4 right-4 w-3 h-3 bg-error rounded-full" /> : null}
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
