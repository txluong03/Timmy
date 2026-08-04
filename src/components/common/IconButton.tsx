import React from 'react';
import { Pressable, PressableProps } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

interface IconButtonProps extends PressableProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  size?: number;
  color?: string;
  className?: string;
}

/** Nút icon tròn nổi kiểu clay (dùng cho back/favorite/tăng-giảm số lượng...). */
export function IconButton({ icon, size = 22, color = colors.primary, className = '', ...rest }: IconButtonProps) {
  return (
    <Pressable
      className={`w-10 h-10 rounded-full bg-surface-container-high items-center justify-center ${className}`}
      style={{
        shadowColor: 'rgba(74,52,42,1)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 3,
      }}
      {...rest}
    >
      <MaterialIcons name={icon} size={size} color={color} />
    </Pressable>
  );
}
