import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

const TIMMY_MASCOT_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBXDSQ6a0UXb76BLdKK_ss8UicE3NuntEXpoe1T8Ah1QZOK5NntrwHspp1C4SEACMm2KFJCGNDT5wEM2iEu5gH52vjG7487gKta3JdeDTFJeSPwy9WoJEmnnAbWs3bb_W-jn7zlGSh4mV2AqoJaeELWAUTd_TNNhNCOWKKl39Me6XXhiIgquV0pSaHHzXcLfIAmyaUK3Or2sLHi5_Qs7e8YDXW1JHNwrB9r5kth6GeTByht-PNrvJ5Mlg';

/** Logo thương hiệu "Tăm Cay Timmy" (ảnh local) — dùng cho avatar góc trái TopAppBar. */
const TIMMY_LOGO = require('../../assets/timmy-logo.png');

/** Mascot Timmy ngồi cạnh thùng hàng, dùng riêng cho mọi empty state (giỏ hàng, đơn hàng, tìm kiếm...). */
const TIMMY_EMPTY_IMAGE = require('../../assets/timmy-empty.jpg');

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  onPressCta?: () => void;
}

export function EmptyState({ title, subtitle, ctaLabel, onPressCta }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center py-xl px-container-margin">
      <View
        className="w-48 h-48 rounded-full bg-surface-container items-center justify-center mb-md overflow-hidden"
        style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 5 }}
      >
        <Image source={TIMMY_EMPTY_IMAGE} className="w-40 h-40" resizeMode="cover" />
      </View>
      <Text className="font-title-md text-title-md text-primary mb-xs text-center">{title}</Text>
      {subtitle ? <Text className="font-body-lg text-body-lg text-on-surface-variant text-center max-w-[250px]">{subtitle}</Text> : null}
      {ctaLabel && onPressCta ? (
        <Pressable
          onPress={onPressCta}
          className="flex-row items-center gap-1 bg-primary-container rounded-full px-6 py-3 mt-md"
          style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 }}
        >
          <Text className="font-title-md text-body-lg text-on-primary-container">{ctaLabel}</Text>
          <MaterialIcons name="arrow-forward" size={18} color={colors.onPrimaryContainer} />
        </Pressable>
      ) : null}
    </View>
  );
}

export { TIMMY_MASCOT_URL, TIMMY_LOGO };
