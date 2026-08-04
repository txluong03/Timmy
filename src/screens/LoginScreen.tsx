import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { ClayButton } from '@/components/common/ClayButton';
import { LoginModal } from '@/components/auth/LoginModal';
import { useAuthStore } from '@/store/useAuthStore';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { useFacebookAuth } from '@/hooks/useFacebookAuth';
import * as authApi from '@/services/authApi';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Login'>;

const LOGIN_MASCOT = require('../assets/timmy-login.png');

export default function LoginScreen({ navigation }: Props) {
  const loginWithTokens = useAuthStore((s) => s.loginWithTokens);
  const [socialLoading, setSocialLoading] = useState(false);
  const [loginModalVisible, setLoginModalVisible] = useState(false);

  const { request: googleRequest, response: googleResponse, promptAsync: promptGoogleAsync } = useGoogleAuth();
  const { request: facebookRequest, response: facebookResponse, promptAsync: promptFacebookAsync } = useFacebookAuth();

  useEffect(() => {
    if (googleResponse?.type !== 'success') return;
    const idToken = googleResponse.params.id_token;
    if (!idToken) return;

    (async () => {
      setSocialLoading(true);
      try {
        const result = await authApi.googleLogin(idToken);
        if (result.needPhone) {
          navigation.navigate('Register', {
            viaSocial: 'google',
            socialToken: idToken,
            email: result.email,
            fullName: result.fullName,
            avatarUrl: result.avatarUrl,
          });
          return;
        }
        if (result.user && result.accessToken && result.refreshToken) {
          await loginWithTokens(result.user, result.accessToken, result.refreshToken);
        }
      } catch (e: any) {
        Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể đăng nhập bằng Google');
      } finally {
        setSocialLoading(false);
      }
    })();
  }, [googleResponse]);

  useEffect(() => {
    if (facebookResponse?.type !== 'success') return;
    const accessToken = facebookResponse.params.access_token;
    if (!accessToken) return;

    (async () => {
      setSocialLoading(true);
      try {
        const result = await authApi.facebookLogin(accessToken);
        if (result.needPhone) {
          navigation.navigate('Register', {
            viaSocial: 'facebook',
            socialToken: accessToken,
            email: result.email,
            fullName: result.fullName,
            avatarUrl: result.avatarUrl,
          });
          return;
        }
        if (result.user && result.accessToken && result.refreshToken) {
          await loginWithTokens(result.user, result.accessToken, result.refreshToken);
        }
      } catch (e: any) {
        Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể đăng nhập bằng Facebook');
      } finally {
        setSocialLoading(false);
      }
    })();
  }, [facebookResponse]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center px-container-margin justify-center">
        <View style={{ width: 144, height: 144 }} className="mb-6 items-center justify-center">
          <Image source={LOGIN_MASCOT} style={{ width: 144, height: 144 }} resizeMode="contain" />
        </View>

        <View className="items-center mb-xl w-full">
          <Text className="font-headline-lg-mobile text-headline-lg-mobile text-primary text-center leading-tight">
            Trở thành bạn của{'\n'}
            <Text className="font-display-lg text-on-surface">Timmy ngay!</Text>
          </Text>
          <Text className="font-body-lg text-body-lg text-on-surface-variant mt-sm text-center">
            Đăng ký để nhận ưu đãi Tăm Cay nha.
          </Text>
        </View>

        <View className="w-full gap-md">
          <ClayButton label="Đăng ký ngay" onPress={() => navigation.navigate('Register')} />
          <Text
            className="font-body-sm text-body-sm text-on-surface-variant text-center"
            onPress={() => setLoginModalVisible(true)}
          >
            Đã có tài khoản? <Text className="text-primary font-title-md">Đăng nhập</Text>
          </Text>
        </View>

        <View className="w-full flex-row items-center gap-4 my-xl">
          <View className="h-[2px] bg-surface-variant flex-1 rounded-full" />
          <Text className="font-label-caps text-label-caps text-on-surface-variant opacity-70">HOẶC ĐĂNG NHẬP BẰNG</Text>
          <View className="h-[2px] bg-surface-variant flex-1 rounded-full" />
        </View>

        <View className="flex-row justify-center gap-md w-full">
          {(['google', 'facebook', 'mail'] as const).map((provider) => {
            const enabled =
              (provider === 'google' && !!googleRequest) || (provider === 'facebook' && !!facebookRequest);
            const onPress =
              provider === 'google' ? () => promptGoogleAsync() : provider === 'facebook' ? () => promptFacebookAsync() : undefined;
            return (
              <Pressable
                key={provider}
                disabled={!enabled || socialLoading}
                className="w-[72px] h-[72px] bg-surface-bright items-center justify-center rounded-[24px] border border-surface-variant/30"
                style={{
                  shadowColor: 'rgba(74,52,42,1)',
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.08,
                  shadowRadius: 12,
                  elevation: 3,
                  opacity: enabled ? 1 : 0.4,
                }}
                onPress={onPress}
              >
                <MaterialIcons
                  name={provider === 'google' ? 'g-mobiledata' : provider === 'facebook' ? 'facebook' : 'mail'}
                  size={32}
                  color={colors.tertiary}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <LoginModal visible={loginModalVisible} onClose={() => setLoginModalVisible(false)} />
    </SafeAreaView>
  );
}
