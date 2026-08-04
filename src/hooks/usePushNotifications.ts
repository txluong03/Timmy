import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/useAuthStore';
import * as authApi from '@/services/authApi';
import { navigationRef } from '@/navigation/navigationRef';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Tăm Cay Timmy',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF7A00',
    });
  }

  if (!Device.isDevice) return null; // máy giả lập không nhận được push thật

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  try {
    const tokenResponse = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();
    return tokenResponse.data;
  } catch (err) {
    // Chưa chạy `eas init` (chưa gắn projectId) — vẫn dùng app bình thường, chỉ không nhận được push đẩy.
    console.warn('[push] Không lấy được Expo Push Token:', err);
    return null;
  }
}

/** Đăng ký thiết bị nhận push notification thật (Expo Push Service) khi đã đăng nhập,
 * và điều hướng tới đúng màn hình khi người dùng chạm vào thông báo hệ thống. */
export function usePushNotifications() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const queryClient = useQueryClient();
  const registeredRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated) {
      registeredRef.current = false;
      return;
    }
    if (registeredRef.current) return;
    registeredRef.current = true;
    registerForPushNotificationsAsync().then((token) => {
      if (token) authApi.registerPushToken(token).catch(() => {});
    });
  }, [isAuthenticated]);

  useEffect(() => {
    const receivedSub = Notifications.addNotificationReceivedListener(() => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    });
    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as { type?: string; relatedEntityId?: string } | undefined;
      if (!navigationRef.isReady()) return;
      if (data?.type === 'order' && data.relatedEntityId) {
        navigationRef.navigate('OrderTracking', { orderId: data.relatedEntityId });
      } else {
        navigationRef.navigate('Notification');
      }
    });
    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [queryClient]);
}
