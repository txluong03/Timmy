import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/useAuthStore';
import * as authApi from '@/services/authApi';
import { IconButton } from '@/components/common/IconButton';
import { ClayButton } from '@/components/common/ClayButton';
import { ClayCard } from '@/components/common/ClayCard';
import { TIMMY_MASCOT_URL } from '@/components/common/EmptyState';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'EditProfile'>;

const inputClass = 'bg-surface-container-highest rounded-xl px-sm py-3 font-body-sm text-body-sm text-on-surface';

export default function EditProfileScreen({ navigation }: Props) {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [pickingImage, setPickingImage] = useState(false);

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

    setPickingImage(true);
    const asset = result.assets[0];
    const mime = asset.mimeType ?? 'image/jpeg';
    const dataUri = `data:${mime};base64,${asset.base64}`;
    setAvatarUrl(dataUri);
    const saveResult = await updateProfile({ avatarUrl: dataUri });
    setPickingImage(false);
    if (!saveResult.ok) Alert.alert('Lỗi', saveResult.message);
  };

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập họ tên');
      return;
    }
    setSavingProfile(true);
    const result = await updateProfile({ fullName: fullName.trim(), email: email.trim(), avatarUrl: avatarUrl.trim() });
    setSavingProfile(false);
    if (result.ok) Alert.alert('Thành công', 'Đã cập nhật hồ sơ');
    else Alert.alert('Lỗi', result.message);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới');
      return;
    }
    setChangingPassword(true);
    try {
      await authApi.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      Alert.alert('Thành công', 'Đã đổi mật khẩu');
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể đổi mật khẩu');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Chỉnh sửa hồ sơ</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View className="items-center">
          <Pressable onPress={handlePickAvatar} disabled={pickingImage}>
            <View style={{ width: 96, height: 96 }} className="rounded-full overflow-hidden border-4 border-primary-container bg-white items-center justify-center">
              {pickingImage ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <Image source={{ uri: avatarUrl || TIMMY_MASCOT_URL }} style={{ width: 96, height: 96 }} resizeMode="cover" />
              )}
            </View>
            <View className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary items-center justify-center border-2 border-background">
              <MaterialIcons name="photo-camera" size={16} color="#fff" />
            </View>
          </Pressable>
          <Text className="font-body-sm text-body-sm text-on-surface-variant mt-sm">Chạm để đổi ảnh đại diện</Text>
        </View>

        <ClayCard className="p-md gap-sm">
          <Text className="font-title-md text-body-lg text-on-surface mb-xs">Thông tin cá nhân</Text>
          <TextInput className={inputClass} placeholder="Họ và tên" value={fullName} onChangeText={setFullName} placeholderTextColor={colors.outline} />
          <TextInput
            className={inputClass}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={colors.outline}
          />
          <View className={`${inputClass} opacity-50`}>
            <Text className="font-body-sm text-body-sm text-on-surface-variant">{user.phone} (không thể đổi số điện thoại)</Text>
          </View>
          <ClayButton label="Lưu thay đổi" loading={savingProfile} onPress={handleSaveProfile} />
        </ClayCard>

        <ClayCard className="p-md gap-sm">
          <Text className="font-title-md text-body-lg text-on-surface mb-xs">Đổi mật khẩu</Text>
          <TextInput
            className={inputClass}
            placeholder="Mật khẩu hiện tại"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            placeholderTextColor={colors.outline}
          />
          <TextInput
            className={inputClass}
            placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            placeholderTextColor={colors.outline}
          />
          <ClayButton label="Đổi mật khẩu" variant="secondary" loading={changingPassword} onPress={handleChangePassword} />
        </ClayCard>

        <ClayCard className="p-md">
          <Text className="font-body-sm text-body-sm text-on-surface-variant">
            Mã giới thiệu của bạn: <Text className="font-title-md text-primary">{user.referralCode}</Text>
          </Text>
          <Text className="font-body-sm text-body-sm text-on-surface-variant mt-xs">
            Chia sẻ mã này cho bạn bè để cả hai cùng nhận ưu đãi khi họ đăng ký.
          </Text>
        </ClayCard>
      </ScrollView>
    </SafeAreaView>
  );
}
