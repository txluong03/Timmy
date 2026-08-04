import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppConfig, useUpdateAppConfig } from '@/hooks/useAppConfig';
import { useDeliveryZones, useSaveDeliveryZone, useDeleteDeliveryZone } from '@/hooks/useDeliveryZones';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { ClayButton } from '@/components/common/ClayButton';
import { formatPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'AdminSettings'>;

const inputClass = 'bg-surface-container-highest rounded-xl px-sm py-3 font-body-sm text-body-sm text-on-surface';

const CONFIG_FIELDS: Array<{ key: string; label: string; placeholder: string }> = [
  { key: 'store_name', label: 'Tên cửa hàng', placeholder: 'Tăm Cay Timmy' },
  { key: 'open_hours', label: 'Giờ mở cửa', placeholder: '08:00 - 22:00' },
  { key: 'contact_phone', label: 'Hotline', placeholder: '1900 636 999' },
  { key: 'contact_address', label: 'Địa chỉ cửa hàng', placeholder: '...' },
];

export default function AdminSettingsScreen({ navigation }: Props) {
  const logout = useAuthStore((s) => s.logout);
  const { data: config } = useAppConfig();
  const updateConfig = useUpdateAppConfig();
  const { data: zones } = useDeliveryZones(true);
  const saveZone = useSaveDeliveryZone();
  const deleteZone = useDeleteDeliveryZone();

  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    if (config) setValues(config);
  }, [config]);

  const [showZoneForm, setShowZoneForm] = useState(false);
  const [zoneName, setZoneName] = useState('');
  const [zoneFee, setZoneFee] = useState('');

  const handleSaveConfig = async (key: string) => {
    try {
      await updateConfig.mutateAsync({ key, value: values[key] ?? '' });
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể lưu cấu hình');
    }
  };

  const handleAddZone = async () => {
    if (!zoneName.trim() || !zoneFee) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên khu vực và phí giao hàng');
      return;
    }
    try {
      await saveZone.mutateAsync({ name: zoneName.trim(), fee: Number(zoneFee) });
      setZoneName('');
      setZoneFee('');
      setShowZoneForm(false);
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể tạo khu vực giao hàng');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Cấu hình hệ thống</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <ClayCard className="p-md gap-sm">
          <Text className="font-title-md text-body-lg text-on-surface mb-xs">Thông tin cửa hàng</Text>
          {CONFIG_FIELDS.map((field) => (
            <View key={field.key} className="gap-1">
              <Text className="font-label-caps text-[11px] text-on-surface-variant">{field.label}</Text>
              <View className="flex-row gap-sm">
                <TextInput
                  className={`${inputClass} flex-1`}
                  placeholder={field.placeholder}
                  value={values[field.key] ?? ''}
                  onChangeText={(text) => setValues((v) => ({ ...v, [field.key]: text }))}
                  placeholderTextColor={colors.outline}
                />
                <Pressable className="bg-primary-container rounded-xl px-4 items-center justify-center" onPress={() => handleSaveConfig(field.key)}>
                  <MaterialIcons name="check" size={18} color="#380a1a" />
                </Pressable>
              </View>
            </View>
          ))}
        </ClayCard>

        <View>
          <View className="flex-row justify-between items-center mb-sm">
            <Text className="font-title-md text-title-md text-on-surface">Khu vực giao hàng</Text>
            <Pressable className="bg-primary-container rounded-full px-3 py-2 flex-row items-center gap-1" onPress={() => setShowZoneForm((v) => !v)}>
              <MaterialIcons name="add" size={16} color="#380a1a" />
              <Text className="font-title-md text-sm text-on-primary-fixed">Thêm khu vực</Text>
            </Pressable>
          </View>

          {showZoneForm ? (
            <ClayCard className="p-md gap-sm mb-sm">
              <TextInput className={inputClass} placeholder="Tên khu vực (VD: Quận 1)" value={zoneName} onChangeText={setZoneName} placeholderTextColor={colors.outline} />
              <TextInput className={inputClass} placeholder="Phí giao hàng (đ)" keyboardType="number-pad" value={zoneFee} onChangeText={setZoneFee} placeholderTextColor={colors.outline} />
              <ClayButton label="Lưu khu vực" loading={saveZone.isPending} onPress={handleAddZone} />
            </ClayCard>
          ) : null}

          <View className="gap-sm">
            {zones?.map((zone) => (
              <ClayCard key={zone.id} className="p-md flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="font-title-md text-body-lg text-on-surface">{zone.name}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">{formatPrice(zone.fee)}</Text>
                </View>
                <Switch
                  value={zone.isActive}
                  onValueChange={(isActive) => saveZone.mutate({ id: zone.id, name: zone.name, fee: zone.fee, isActive })}
                  trackColor={{ true: colors.secondaryContainer, false: colors.surfaceContainerHighest }}
                  thumbColor={zone.isActive ? colors.secondary : colors.outline}
                />
                <Pressable className="ml-sm" onPress={() => deleteZone.mutate(zone.id)}>
                  <MaterialIcons name="delete-outline" size={20} color={colors.outline} />
                </Pressable>
              </ClayCard>
            ))}
          </View>
        </View>

        <Pressable
          className="py-4 rounded-xl bg-surface-container-highest flex-row items-center justify-center gap-2 mt-sm"
          onPress={() => Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [{ text: 'Huỷ' }, { text: 'Đăng xuất', onPress: logout, style: 'destructive' }])}
        >
          <MaterialIcons name="logout" size={20} color={colors.onSurfaceVariant} />
          <Text className="font-title-md text-title-md text-on-surface-variant">Đăng xuất</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
