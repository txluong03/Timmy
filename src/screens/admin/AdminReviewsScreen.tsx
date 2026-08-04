import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useAdminReviews, useSetReviewHidden } from '@/hooks/useReviews';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'AdminReviews'>;

export default function AdminReviewsScreen({ navigation }: Props) {
  const { data: reviews } = useAdminReviews();
  const setHidden = useSetReviewHidden();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Quản lý đánh giá</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        {!reviews?.length ? (
          <Text className="font-body-sm text-body-sm text-on-surface-variant text-center mt-xl">Chưa có đánh giá nào</Text>
        ) : (
          reviews.map((review) => (
            <ClayCard key={review.id} className={`p-md gap-xs ${review.isHidden ? 'opacity-50' : ''}`}>
              <View className="flex-row justify-between items-start">
                <View className="flex-1 pr-sm">
                  <Text className="font-title-md text-body-lg text-on-surface">{review.product?.name}</Text>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">{review.user?.fullName}</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <MaterialIcons key={i} name={i < review.rating ? 'star' : 'star-border'} size={16} color={colors.primary} />
                  ))}
                </View>
              </View>
              {review.comment ? <Text className="font-body-sm text-body-sm text-on-surface mt-xs">{review.comment}</Text> : null}
              <View className="flex-row justify-between items-center mt-sm pt-sm border-t border-outline-variant/30">
                <Text className="font-label-caps text-[10px] text-on-surface-variant">{new Date(review.createdAt).toLocaleDateString('vi-VN')}</Text>
                <Pressable
                  className="flex-row items-center gap-1 px-3 py-2 rounded-full"
                  style={{ backgroundColor: review.isHidden ? colors.secondaryContainer : colors.errorContainer }}
                  onPress={() => setHidden.mutate({ id: review.id, isHidden: !review.isHidden })}
                >
                  <MaterialIcons name={review.isHidden ? 'visibility' : 'visibility-off'} size={16} color={review.isHidden ? colors.onSecondaryContainer : colors.error} />
                  <Text className="font-label-caps text-[11px]" style={{ color: review.isHidden ? colors.onSecondaryContainer : colors.error }}>
                    {review.isHidden ? 'Hiện lại' : 'Ẩn đánh giá'}
                  </Text>
                </Pressable>
              </View>
            </ClayCard>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
