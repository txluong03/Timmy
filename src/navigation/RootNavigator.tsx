import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, NavigatorScreenParams } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialIcons } from '@expo/vector-icons';

import SplashScreen from '@/screens/SplashScreen';
import LoginScreen from '@/screens/LoginScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import HomeScreen from '@/screens/HomeScreen';
import CategoryScreen from '@/screens/CategoryScreen';
import OrdersListScreen from '@/screens/OrdersListScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import SearchScreen from '@/screens/SearchScreen';
import ProductDetailScreen from '@/screens/ProductDetailScreen';
import CartScreen from '@/screens/CartScreen';
import OrderTrackingScreen from '@/screens/OrderTrackingScreen';
import NotificationScreen from '@/screens/NotificationScreen';
import AddressListScreen from '@/screens/AddressListScreen';
import EditProfileScreen from '@/screens/EditProfileScreen';
import SupportScreen from '@/screens/SupportScreen';
import FavoritesScreen from '@/screens/FavoritesScreen';
import VouchersScreen from '@/screens/VouchersScreen';
import ReviewScreen from '@/screens/ReviewScreen';
import WalletScreen from '@/screens/WalletScreen';
import MembershipScreen from '@/screens/MembershipScreen';
import AdminDashboardScreen from '@/screens/admin/AdminDashboardScreen';
import AdminMenuScreen from '@/screens/admin/AdminMenuScreen';
import AdminOrdersScreen from '@/screens/admin/AdminOrdersScreen';
import AdminMoreScreen from '@/screens/admin/AdminMoreScreen';
import AdminUsersScreen from '@/screens/admin/AdminUsersScreen';
import AdminVouchersScreen from '@/screens/admin/AdminVouchersScreen';
import AdminBannersScreen from '@/screens/admin/AdminBannersScreen';
import AdminReviewsScreen from '@/screens/admin/AdminReviewsScreen';
import AdminSettingsScreen from '@/screens/admin/AdminSettingsScreen';
import AdminReportsScreen from '@/screens/admin/AdminReportsScreen';

import { useAuthStore } from '@/store/useAuthStore';
import { colors, radius } from '@/constants/theme';
import { TIMMY_MASCOT_URL } from '@/components/common/EmptyState';
import { navigationRef } from './navigationRef';

export type CustomerTabParamList = {
  Home: undefined;
  Category: { categoryId?: string } | undefined;
  OrdersList: undefined;
  Profile: undefined;
};

export type AdminTabParamList = {
  AdminDashboard: undefined;
  AdminMenu: undefined;
  AdminOrders: undefined;
  AdminMore: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register:
    | {
        phone?: string;
        email?: string;
        fullName?: string;
        avatarUrl?: string;
        viaSocial?: 'google' | 'facebook';
        socialToken?: string;
      }
    | undefined;
  CustomerTabs: NavigatorScreenParams<CustomerTabParamList> | undefined;
  AdminTabs: NavigatorScreenParams<AdminTabParamList> | undefined;
  Search: undefined;
  ProductDetail: { productId: string };
  Cart: undefined;
  OrderTracking: { orderId: string };
  Notification: undefined;
  AddressList: undefined;
  EditProfile: undefined;
  Support: undefined;
  Favorites: undefined;
  Vouchers: undefined;
  Review: { orderId: string };
  Wallet: undefined;
  Membership: undefined;
  AdminUsers: undefined;
  AdminVouchers: undefined;
  AdminBanners: undefined;
  AdminReviews: undefined;
  AdminSettings: undefined;
  AdminReports: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const CustomerTab = createBottomTabNavigator<CustomerTabParamList>();
const AdminTab = createBottomTabNavigator<AdminTabParamList>();

const CUSTOMER_TAB_ICON: Record<keyof CustomerTabParamList, keyof typeof MaterialIcons.glyphMap> = {
  Home: 'home',
  Category: 'category',
  OrdersList: 'receipt-long',
  Profile: 'person',
};
const CUSTOMER_TAB_LABEL: Record<keyof CustomerTabParamList, string> = {
  Home: 'Trang chủ',
  Category: 'Danh mục',
  OrdersList: 'Đơn hàng',
  Profile: 'Cá nhân',
};

function CustomerTabs() {
  const insets = useSafeAreaInsets();
  return (
    <CustomerTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onTertiaryContainer,
        tabBarStyle: {
          backgroundColor: colors.surfaceContainerHigh,
          borderTopWidth: 0,
          borderTopLeftRadius: radius.xl,
          borderTopRightRadius: radius.xl,
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 8,
          shadowColor: 'rgba(74,52,42,1)',
          shadowOffset: { width: 0, height: -8 },
          shadowOpacity: 0.15,
          shadowRadius: 24,
          elevation: 12,
        },
        tabBarLabelStyle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11, marginTop: 2 },
        tabBarIcon: ({ color, focused }) => (
          <View
            className={focused ? 'bg-primary-container' : ''}
            style={{ width: 52, height: 34, borderRadius: 999, alignItems: 'center', justifyContent: 'center' }}
          >
            <MaterialIcons name={CUSTOMER_TAB_ICON[route.name]} size={24} color={focused ? colors.onPrimaryContainer : color} />
          </View>
        ),
        tabBarLabel: CUSTOMER_TAB_LABEL[route.name],
      })}
    >
      <CustomerTab.Screen name="Home" component={HomeScreen} />
      <CustomerTab.Screen name="Category" component={CategoryScreen} />
      <CustomerTab.Screen name="OrdersList" component={OrdersListScreen} />
      <CustomerTab.Screen name="Profile" component={ProfileScreen} />
    </CustomerTab.Navigator>
  );
}

