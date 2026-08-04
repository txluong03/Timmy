import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useVouchers, useMyVouchers, useSaveVoucher } from '@/hooks/useVouchers';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { EmptyState } from '@/components/common/EmptyState';
import { formatPrice } from '@/components/common/FormattedPrice';
import { Voucher } from '@/types';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Vouchers'>;

function VoucherCard({ voucher, isSaved, onSave }: { voucher: Voucher; isSaved: boolean; onSave?: () => void }) {
  const discountLabel = voucher.discountType === 'percent' ? `Giảm ${voucher.value}%` : `Giảm ${formatPrice(voucher.value)}`;
  return (
    <ClayCard className="p-md flex-row items-center gap-sm">
      <View className="w-14 h-14 rounded-full bg-primary-fixed items-center justify-center">
        <MaterialIcons name="local-offer" size={26} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="font-title-md text-body-lg text-primary">{voucher.code}</Text>
        <Text className="font-body-sm text-body-sm text-on-surface-variant">{voucher.description}</Text>
        <Text className="font-label-caps text-[10px] text-on-surface-variant mt-xs">
          {discountLabel}
          {voucher.minOrderValue > 0 ? ` · đơn từ ${formatPrice(voucher.minOrderValue)}` : ''}
        </Text>
      </View>
      {onSave ? (
        <MaterialIcons
          name={isSaved ? 'bookmark' : 'bookmark-border'}
          size={24}
          color={colors.primary}
          onPress={isSaved ? undefined : onSave}
        />
      ) : null}
    </ClayCard>
  );
}

export default function VouchersScreen({ navigation }: Props) {
  const { data: vouchers } = useVouchers();
  const { data: myVouchers } = useMyVouchers();
  const saveVoucher = useSaveVoucher();

  const savedIds = new Set((myVouchers ?? []).map((v) => v.voucherId));

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Ưu đãi</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        {myVouchers?.length ? (
          <View>
            <Text className="font-title-md text-title-md text-on-surface mb-sm">Ví ưu đãi của bạn</Text>
            <View className="gap-sm">
              {myVouchers.map((uv) => (
                <VoucherCard key={uv.id} voucher={uv.voucher} isSaved />
              ))}
            </View>
          </View>
        ) : null}

        <View>
          <Text className="font-title-md text-title-md text-on-surface mb-sm">Tất cả ưu đãi</Text>
          {!vouchers?.length ? (
            <EmptyState
              title="Chưa có ưu đãi nào"
              subtitle="Timmy sẽ sớm có ưu đãi mới, quay lại sau nhé!"
              ctaLabel="Khám phá ngay"
              onPressCta={() => navigation.navigate('CustomerTabs', { screen: 'Home' })}
            />
          ) : (
            <View className="gap-sm">
              {vouchers.map((voucher) => (
                <VoucherCard
                  key={voucher.id}
                  voucher={voucher}
                  isSaved={savedIds.has(voucher.id)}
                  onSave={() => saveVoucher.mutate(voucher.id)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
