import React from 'react';
import { Text, View } from 'react-native';
import { IconButton } from './IconButton';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
}

export function QuantityStepper({ value, onChange, min = 1 }: QuantityStepperProps) {
  return (
    <View className="flex-row items-center gap-md">
      <IconButton icon="remove" onPress={() => onChange(Math.max(min, value - 1))} />
      <Text className="font-title-md text-title-md text-on-background w-8 text-center">{value}</Text>
      <IconButton icon="add" onPress={() => onChange(value + 1)} />
    </View>
  );
}
