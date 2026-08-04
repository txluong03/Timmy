import React from 'react';
import { Image, Text, View } from 'react-native';

const TIMMY_MASCOT_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBXDSQ6a0UXb76BLdKK_ss8UicE3NuntEXpoe1T8Ah1QZOK5NntrwHspp1C4SEACMm2KFJCGNDT5wEM2iEu5gH52vjG7487gKta3JdeDTFJeSPwy9WoJEmnnAbWs3bb_W-jn7zlGSh4mV2AqoJaeELWAUTd_TNNhNCOWKKl39Me6XXhiIgquV0pSaHHzXcLfIAmyaUK3Or2sLHi5_Qs7e8YDXW1JHNwrB9r5kth6GeTByht-PNrvJ5Mlg';

/** Logo thương hiệu "Tăm Cay Timmy" (ảnh local) — dùng cho avatar góc trái TopAppBar. */
const TIMMY_LOGO = require('../../assets/timmy-logo.png');

interface EmptyStateProps {
  title: string;
  subtitle?: string;
}

/** Mascot Timmy cầm kính lúp — dùng chung cho mọi empty state (tìm kiếm, giỏ hàng, thông báo...). */
export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center py-xl px-container-margin">
      <View
        className="w-48 h-48 rounded-full bg-surface-container items-center justify-center mb-md"
        style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 5 }}
      >
        <Image source={{ uri: TIMMY_MASCOT_URL }} className="w-40 h-40" resizeMode="contain" />
      </View>
      <Text className="font-title-md text-title-md text-primary mb-xs text-center">{title}</Text>
      {subtitle ? <Text className="font-body-lg text-body-lg text-on-surface-variant text-center max-w-[250px]">{subtitle}</Text> : null}
    </View>
  );
}

export { TIMMY_MASCOT_URL, TIMMY_LOGO };
