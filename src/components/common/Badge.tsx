import React from 'react';
import { Text, View } from 'react-native';
import { ProductTag } from '@/types';

const TAG_STYLE: Record<Exclude<ProductTag, 'none'>, { label: string; bg: string; text: string }> = {
  bestseller: { label: 'Best Seller', bg: '#F9C9D2', text: '#6d3545' },
  new: { label: 'Mới', bg: '#c6eadd', text: '#2c4d43' },
  spicy: { label: 'Spicy', bg: '#F9C9D2', text: '#6d3545' },
  cold: { label: 'Cold', bg: '#BFE3D6', text: '#2c4d43' },
};

export function ProductTagBadge({ tag }: { tag: ProductTag }) {
  if (tag === 'none') return null;
  const style = TAG_STYLE[tag];
  return (
    <View className="absolute top-sm left-sm z-10 px-2 py-1 rounded-full shadow-sm" style={{ backgroundColor: style.bg }}>
      <Text className="font-label-caps text-[10px]" style={{ color: style.text }}>
        {style.label}
      </Text>
    </View>
  );
}

export function Badge({ label, className = '' }: { label: string; className?: string }) {
  return (
    <View className={`px-sm py-xs rounded-full bg-surface-container-highest ${className}`}>
      <Text className="font-label-caps text-label-caps text-on-surface-variant">{label}</Text>
    </View>
  );
}
