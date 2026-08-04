import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useAddresses, useSaveAddress, useDeleteAddress } from '@/hooks/useAddresses';
import { useDeliveryZones } from '@/hooks/useDeliveryZones';
import { useCartStore } from '@/store/useCartStore';
import { formatPrice } from '@/components/common/FormattedPrice';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { ClayButton } from '@/components/common/ClayButton';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'AddressList'>;

const inputClass = 'bg-surface-container-highest rounded-xl px-sm py-3 font-body-sm text-body-sm text-on-surface';

export default function AddressListScreen({ navigation }: Props) {
  const { data: addresses } = useAddresses();
  const { data: zones } = useDeliveryZones();
  const saveAddress = useSaveAddress();
  const deleteAddress = useDeleteAddress();
  const { addressId, deliveryMethod, deliveryZoneId, setAddressId, setDeliveryMethod, setDeliveryZoneId } = useCartStore();

  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState('Nhà riêng');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');

  const handleAdd = async () => {
    if (!recipientName.trim() || !phone.trim() || !addressLine.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ thông tin địa chỉ');
      return;
    }
    await saveAddress.mutateAsync({ label, recipientName, phone, addressLine, isDefault: !addresses?.length });
    setShowForm(false);
    setRecipientName('');
    setPhone('');
    setAddressLine('');
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Địa chỉ giao hàng</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        <View className="flex-row gap-sm mb-sm">
          {(['delivery', 'pickup'] as const).map((method) => {
            const active = deliveryMethod === method;
            return (
              <Pressable
                key={method}
                className="flex-1 h-12 rounded-lg items-center justify-center border-2"
                style={{ borderColor: active ? colors.primary : colors.outlineVariant, backgroundColor: active ? colors.primaryContainer : 'transparent' }}
                onPress={() => setDeliveryMethod(method)}
              >
                <Text style={{ color: active ? colors.onPrimaryContainer : colors.onSurface }} className="font-body-sm text-body-sm">
                  {method === 'delivery' ? 'Giao tận nơi' : 'Tự đến lấy'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {deliveryMethod === 'delivery' && zones?.length ? (
          <View className="flex-row gap-sm mb-sm">
            {zones.map((zone) => {
              const active = deliveryZoneId === zone.id || (!deliveryZoneId && zone === zones[0]);
              return (
                <Pressable
                  key={zone.id}
                  className="flex-1 rounded-lg p-sm border-2"
                  style={{ borderColor: active ? colors.primary : colors.outlineVariant, backgroundColor: active ? colors.primaryContainer : 'transparent' }}
                  onPress={() => setDeliveryZoneId(zone.id)}
                >
                  <Text className="font-body-sm text-body-sm text-center" style={{ color: active ? colors.onPrimaryContainer : colors.onSurface }}>
                    {zone.name}
                  </Text>
                  <Text className="font-label-caps text-[10px] text-center mt-xs" style={{ color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant }}>
                    {formatPrice(zone.fee)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {deliveryMethod === 'delivery' &&
          addresses?.map((addr) => (
            <Pressable key={addr.id} onPress={() => setAddressId(addr.id)}>
              <ClayCard className={`p-md flex-row items-start gap-sm ${addressId === addr.id ? 'border-2 border-primary' : ''}`}>
                <MaterialIcons name="location-on" size={22} color={colors.primary} />
                <View className="flex-1">
                  <Text className="font-title-md text-body-lg text-on-surface">{addr.label} · {addr.recipientName}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">{addr.phone}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">{addr.addressLine}</Text>
                </View>
                <Pressable onPress={() => deleteAddress.mutate(addr.id)}>
                  <MaterialIcons name="delete-outline" size={20} color={colors.outline} />
                </Pressable>
              </ClayCard>
            </Pressable>
          ))}

        {deliveryMethod === 'delivery' && showForm ? (
          <ClayCard className="p-md gap-sm">
            <TextInput className={inputClass} placeholder="Nhãn (Nhà riêng, Công ty...)" value={label} onChangeText={setLabel} placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="Tên người nhận" value={recipientName} onChangeText={setRecipientName} placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="Số điện thoại" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="Địa chỉ chi tiết" value={addressLine} onChangeText={setAddressLine} placeholderTextColor={colors.outline} />
            <ClayButton label="Lưu địa chỉ" loading={saveAddress.isPending} onPress={handleAdd} />
          </ClayCard>
        ) : deliveryMethod === 'delivery' ? (
          <Pressable className="items-center py-sm" onPress={() => setShowForm(true)}>
            <Text className="font-title-md text-body-lg text-primary">+ Thêm địa chỉ mới</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View className="p-container-margin">
        <ClayButton label="Xong" onPress={() => navigation.goBack()} />
      </View>
    </SafeAreaView>
  );
}
