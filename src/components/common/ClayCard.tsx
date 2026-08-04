import React from 'react';
import { View, ViewProps } from 'react-native';

interface ClayCardProps extends ViewProps {
  className?: string;
}

/** Thẻ nền "claymation" dùng chung — nền be, bo góc lớn, đổ bóng mềm, khớp .clay-card trong demo. */
export function ClayCard({ className = '', style, children, ...rest }: ClayCardProps) {
  return (
    <View
      className={`bg-inverse-on-surface rounded-lg shadow-clay-md ${className}`}
      style={[{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 6 }, style]}
      {...rest}
    >
      {children}
    </View>
  );
}
