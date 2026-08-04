import React from 'react';
import { Pressable, Text, View } from 'react-native';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  return (
    <View className="flex-row justify-between items-end mb-md">
      <Text className="font-title-md text-title-md text-on-surface">{title}</Text>
      {actionLabel ? (
        <Pressable onPress={onAction}>
          <Text className="font-label-caps text-label-caps text-primary">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
