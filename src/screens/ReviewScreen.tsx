import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useOrderDetail } from '@/hooks/useOrders';
import { useCreateReview } from '@/hooks/useReviews';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { ClayButton } from '@/components/common/ClayButton';
import { TIMMY_MASCOT_URL } from '@/components/common/EmptyState';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Review'>;

function ReviewItemCard({ orderId, productId, productName, imageUrl }: { orderId: string; productId: string; productName: string; imageUrl?: string }) {
  const createReview = useCreateReview();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Chưa chọn số sao', 'Vui lòng chọn số sao đánh giá cho món này');
      return;
    }
    try {
      await createReview.mutateAsync({ orderId, productId, rating, comment: comment.trim() || undefined });
      setSubmitted(true);
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể gửi đánh giá');
    }
  };

  if (submitted) {
    return (
      <ClayCard className="p-md flex-row items-center gap-sm">
        <MaterialIcons name="check-circle" size={28} color={colors.secondary} />
        <View className="flex-1">
          <Text className="font-title-md text-body-lg text-on-surface">{productName}</Text>
          <Text className="font-body-sm text-body-sm text-on-surface-variant">Cảm ơn bạn đã đánh giá!</Text>
        </View>
      </ClayCard>
    );
  }

  return (
    <ClayCard className="p-md gap-sm">
      <View className="flex-row items-center gap-sm">
        {imageUrl ? <Image source={{ uri: imageUrl }} className="w-14 h-14 rounded-lg" resizeMode="contain" /> : null}
        <Text className="flex-1 font-title-md text-body-lg text-on-surface">{productName}</Text>
      </View>
      <View className="flex-row justify-center gap-1 py-sm">
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable key={star} onPress={() => setRating(star)}>
            <MaterialIcons name={star <= rating ? 'star' : 'star-border'} size={32} color={colors.primary} />
          </Pressable>
        ))}
      </View>
      <TextInput
        className="bg-surface-container-highest rounded-xl px-sm py-3 font-body-sm text-body-sm text-on-surface"
        placeholder="Chia sẻ cảm nhận của bạn về món này..."
        placeholderTextColor={colors.outline}
        multiline
        numberOfLines={3}
        style={{ minHeight: 70, textAlignVertical: 'top' }}
        value={comment}
        onChangeText={setComment}
      />
      <ClayButton label="Gửi đánh giá" loading={createReview.isPending} onPress={handleSubmit} />
    </ClayCard>
  );
}

export default function ReviewScreen({ route, navigation }: Props) {
  const { orderId } = route.params;
  const { data: order } = useOrderDetail(orderId);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Đánh giá đơn hàng</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View className="items-center mb-sm">
          <Image source={{ uri: TIMMY_MASCOT_URL }} style={{ width: 96, height: 96 }} resizeMode="contain" />
          <Text className="font-title-md text-title-md text-primary mt-sm">Đơn #{order?.code}</Text>
          <Text className="font-body-sm text-body-sm text-on-surface-variant text-center mt-xs">
            Timmy rất mong nhận được đánh giá từ bạn để phục vụ tốt hơn nhé!
          </Text>
        </View>

        {order?.items.map((item) => (
          <ReviewItemCard key={item.id} orderId={orderId} productId={item.productId} productName={item.productName} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
