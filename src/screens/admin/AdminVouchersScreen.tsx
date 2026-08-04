import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useVouchers, useSaveVoucherAdmin, useDeleteVoucher } from '@/hooks/useVouchers';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { ClayButton } from '@/components/common/ClayButton';
import { formatPrice } from '@/components/common/FormattedPrice';
import { DiscountType } from '@/types';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'AdminVouchers'>;

const inputClass = 'bg-surface-container-highest rounded-xl px-sm py-3 font-body-sm text-body-sm text-on-surface';

export default function AdminVouchersScreen({ navigation }: Props) {
  const { data: vouchers } = useVouchers();
  const saveVoucher = useSaveVoucherAdmin();
  const deleteVoucher = useDeleteVoucher();

  const [showForm, setShowForm] = useState(false);
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('percent');
  const [value, setValue] = useState('');
  const [minOrderValue, setMinOrderValue] = useState('');

  const resetForm = () => {
    setCode('');
    setDescription('');
    setDiscountType('percent');
    setValue('');
    setMinOrderValue('');
    setShowForm(false);
  };

  const handleCreate = async () => {
    if (!code.trim() || !description.trim() || !value) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ mã, mô tả và giá trị giảm');
      return;
    }
    try {
      await saveVoucher.mutateAsync({
        code: code.trim().toUpperCase(),
        description: description.trim(),
        discountType,
        value: Number(value),
        minOrderValue: minOrderValue ? Number(minOrderValue) : 0,
      });
      resetForm();
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể tạo mã giảm giá');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface flex-1">Khuyến mãi</Text>
        <Pressable className="bg-primary-container rounded-full px-3 py-2 flex-row items-center gap-1" onPress={() => setShowForm((v) => !v)}>
          <MaterialIcons name="add" size={18} color="#380a1a" />
          <Text className="font-title-md text-sm text-on-primary-fixed">Thêm mã</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        {showForm ? (
          <ClayCard className="p-md gap-sm">
            <TextInput className={inputClass} placeholder="Mã (VD: GIAM20)" autoCapitalize="characters" value={code} onChangeText={setCode} placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="Mô tả" value={description} onChangeText={setDescription} placeholderTextColor={colors.outline} />
            <View className="flex-row gap-sm">
              {(['percent', 'amount'] as const).map((t) => {
                const active = discountType === t;
                return (
                  <Pressable
                    key={t}
                    className="flex-1 h-11 rounded-lg items-center justify-center border-2"
                    style={{ borderColor: active ? colors.primary : colors.outlineVariant, backgroundColor: active ? colors.primaryContainer : 'transparent' }}
                    onPress={() => setDiscountType(t)}
                  >
                    <Text style={{ color: active ? colors.onPrimaryContainer : colors.onSurface }} className="font-body-sm text-body-sm">
                      {t === 'percent' ? 'Giảm %' : 'Giảm tiền'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              className={inputClass}
              placeholder={discountType === 'percent' ? 'Giá trị giảm (%, VD: 20)' : 'Giá trị giảm (đ, VD: 15000)'}
              keyboardType="number-pad"
              value={value}
              onChangeText={setValue}
              placeholderTextColor={colors.outline}
            />
            <TextInput
              className={inputClass}
              placeholder="Đơn tối thiểu (đ, không bắt buộc)"
              keyboardType="number-pad"
              value={minOrderValue}
              onChangeText={setMinOrderValue}
              placeholderTextColor={colors.outline}
            />
            <ClayButton label="Lưu mã giảm giá" loading={saveVoucher.isPending} onPress={handleCreate} />
          </ClayCard>
        ) : null}

        {vouchers?.map((voucher) => (
          <ClayCard key={voucher.id} className="p-md gap-xs">
            <View className="flex-row justify-between items-start">
              <View className="flex-1 pr-sm">
                <Text className="font-title-md text-body-lg text-primary">{voucher.code}</Text>
                <Text className="font-body-sm text-body-sm text-on-surface-variant">{voucher.description}</Text>
              </View>
              <Switch
                value={voucher.isActive}
                onValueChange={(isActive) => saveVoucher.mutate({ id: voucher.id, code: voucher.code, description: voucher.description, discountType: voucher.discountType, value: voucher.value, isActive })}
                trackColor={{ true: colors.secondaryContainer, false: colors.surfaceContainerHighest }}
                thumbColor={voucher.isActive ? colors.secondary : colors.outline}
              />
            </View>
            <View className="flex-row justify-between items-center mt-xs">
              <Text className="font-body-sm text-body-sm text-tertiary">
                {voucher.discountType === 'percent' ? `Giảm ${voucher.value}%` : `Giảm ${formatPrice(voucher.value)}`}
                {voucher.minOrderValue > 0 ? ` · đơn từ ${formatPrice(voucher.minOrderValue)}` : ''}
              </Text>
              <Pressable onPress={() => deleteVoucher.mutate(voucher.id)}>
                <MaterialIcons name="delete-outline" size={20} color={colors.outline} />
              </Pressable>
            </View>
            <Text className="font-label-caps text-[10px] text-on-surface-variant">Đã dùng {voucher.usedCount} lần{voucher.usageLimit ? ` / tối đa ${voucher.usageLimit}` : ''}</Text>
          </ClayCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
