import React from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useLoyalty } from '@/hooks/useLoyalty';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { EmptyState, TIMMY_MASCOT_URL } from '@/components/common/EmptyState';
import { formatPrice } from '@/components/common/FormattedPrice';
import { MemberTier } from '@/types';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Membership'>;

const TIER_COLOR: Record<MemberTier, string> = { bronze: '#8d6748', silver: '#8a8f98', gold: '#c9932f' };
const TIER_BG: Record<MemberTier, string> = { bronze: '#f0e2d3', silver: '#eceff1', gold: '#fbecc8' };

export default function MembershipScreen({ navigation }: Props) {
  const { data: loyalty } = useLoyalty();

  const currentIndex = loyalty?.tierBenefits.findIndex((t) => t.tier === loyalty.memberTier) ?? 0;
  const nextTier = loyalty?.tierBenefits[currentIndex + 1];
  const currentTierInfo = loyalty?.tierBenefits[currentIndex];
  const progress = nextTier && currentTierInfo ? Math.min(1, ((loyalty!.points - currentTierInfo.minPoints) / (nextTier.minPoints - currentTierInfo.minPoints))) : 1;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Hạng thành viên</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        <View className="bg-primary-container rounded-xl p-md items-center overflow-hidden">
          <Image source={{ uri: TIMMY_MASCOT_URL }} style={{ width: 88, height: 88 }} resizeMode="contain" />
          <Text className="font-label-caps text-label-caps text-on-primary-container opacity-80 uppercase mt-sm">Hạng hiện tại</Text>
          <Text className="font-display-lg text-[32px] text-on-primary-container">{currentTierInfo?.label ?? 'Đồng'}</Text>
          <Text className="font-body-sm text-body-sm text-on-primary-container mt-xs">{loyalty?.points ?? 0} Timmy Coins</Text>

          {nextTier ? (
            <View className="w-full mt-md">
              <View className="h-3 rounded-full bg-white/40 overflow-hidden">
                <View style={{ width: `${progress * 100}%`, height: '100%', backgroundColor: colors.onPrimaryContainer }} />
              </View>
              <Text className="font-body-sm text-[11px] text-on-primary-container mt-xs text-center">
                Còn {Math.max(0, nextTier.minPoints - (loyalty?.points ?? 0))} điểm nữa lên hạng {nextTier.label}
              </Text>
            </View>
          ) : (
            <Text className="font-body-sm text-[11px] text-on-primary-container mt-md">Bạn đã đạt hạng cao nhất! 🎉</Text>
          )}
        </View>

        <View>
          <Text className="font-title-md text-title-md text-on-surface mb-sm">Quyền lợi theo hạng</Text>
          <View className="gap-sm">
            {loyalty?.tierBenefits.map((tier) => {
              const isCurrent = tier.tier === loyalty.memberTier;
              return (
                <ClayCard key={tier.tier} className={`p-md flex-row items-center gap-sm ${isCurrent ? 'border-2 border-primary' : ''}`}>
                  <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: TIER_BG[tier.tier] }}>
                    <MaterialIcons name="stars" size={24} color={TIER_COLOR[tier.tier]} />
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2">
                      <Text className="font-title-md text-body-lg text-on-surface">Hạng {tier.label}</Text>
                      {isCurrent ? (
                        <View className="px-2 py-0.5 rounded-full bg-primary-container">
                          <Text className="font-label-caps text-[9px] text-on-primary-container">HIỆN TẠI</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text className="font-body-sm text-[12px] text-on-surface-variant mt-xs">
                      Từ {tier.minPoints} điểm · Tích điểm x{tier.pointsMultiplier}
                      {tier.freeShipThreshold === 0
                        ? ' · Miễn phí ship mọi đơn'
                        : tier.freeShipThreshold
                          ? ` · Miễn phí ship đơn từ ${formatPrice(tier.freeShipThreshold)}`
                          : ''}
                    </Text>
                  </View>
                </ClayCard>
              );
            })}
          </View>
        </View>

        <View>
          <Text className="font-title-md text-title-md text-on-surface mb-sm">Lịch sử điểm thưởng</Text>
          {!loyalty?.transactions.length ? (
            <EmptyState
              title="Chưa có lịch sử điểm"
              subtitle="Hoàn tất đơn hàng đầu tiên để bắt đầu tích điểm nhé!"
              ctaLabel="Khám phá ngay"
              onPressCta={() => navigation.navigate('CustomerTabs', { screen: 'Home' })}
            />
          ) : (
            <View className="gap-sm">
              {loyalty.transactions.map((tx) => (
                <View key={tx.id} className="flex-row items-center justify-between p-sm bg-surface-container rounded-lg">
                  <View className="flex-1 pr-sm">
                    <Text className="font-body-lg text-body-lg text-on-surface">{tx.note ?? (tx.type === 'earn' ? 'Tích điểm' : 'Đổi điểm')}</Text>
                    <Text className="font-body-sm text-[11px] text-on-surface-variant">{new Date(tx.createdAt).toLocaleString('vi-VN')}</Text>
                  </View>
                  <Text className="font-title-md text-body-lg" style={{ color: tx.type === 'earn' ? colors.secondary : colors.error }}>
                    {tx.type === 'earn' ? '+' : '-'}{tx.points}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
