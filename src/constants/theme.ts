/**
 * Design tokens "Tăm Cay Timmy" — bản JS song song với tailwind.config.js, dùng ở những chỗ
 * NativeWind không với tới được (theme của react-navigation, icon color, splash screen thuần RN).
 * Giá trị PHẢI khớp 1:1 với tailwind.config.js — sửa 1 nơi thì sửa luôn nơi kia.
 */
export const colors = {
  primary: '#894c5c',
  onPrimary: '#ffffff',
  primaryContainer: '#f6a9bb',
  onPrimaryContainer: '#753b4b',
  primaryFixed: '#ffd9e0',

  secondary: '#44655b',
  onSecondary: '#ffffff',
  secondaryContainer: '#c3e7da',
  onSecondaryContainer: '#48695f',

  tertiary: '#72594d',
  onTertiary: '#ffffff',
  tertiaryContainer: '#d8b7a9',
  onTertiaryContainer: '#5f473d',

  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',

  background: '#fff8f5',
  onBackground: '#201a17',
  surface: '#fff8f5',
  onSurface: '#201a17',
  onSurfaceVariant: '#524346',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#fef1eb',
  surfaceContainer: '#f8ebe5',
  surfaceContainerHigh: '#f2e6e0',
  surfaceContainerHighest: '#ede0da',
  surfaceDim: '#e4d8d2',
  surfaceBright: '#fff8f5',
  inverseSurface: '#362f2b',
  inverseOnSurface: '#fbeee8',
  inversePrimary: '#ffb1c3',

  outline: '#847376',
  outlineVariant: '#d6c2c5',
};

export const spacing = {
  xs: 4,
  base: 8,
  sm: 12,
  gutter: 16,
  md: 24,
  lg: 40,
  xl: 64,
  containerMargin: 20,
};

export const radius = {
  DEFAULT: 16,
  lg: 32,
  xl: 48,
  full: 9999,
};

export const fontFamily = {
  bodyLg: 'PlusJakartaSans_400Regular',
  bodySm: 'PlusJakartaSans_400Regular',
  titleMd: 'PlusJakartaSans_700Bold',
  labelCaps: 'PlusJakartaSans_700Bold',
  displayLg: 'BricolageGrotesque_800ExtraBold',
  headlineLg: 'BricolageGrotesque_700Bold',
  headlineLgMobile: 'BricolageGrotesque_700Bold',
};

export const claySmShadow = {
  shadowColor: 'rgba(74, 52, 42, 1)',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 12,
  elevation: 3,
};

export const clayMdShadow = {
  shadowColor: 'rgba(74, 52, 42, 1)',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.15,
  shadowRadius: 24,
  elevation: 6,
};