const ADMIN_TAB_ICON: Record<keyof AdminTabParamList, keyof typeof MaterialIcons.glyphMap> = {
  AdminDashboard: 'dashboard',
  AdminMenu: 'restaurant-menu',
  AdminOrders: 'receipt-long',
  AdminMore: 'apps',
};
const ADMIN_TAB_LABEL: Record<keyof AdminTabParamList, string> = {
  AdminDashboard: 'Tổng quan',
  AdminMenu: 'Thực đơn',
  AdminOrders: 'Đơn hàng',
  AdminMore: 'Thêm',
};

function AdminTabs() {
  const insets = useSafeAreaInsets();
  return (
    <AdminTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onTertiaryContainer,
        tabBarStyle: {
          backgroundColor: colors.surfaceContainerHigh,
          borderTopWidth: 0,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11 },
        tabBarIcon: ({ color }) => <MaterialIcons name={ADMIN_TAB_ICON[route.name]} size={24} color={color} />,
        tabBarLabel: ADMIN_TAB_LABEL[route.name],
      })}
    >
      <AdminTab.Screen name="AdminDashboard" component={AdminDashboardScreen} />
      <AdminTab.Screen name="AdminMenu" component={AdminMenuScreen} />
      <AdminTab.Screen name="AdminOrders" component={AdminOrdersScreen} />
      <AdminTab.Screen name="AdminMore" component={AdminMoreScreen} />
    </AdminTab.Navigator>
  );
}

function SplashLoading() {
  return (
    <View style={styles.splash}>
      <Image source={{ uri: TIMMY_MASCOT_URL }} style={{ width: 120, height: 120 }} resizeMode="contain" />
      <Text style={styles.splashTitle}>Tăm Cay Timmy</Text>
      <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
    </View>
  );
}

type AuthFlowScreenName = 'Splash' | 'Login' | 'Register';

/**
 * Luồng Splash -> Login -> Register được điều hướng bằng state React thuần (không qua
 * react-navigation) vì Stack.Navigator (cả native-stack lẫn @react-navigation/stack) trên web bị
 * kẹt: component màn mới đã mount (hook chạy) nhưng card cũ vẫn phủ đè trên màn hình, không có
 * animation nào hoàn tất để lộ màn mới ra. 3 màn này chỉ gọi navigate/goBack nên viết shim tối
 * giản là đủ, tránh hẳn toàn bộ hệ thống animation card đang lỗi.
 */
function AuthFlow() {
  const onboardingSeen = useAuthStore((s) => s.onboardingSeen);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const [screen, setScreen] = useState<AuthFlowScreenName>(onboardingSeen ? 'Login' : 'Splash');
  const [registerParams, setRegisterParams] = useState<RootStackParamList['Register']>(undefined);

  const navigation = useMemo(
    () => ({
      navigate: (name: AuthFlowScreenName, params?: RootStackParamList['Register']) => {
        if (name === 'Register') setRegisterParams(params);
        if (name === 'Login') completeOnboarding();
        setScreen(name);
      },
      goBack: () => setScreen('Login'),
    }),
    [completeOnboarding],
  );

  if (screen === 'Login') return <LoginScreen navigation={navigation as any} route={{} as any} />;
  if (screen === 'Register') return <RegisterScreen navigation={navigation as any} route={{ params: registerParams } as any} />;
  return <SplashScreen navigation={navigation as any} route={{} as any} />;
}

export default function RootNavigator() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const role = useAuthStore((s) => s.user.role);
  const isBootstrapping = useAuthStore((s) => s.isBootstrapping);

  if (isBootstrapping) return <SplashLoading />;
  if (!isAuthenticated) return <AuthFlow />;

  const navTheme = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: colors.background, card: colors.surface, text: colors.onBackground, primary: colors.primary },
  };

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animationEnabled: Platform.OS !== 'web' }}>
        {role === 'admin' ? (
          <>
            <Stack.Screen name="AdminTabs" component={AdminTabs} />
            <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
            <Stack.Screen name="AdminVouchers" component={AdminVouchersScreen} />
            <Stack.Screen name="AdminBanners" component={AdminBannersScreen} />
            <Stack.Screen name="AdminReviews" component={AdminReviewsScreen} />
            <Stack.Screen name="AdminSettings" component={AdminSettingsScreen} />
            <Stack.Screen name="AdminReports" component={AdminReportsScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
            <Stack.Screen name="Search" component={SearchScreen} />
            <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
            <Stack.Screen name="Cart" component={CartScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
            <Stack.Screen name="Notification" component={NotificationScreen} />
            <Stack.Screen name="AddressList" component={AddressListScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="Support" component={SupportScreen} />
            <Stack.Screen name="Favorites" component={FavoritesScreen} />
            <Stack.Screen name="Vouchers" component={VouchersScreen} />
            <Stack.Screen name="Review" component={ReviewScreen} />
            <Stack.Screen name="Wallet" component={WalletScreen} />
            <Stack.Screen name="Membership" component={MembershipScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  splashTitle: { marginTop: 16, fontSize: 24, fontFamily: 'BricolageGrotesque_800ExtraBold', color: colors.primary },
});
