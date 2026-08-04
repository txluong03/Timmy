import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useWallet, useCreateTopupRequest, useCheckTopupRequest } from '@/hooks/useWallet';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { ClayButton } from '@/components/common/ClayButton';
import { EmptyState, TIMMY_MASCOT_URL } from '@/components/common/EmptyState';
import { formatPrice } from '@/components/common/FormattedPrice';
import { WalletTransactionType } from '@/types';
import { TopupRequest } from '@/services/walletApi';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Wallet'>;

const QUICK_AMOUNTS = [20000, 50000, 100000, 200000, 500000];
const POLL_INTERVAL_MS = 5000;

const TX_META: Record<WalletTransactionType, { label: string; icon: keyof typeof MaterialIcons.glyphMap; color: string; sign: string }> = {
  topup: { label: 'Nạp tiền', icon: 'add-circle', color: colors.secondary, sign: '+' },
  payment: { label: 'Thanh toán đơn hàng', icon: 'shopping-bag', color: colors.error, sign: '-' },
  refund: { label: 'Hoàn tiền', icon: 'replay-circle-filled', color: colors.primary, sign: '+' },
};

function TopupQrModal({ request, onClose }: { request: TopupRequest; onClose: () => void }) {
  const check = useCheckTopupRequest();
  const closedRef = useRef(false);

  const runCheck = async (silent: boolean) => {
    try {
      const result = await check.mutateAsync(request.requestId);
      if (result.matched && !closedRef.current) {
        closedRef.current = true;
        onClose();
        Alert.alert('Thành công', `Đã nạp ${formatPrice(request.amount)} vào Ví Timmy!`);
      } else if (!silent) {
        Alert.alert('Chưa nhận được', 'Timmy chưa thấy giao dịch chuyển khoản của bạn, thử lại sau ít phút nhé.');
      }
    } catch (e: any) {
      if (!silent) Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể kiểm tra giao dịch');
      if (e?.response?.data?.errors?.code === 'TOPUP_EXPIRED' || e?.response?.status === 410) {
        closedRef.current = true;
        onClose();
      }
    }
  };

  useEffect(() => {
    const interval = setInterval(() => runCheck(true), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 items-center justify-center px-6">
        <View className="w-full bg-surface rounded-2xl p-lg items-center gap-sm">
          <Text className="font-title-md text-title-md text-on-surface">Quét mã để chuyển khoản</Text>
          <Text className="font-display-lg text-[24px] text-primary">{formatPrice(request.amount)}</Text>
          <Image source={{ uri: request.qrUrl }} style={{ width: 220, height: 220 }} resizeMode="contain" />
          <View className="w-full bg-surface-container rounded-xl pt-sm pr-sm pb-sm pl-md gap-1">
            <Text className="font-body-sm text-[12px] text-on-surface-variant">
              Ngân hàng: <Text className="font-title-md text-on-surface">{request.bankAccount.bank}</Text>
            </Text>
            <Text className="font-body-sm text-[12px] text-on-surface-variant">
              Số tài khoản: <Text className="font-title-md text-on-surface">{request.bankAccount.accountNumber}</Text>
            </Text>
            <Text className="font-body-sm text-[12px] text-on-surface-variant">
              Chủ tài khoản: <Text className="font-title-md text-on-surface">{request.bankAccount.accountName}</Text>
            </Text>
            <Text className="font-body-sm text-[12px] text-on-surface-variant">
              Nội dung CK: <Text className="font-title-md text-primary">{request.code}</Text>
            </Text>
          </View>
          <Text className="font-body-sm text-[11px] text-on-surface-variant text-center">
            Giữ đúng nội dung chuyển khoản để hệ thống tự nhận diện. Sau khi chuyển, Timmy sẽ tự kiểm tra mỗi 5 giây.
          </Text>
          <Pressable
            disabled={check.isPending}
            onPress={() => runCheck(false)}
            className="w-full bg-primary-container rounded-xl py-3 items-center justify-center"
            style={{ opacity: check.isPending ? 0.6 : 1 }}
          >
            {check.isPending ? (
              <ActivityIndicator color={colors.onPrimaryContainer} />
            ) : (
              <Text className="font-title-md text-[13px] text-on-primary-container text-center">Tôi đã chuyển khoản — Kiểm tra ngay</Text>
            )}
          </Pressable>
          <Text className="font-label-caps text-label-caps text-on-surface-variant mt-xs" onPress={onClose}>
            Đóng
          </Text>
        </View>
      </View>
    </Modal>
  );
}

export default function WalletScreen({ navigation }: Props) {
  const { data: wallet, refetch: refetchWallet } = useWallet();
  const createTopup = useCreateTopupRequest();
  const [customAmount, setCustomAmount] = useState('');
  const [pendingTopup, setPendingTopup] = useState<TopupRequest | null>(null);

  useFocusEffect(
    useCallback(() => {
      refetchWallet();
    }, [refetchWallet]),
  );

  const handleTopUp = async (amount: number) => {
    if (!amount || amount <= 0) {
      Alert.alert('Số tiền không hợp lệ', 'Vui lòng nhập số tiền cần nạp');
      return;
    }
    try {
      const request = await createTopup.mutateAsync(amount);
      setCustomAmount('');
      setPendingTopup(request);
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể tạo yêu cầu nạp tiền');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Ví Timmy</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        <View className="bg-primary-container rounded-xl p-md flex-row justify-between items-center overflow-hidden">
          <View>
            <Text className="font-label-caps text-label-caps text-on-primary-container opacity-80 uppercase mb-1">Số dư Ví Timmy</Text>
            <Text className="font-display-lg text-[32px] text-on-primary-container">{formatPrice(wallet?.balance ?? 0)}</Text>
          </View>
          <Image source={{ uri: TIMMY_MASCOT_URL }} style={{ width: 72, height: 72 }} resizeMode="contain" />
        </View>

        <ClayCard className="p-md gap-sm">
          <Text className="font-title-md text-body-lg text-on-surface mb-xs">Nạp tiền qua chuyển khoản</Text>
          <Text className="font-body-sm text-[12px] text-on-surface-variant mb-sm">
            Quét mã QR VietQR để chuyển khoản ngân hàng thật — số dư được cộng tự động ngay khi Timmy nhận được tiền.
          </Text>
          <View className="flex-row flex-wrap gap-sm">
            {QUICK_AMOUNTS.map((amount) => (
              <Pressable
                key={amount}
                className="px-4 py-2 rounded-full bg-surface-container-highest"
                onPress={() => handleTopUp(amount)}
              >
                <Text className="font-title-md text-sm text-on-surface">{formatPrice(amount)}</Text>
              </Pressable>
            ))}
          </View>
          <View className="gap-sm mt-xs">
            <TextInput
              className="w-full rounded-xl bg-surface-container-highest px-sm py-3 font-body-sm text-body-sm text-on-surface"
              placeholder="Số tiền khác..."
              placeholderTextColor={colors.outline}
              keyboardType="number-pad"
              value={customAmount}
              onChangeText={setCustomAmount}
            />
            <ClayButton label="Nạp" loading={createTopup.isPending} onPress={() => handleTopUp(Number(customAmount))} />
          </View>
        </ClayCard>

        <View>
          <Text className="font-title-md text-title-md text-on-surface mb-sm">Lịch sử giao dịch</Text>
          {!wallet?.transactions.length ? (
            <EmptyState title="Chưa có giao dịch nào" subtitle="Nạp tiền hoặc đặt hàng để bắt đầu sử dụng Ví Timmy nhé!" />
          ) : (
            <View className="gap-sm">
              {wallet.transactions.map((tx) => {
                const meta = TX_META[tx.type];
                return (
                  <ClayCard key={tx.id} className="p-md flex-row items-center gap-sm">
                    <View className="w-11 h-11 rounded-full items-center justify-center" style={{ backgroundColor: `${meta.color}22` }}>
                      <MaterialIcons name={meta.icon} size={22} color={meta.color} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-title-md text-body-lg text-on-surface">{tx.note ?? meta.label}</Text>
                      <Text className="font-body-sm text-[11px] text-on-surface-variant">
                        {new Date(tx.createdAt).toLocaleString('vi-VN')}
                      </Text>
                    </View>
                    <Text className="font-title-md text-body-lg" style={{ color: meta.color }}>
                      {meta.sign}{formatPrice(tx.amount)}
                    </Text>
                  </ClayCard>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {pendingTopup ? (
        <TopupQrModal
          request={pendingTopup}
          onClose={() => {
            setPendingTopup(null);
            refetchWallet();
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}
