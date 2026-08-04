import { useEffect } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_CLIENT_ID = '718409993204-fid98c6k3rv23blec5unqe1l3qc7d1mi.apps.googleusercontent.com';

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
};

/** Đăng nhập Google thật — dùng luồng Implicit (response_type=id_token), Google trả thẳng
 * 1 JWT đã ký, backend xác thực chữ ký bằng google-auth-library, không cần client secret. */
export function useGoogleAuth() {
  const redirectUri = AuthSession.makeRedirectUri();

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: GOOGLE_CLIENT_ID,
      scopes: ['openid', 'profile', 'email'],
      redirectUri,
      responseType: AuthSession.ResponseType.IdToken,
      usePKCE: false,
      extraParams: { nonce: Math.random().toString(36).slice(2) },
    },
    discovery,
  );

  useEffect(() => {
    // In ra để dán vào "Authorized redirect URIs" / "Authorized JavaScript origins" trên Google Cloud Console.
    console.log('[google-auth] redirectUri:', redirectUri);
  }, [redirectUri]);

  return { request, response, promptAsync };
}
