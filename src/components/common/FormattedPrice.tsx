import React from 'react';
import { Text, TextProps } from 'react-native';

export function formatPrice(value: number): string {
  return `${Math.round(value).toLocaleString('vi-VN')}đ`;
}

export function FormattedPrice({ value, className = '', ...rest }: { value: number; className?: string } & TextProps) {
  return (
    <Text className={className} {...rest}>
      {formatPrice(value)}
    </Text>
  );
}
