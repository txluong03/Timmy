import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCESS_KEY = 'timmy_access_token';
const REFRESH_KEY = 'timmy_refresh_token';
const ONBOARDING_SEEN_KEY = 'timmy_onboarding_seen';

export async function saveTokens(accessToken: string, refreshToken: string) {
  await AsyncStorage.multiSet([
    [ACCESS_KEY, accessToken],
    [REFRESH_KEY, refreshToken],
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  return AsyncStorage.getItem(ACCESS_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  return AsyncStorage.getItem(REFRESH_KEY);
}

export async function clearTokens() {
  await AsyncStorage.multiRemove([ACCESS_KEY, REFRESH_KEY]);
}

/** 3 slide chào mừng chỉ hiển thị lần mở app đầu tiên — từ lần sau vào thẳng màn đăng nhập. */
export async function hasSeenOnboarding(): Promise<boolean> {
  return (await AsyncStorage.getItem(ONBOARDING_SEEN_KEY)) === '1';
}

export async function markOnboardingSeen(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_SEEN_KEY, '1');
}
