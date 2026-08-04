import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ClayButton } from '@/components/common/ClayButton';
import { useAuthStore } from '@/store/useAuthStore';
import { colors } from '@/constants/theme';

interface LoginModalProps {
  visible: boolean;
  onClose: () => void;
}

export function LoginModal({ visible, onClose }: LoginModalProps) {
  const login = useAuthStore((s) => s.login);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    setPhone('');
    setPassword('');
    onClose();
  };

  const handleSubmit = async () => {
    if (!phone.trim() || !password) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập số điện thoại và mật khẩu');
      return;
    }
    setLoading(true);
    const result = await login(phone.trim(), password);
    setLoading(false);
    if (!result.ok) {
      Alert.alert('Đăng nhập thất bại', result.message);
      return;
    }
    handleClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View className="flex-1 bg-on-background/50 justify-end">
          <View className="bg-surface w-full rounded-t-[32px] p-container-margin pb-xl">
            <View className="flex-row justify-between items-center mb-lg">
              <Text className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">Đăng nhập</Text>
              <Pressable className="p-2 bg-surface-container rounded-full" onPress={handleClose}>
                <MaterialIcons name="close" size={20} color={colors.onSurfaceVariant} />
              </Pressable>
            </View>

            <View className="gap-md">
              <View className="relative w-full flex-row items-center bg-surface-variant/80 rounded-full">
                <MaterialIcons name="call" size={22} color={colors.onSurfaceVariant} style={{ marginLeft: 20, position: 'absolute', zIndex: 10 }} />
                <TextInput
                  className="w-full bg-transparent rounded-full py-5 pl-14 pr-6 font-title-md text-title-md text-on-surface"
                  placeholder="Số điện thoại"
                  placeholderTextColor={colors.onSurfaceVariant}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
              <View className="relative w-full flex-row items-center bg-surface-variant/80 rounded-full">
                <MaterialIcons name="lock" size={22} color={colors.onSurfaceVariant} style={{ marginLeft: 20, position: 'absolute', zIndex: 10 }} />
                <TextInput
                  className="w-full bg-transparent rounded-full py-5 pl-14 pr-6 font-title-md text-title-md text-on-surface"
                  placeholder="Mật khẩu"
                  placeholderTextColor={colors.onSurfaceVariant}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>

              <ClayButton label="Đăng nhập" loading={loading} onPress={handleSubmit} />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
