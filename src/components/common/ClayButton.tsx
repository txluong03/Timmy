import React, { useRef } from 'react';
import { Animated, Pressable, Text, View, PressableProps, ActivityIndicator } from 'react-native';

interface ClayButtonProps extends Omit<PressableProps, 'style'> {
  label?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  loading?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const VARIANT_CLASS: Record<string, string> = {
  primary: 'bg-primary-container',
  secondary: 'bg-surface-container-high',
  outline: 'bg-transparent border-2 border-primary',
};

const VARIANT_TEXT_CLASS: Record<string, string> = {
  primary: 'text-on-primary-container',
  secondary: 'text-on-surface',
  outline: 'text-primary',
};

/**
 * Nút bấm kiểu "claymation" — nhấn lún xuống (translateY) thay vì đổ bóng CSS `:active` (RN không có).
 * Khớp hiệu ứng `.clay-button:active { transform: translateY(4px) }` trong demo.
 */
export function ClayButton({ label, variant = 'primary', loading, disabled, className = '', onPressIn, onPressOut, children, ...rest }: ClayButtonProps) {
  const translateY = useRef(new Animated.Value(0)).current;

  const handlePressIn = (e: any) => {
    Animated.timing(translateY, { toValue: 4, duration: 80, useNativeDriver: true }).start();
    onPressIn?.(e);
  };
  const handlePressOut = (e: any) => {
    Animated.timing(translateY, { toValue: 0, duration: 80, useNativeDriver: true }).start();
    onPressOut?.(e);
  };

  return (
    <Pressable disabled={disabled || loading} onPressIn={handlePressIn} onPressOut={handlePressOut} {...rest}>
      {/* Animated.View chỉ mang transform (NativeWind không áp className lên Animated.View vì nó không
          phải core component được react-native-css-interop nhận diện) — toàn bộ style thị giác
          (nền/bo góc/canh giữa) đặt ở View thường lồng bên trong để NativeWind áp dụng đúng. */}
      <Animated.View style={{ transform: [{ translateY }] }}>
        <View
          className={`rounded-xl h-14 items-center justify-center flex-row gap-2 ${VARIANT_CLASS[variant]} ${disabled ? 'opacity-50' : ''} ${className}`}
          style={{
            shadowColor: 'rgba(74,52,42,1)',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#753b4b" />
          ) : children ? (
            children
          ) : (
            <Text className={`font-title-md text-title-md ${VARIANT_TEXT_CLASS[variant]}`}>{label}</Text>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}
