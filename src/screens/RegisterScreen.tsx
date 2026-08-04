import React, { useState } from 'react';
import { Alert, Image, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { ClayButton } from '@/components/common/ClayButton';
import { IconButton } from '@/components/common/IconButton';
import { TIMMY_MASCOT_URL } from '@/components/common/EmptyState';
import { useAuthStore } from '@/store/useAuthStore';
import * as authApi from '@/services/authApi';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Register'>;

const inputClass =
  'w-full bg-surface-variant/80 text-on-surface rounded-full py-4 px-6 font-body-lg text-body-lg';
const disabledInputClass = `${inputClass} opacity-60`;

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

type PlainStep = 'email' | 'otp' | 'info';

export default function RegisterScreen({ navigation, route }: Props) {
  const register = useAuthStore((s) => s.register);
  const completeGoogleRegister = useAuthStore((s) => s.completeGoogleRegister);
  const completeFacebookRegister = useAuthStore((s) => s.completeFacebookRegister);
  const viaSocial = route.params?.viaSocial;

  const [step, setStep] = useState<PlainStep>('email');
  const [phone, setPhone] = useState(route.params?.phone ?? '');
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [otp, setOtp] = useState('');
  const [emailToken, setEmailToken] = useState('');
  const [fullName, setFullName] = useState(route.params?.fullName ?? '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (!EMAIL_REGEX.test(email.trim())) {
      Alert.alert('Email không hợp lệ', 'Vui lòng nhập đúng định dạng email');
      return;
    }
    setLoading(true);
    try {
      await authApi.sendRegisterOtp(email.trim());
      setStep('otp');
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể gửi mã xác thực');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập mã xác thực');
      return;
    }
    setLoading(true);
    try {
      const result = await authApi.verifyRegisterOtp(email.trim(), otp.trim());
      setEmailToken(result.emailToken);
      setStep('info');
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Mã xác thực không đúng');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (viaSocial) {
      if (!phone.trim()) {
        Alert.alert('Thiếu thông tin', 'Vui lòng nhập số điện thoại');
        return;
      }
      setLoading(true);
      const result =
        viaSocial === 'google'
          ? await completeGoogleRegister(route.params!.socialToken!, phone.trim())
          : await completeFacebookRegister(route.params!.socialToken!, phone.trim(), email.trim() || undefined);
      setLoading(false);
      if (!result.ok) Alert.alert('Đăng ký thất bại', result.message);
      return;
    }

    if (!phone.trim() || !fullName.trim() || !password) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ số điện thoại, họ tên và mật khẩu');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Mật khẩu quá ngắn', 'Mật khẩu tối thiểu 6 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Mật khẩu không khớp', 'Vui lòng nhập lại mật khẩu xác nhận');
      return;
    }
    setLoading(true);
    const result = await register({
      phone: phone.trim(),
      password,
      fullName: fullName.trim(),
      emailToken,
      referralCode: referralCode.trim() || undefined,
    });
    setLoading(false);
    if (!result.ok) Alert.alert('Đăng ký thất bại', result.message);
  };

  const headline = viaSocial
    ? `Hoàn tất đăng ký ${viaSocial === 'google' ? 'Google' : 'Facebook'}`
    : step === 'email'
      ? 'Xác thực email'
      : step === 'otp'
        ? 'Nhập mã xác thực'
        : 'Tạo tài khoản Timmy';

  const subtitle = viaSocial
    ? 'Chỉ cần thêm số điện thoại để nhận đơn hàng và ưu đãi'
    : step === 'email'
      ? 'Nhập email để nhận mã xác thực trước khi tạo tài khoản'
      : step === 'otp'
        ? `Nhập mã Timmy vừa gửi tới email ${email.trim()}`
        : 'Gia nhập hội mê Tăm Cay để nhận ưu đãi mỗi ngày';

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-container-margin py-base flex-row items-center">
        <IconButton
          icon="arrow-back"
          onPress={() => {
            if (!viaSocial && step === 'otp') {
              setStep('email');
              return;
            }
            if (!viaSocial && step === 'info') {
              setStep('otp');
              return;
            }
            navigation.goBack();
          }}
        />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View className="items-center mb-lg">
          <Image source={route.params?.avatarUrl ? { uri: route.params.avatarUrl } : { uri: TIMMY_MASCOT_URL }} style={{ width: 100, height: 100, borderRadius: 50 }} resizeMode="cover" />
          <Text className="font-headline-lg-mobile text-headline-lg-mobile text-primary mt-sm text-center">{headline}</Text>
          <Text className="font-body-lg text-body-lg text-on-surface-variant text-center mt-xs">{subtitle}</Text>
        </View>

        <View className="gap-md">
          {viaSocial ? (
            <>
              <TextInput
                className={inputClass}
                placeholder="Số điện thoại"
                placeholderTextColor={colors.onSurfaceVariant}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              {email ? (
                <TextInput className={disabledInputClass} value={email} editable={false} />
              ) : (
                <TextInput
                  className={inputClass}
                  placeholder="Email (Facebook chưa chia sẻ, bạn có thể thêm)"
                  placeholderTextColor={colors.onSurfaceVariant}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              )}
              <TextInput className={inputClass} placeholder="Họ và tên" placeholderTextColor={colors.onSurfaceVariant} value={fullName} onChangeText={setFullName} />
              <ClayButton label="Hoàn tất đăng ký" loading={loading} onPress={handleSubmit} />
            </>
          ) : step === 'email' ? (
            <>
              <TextInput
                className={inputClass}
                placeholder="Email"
                placeholderTextColor={colors.onSurfaceVariant}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <ClayButton label="Gửi mã xác thực" loading={loading} onPress={handleSendOtp} />
            </>
          ) : step === 'otp' ? (
            <>
              <TextInput
                className={inputClass}
                placeholder="Mã xác thực 6 số"
                placeholderTextColor={colors.onSurfaceVariant}
                keyboardType="number-pad"
                value={otp}
                onChangeText={setOtp}
              />
              <ClayButton label="Xác nhận" loading={loading} onPress={handleVerifyOtp} />
              <Text className="font-label-caps text-label-caps text-primary text-center" onPress={() => setStep('email')}>
                Đổi email khác
              </Text>
            </>
          ) : (
            <>
              <TextInput className={disabledInputClass} value={email} editable={false} />
              <TextInput
                className={inputClass}
                placeholder="Số điện thoại"
                placeholderTextColor={colors.onSurfaceVariant}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              <TextInput
                className={inputClass}
                placeholder="Họ và tên"
                placeholderTextColor={colors.onSurfaceVariant}
                value={fullName}
                onChangeText={setFullName}
              />
              <TextInput
                className={inputClass}
                placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                placeholderTextColor={colors.onSurfaceVariant}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <TextInput
                className={inputClass}
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor={colors.onSurfaceVariant}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TextInput
                className={inputClass}
                placeholder="Mã giới thiệu (không bắt buộc)"
                placeholderTextColor={colors.onSurfaceVariant}
                autoCapitalize="characters"
                value={referralCode}
                onChangeText={setReferralCode}
              />
              <ClayButton label="Đăng ký" loading={loading} onPress={handleSubmit} />
            </>
          )}

          <Text className="font-body-sm text-body-sm text-on-surface-variant text-center mt-sm" onPress={() => navigation.goBack()}>
            Đã có tài khoản? <Text className="text-primary font-title-md">Đăng nhập</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
