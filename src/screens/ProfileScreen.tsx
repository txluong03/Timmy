import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CustomerTabParamList, RootStackParamList } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavorites } from '@/hooks/useFavorites';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useWallet } from '@/hooks/useWallet';
import { TIMMY_MASCOT_URL, TIMMY_LOGO } from '@/components/common/EmptyState';
import { formatPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

type Nav = StackNavigationProp<RootStackParamList & CustomerTabParamList>;

const TIER_LABEL: Record<string, string> = { bronze: 'Đồng', silver: 'Bạc', gold: 'Vàng' };

const MENU_ITEMS = [
  { key: 'edit-profile', label: 'Chỉnh sửa hồ sơ', icon: 'person' as const, bg: colors.primaryContainer, fg: colors.onPrimaryContainer },
  { key: 'addresses', label: 'Địa chỉ đã lưu', icon: 'location-on' as const, bg: colors.secondaryContainer, fg: colors.onSecondaryContainer },
  { key: 'favorites', label: 'Món yêu thích', icon: 'favorite' as const, bg: colors.errorContainer, fg: colors.error },
  { key: 'wallet', label: 'Ví Timmy', icon: 'account-balance-wallet' as const, bg: colors.secondaryContainer, fg: colors.onSecondaryContainer },
  { key: 'membership', label: 'Hạng thành viên', icon: 'stars' as const, bg: colors.primaryContainer, fg: colors.onPrimaryContainer },
  { key: 'vouchers', label: 'Ưu đãi của tôi', icon: 'local-offer' as const, bg: colors.primaryContainer, fg: colors.onPrimaryContainer },
  { key: 'orders', label: 'Lịch sử đơn hàng', icon: 'history' as const, bg: colors.tertiaryContainer, fg: colors.onTertiaryContainer },
  { key: 'notifications', label: 'Thông báo', icon: 'notifications' as const, bg: colors.surfaceContainerHighest, fg: colors.onSurfaceVariant },
  { key: 'support', label: 'Hỗ trợ / Liên hệ', icon: 'support-agent' as const, bg: colors.tertiaryContainer, fg: colors.onTertiaryContainer },
  { key: 'about', label: 'Về Tăm Cay Timmy', icon: 'info' as const, bg: colors.surfaceContainerHighest, fg: colors.onSurfaceVariant },
];

export default function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const { data: favorites } = useFavorites();
  const { data: config } = useAppConfig();
  const { data: wallet, refetch: refetchWallet } = useWallet();
  const [pickingAvatar, setPickingAvatar] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refetchWallet();
    }, [refetchWallet]),
  );

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Thiếu quyền truy cập', 'Vui lòng cho phép ứng dụng truy cập thư viện ảnh để đổi ảnh đại diện');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.4,
      base64: true,
    });
    if (result.canceled || !result.assets?.[0]?.base64) return;

    setPickingAvatar(true);
    const asset = result.assets[0];
    const mime = asset.mimeType ?? 'image/jpeg';
    const dataUri = `data:${mime};base64,${asset.base64}`;
    const saveResult = await updateProfile({ avatarUrl: dataUri });
    setPickingAvatar(false);
    if (!saveResult.ok) Alert.alert('Lỗi', saveResult.message);
  };

  const handleMenuPress = (key: string) => {
    if (key === 'edit-profile') navigation.navigate('EditProfile');
    else if (key === 'addresses') navigation.navigate('AddressList');
    else if (key === 'orders') navigation.navigate('OrdersList');
    else if (key === 'notifications') navigation.navigate('Notification');
    else if (key === 'support') navigation.navigate('Support');
    else if (key === 'favorites') navigation.navigate('Favorites');
    else if (key === 'wallet') navigation.navigate('Wallet');
    else if (key === 'membership') navigation.navigate('Membership');
    else if (key === 'vouchers') navigation.navigate('Vouchers');
    else if (key === 'about') {
      Alert.alert(
        config?.store_name ?? 'Tăm Cay Timmy',
        `Giờ mở cửa: ${config?.open_hours ?? '—'}\nHotline: ${config?.contact_phone ?? '—'}\nĐịa chỉ: ${config?.contact_address ?? '—'}`,
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center justify-between bg-surface-container-low">
        <View style={{ width: 40, height: 40 }} className="rounded-full overflow-hidden border-2 border-primary-container bg-surface-container items-center justify-center">
          <Image source={TIMMY_LOGO} style={{ width: 32, height: 32 }} resizeMode="contain" />
        </View>
        <Text className="font-headline-lg-mobile text-[20px] text-primary text-center flex-1 mx-4">Tăm Cay Timmy</Text>
        <Pressable className="w-10 h-10 rounded-full bg-surface-container items-center justify-center" onPress={() => navigation.navigate('Cart')}>
          <MaterialIcons name="shopping-basket" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View className="bg-surface-container rounded-xl p-md flex-row items-center gap-md">
          <Pressable onPress={handlePickAvatar} disabled={pickingAvatar}>
            <View style={{ width: 80, height: 80 }} className="rounded-full overflow-hidden border-4 border-primary-container bg-white items-center justify-center">
              {pickingAvatar ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <Image source={{ uri: user.avatarUrl || TIMMY_MASCOT_URL }} style={{ width: 80, height: 80 }} resizeMode="cover" />
              )}
            </View>
            <View className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-primary items-center justify-center border-2 border-surface-container">
              <MaterialIcons name="photo-camera" size={12} color="#fff" />
            </View>
          </Pressable>
          <View className="flex-1">
            <Text className="font-title-md text-title-md text-on-surface mb-1">{user.fullName || 'Bạn của Timmy'}</Text>
            <View className="self-start flex-row items-center bg-secondary-container px-3 py-1 rounded-full">
              <MaterialIcons name="stars" size={14} color={colors.onSecondaryContainer} />
              <Text className="ml-1 font-label-caps text-[11px] text-on-secondary-container">Hạng {TIER_LABEL[user.memberTier]}</Text>
            </View>
          </View>
        </View>

        <View className="flex-row gap-sm">
          <Pressable className="flex-1" onPress={() => navigation.navigate('Membership')}>
            <View className="bg-primary-container rounded-xl p-md overflow-hidden">
              <Text className="font-label-caps text-[10px] text-on-primary-container opacity-80 uppercase mb-1">Timmy Coins</Text>
              <Text className="font-display-lg text-[26px] text-on-primary-container">{user.points.toLocaleString('vi-VN')}</Text>
              <Text className="font-body-sm text-[11px] text-on-primary-container opacity-90 mt-xs">Hạng {TIER_LABEL[user.memberTier]} →</Text>
            </View>
          </Pressable>
          <Pressable className="flex-1" onPress={() => navigation.navigate('Wallet')}>
            <View className="bg-secondary-container rounded-xl p-md overflow-hidden">
              <Text className="font-label-caps text-[10px] text-on-secondary-container opacity-80 uppercase mb-1">Ví Timmy</Text>
              <Text className="font-display-lg text-[20px] text-on-secondary-container" numberOfLines={1}>
                {formatPrice(wallet?.balance ?? 0)}
              </Text>
              <Text className="font-body-sm text-[11px] text-on-secondary-container opacity-90 mt-xs">Nạp tiền →</Text>
            </View>
          </Pressable>
        </View>

        <View className="bg-surface-container rounded-xl p-1">
          {MENU_ITEMS.map((item, index) => (
            <React.Fragment key={item.key}>
              <Pressable className="flex-row items-center p-sm rounded-lg" onPress={() => handleMenuPress(item.key)}>
                <View className="w-10 h-10 rounded-full items-center justify-center mr-sm" style={{ backgroundColor: item.bg }}>
                  <MaterialIcons name={item.icon} size={20} color={item.fg} />
                </View>
                <Text className="flex-1 font-body-lg text-body-lg font-bold text-on-surface">{item.label}</Text>
                {item.key === 'favorites' && favorites?.length ? (
                  <Text className="font-title-md text-body-sm text-primary mr-2">{favorites.length}</Text>
                ) : null}
                <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
              </Pressable>
              {index < MENU_ITEMS.length - 1 ? <View className="h-px bg-outline-variant/30 mx-4" /> : null}
            </React.Fragment>
          ))}
        </View>

        <Pressable
          className="py-4 rounded-xl bg-surface-container-highest flex-row items-center justify-center gap-2"
          onPress={() => Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [{ text: 'Huỷ' }, { text: 'Đăng xuất', onPress: logout, style: 'destructive' }])}
        >
          <MaterialIcons name="logout" size={20} color={colors.onSurfaceVariant} />
          <Text className="font-title-md text-title-md text-on-surface-variant">Đăng xuất</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
