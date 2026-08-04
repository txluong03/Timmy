import { useEffect } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

const FACEBOOK_APP_ID = '2687960951598741';

const discovery = {
  authorizationEndpoint: 'https://www.facebook.com/v21.0/dialog/oauth',
};

/** Đăng nhập Facebook thật — luồng Implicit (response_type=token), Facebook trả thẳng access
 * token trong redirect. Backend xác thực token qua Graph API (debug_token) bằng App Secret. */
export function useFacebookAuth() {
  const redirectUri = AuthSession.makeRedirectUri();

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: FACEBOOK_APP_ID,
      scopes: ['public_profile', 'email'],
      redirectUri,
      responseType: AuthSession.ResponseType.Token,
      usePKCE: false,
    },
    discovery,
  );

  useEffect(() => {
    // In ra để thêm vào "Valid OAuth Redirect URIs" trong Facebook Login Settings.
    console.log('[facebook-auth] redirectUri:', redirectUri);
  }, [redirectUri]);

  return { request, response, promptAsync };
}
