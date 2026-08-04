/**
 * Gửi push notification thật qua Expo Push Service (https://exp.host/--/api/v2/push/send).
 * Miễn phí, không cần API key — chỉ cần Expo Push Token hợp lệ của thiết bị (đăng ký ở
 * POST /users/push-token, lấy bằng expo-notifications phía client).
 */
type ExpoPushMessage = {
  to: string;
  title: string;
  body: string;
  sound?: 'default';
  data?: Record<string, unknown>;
};

const EXPO_PUSH_ENDPOINT = 'https://exp.host/--/api/v2/push/send';

function isExpoPushToken(token: string | null | undefined): token is string {
  return !!token && (token.startsWith('ExponentPushToken[') || token.startsWith('ExpoPushToken['));
}

async function postToExpo(messages: ExpoPushMessage[]) {
  if (!messages.length) return;
  try {
    const res = await fetch(EXPO_PUSH_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(messages),
    });
    if (!res.ok) {
      console.error('[push] Expo push API trả lỗi', res.status, await res.text());
    }
  } catch (err) {
    console.error('[push] Gửi push thất bại', err);
  }
}

export async function sendExpoPush(
  pushToken: string | null | undefined,
  payload: { title: string; body: string; data?: Record<string, unknown> },
) {
  if (!isExpoPushToken(pushToken)) return;
  await postToExpo([{ to: pushToken, title: payload.title, body: payload.body, sound: 'default', data: payload.data ?? {} }]);
}

/** Expo giới hạn 100 message/request — chia lô cho broadcast tới nhiều user. */
export async function sendExpoPushBatch(
  tokens: Array<string | null | undefined>,
  payload: { title: string; body: string; data?: Record<string, unknown> },
) {
  const valid = tokens.filter(isExpoPushToken);
  for (let i = 0; i < valid.length; i += 100) {
    const chunk = valid.slice(i, i + 100).map((to) => ({
      to,
      title: payload.title,
      body: payload.body,
      sound: 'default' as const,
      data: payload.data ?? {},
    }));
    await postToExpo(chunk);
  }
}
