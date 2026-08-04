import React, { useMemo, useState } from 'react';
import { Dimensions, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useCategories } from '@/hooks/useCategories';
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites';
import { IconButton } from '@/components/common/IconButton';
import { EmptyState } from '@/components/common/EmptyState';
import { FormattedPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Favorites'>;

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_GUTTER = 12;
const CONTAINER_MARGIN = 20;
const CARD_WIDTH = (SCREEN_WIDTH - CONTAINER_MARGIN * 2 - GRID_GUTTER) / 2;

export default function FavoritesScreen({ navigation }: Props) {
  const { data: categories } = useCategories();
  const { data: favorites } = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!favorites) return [];
    if (!activeCategoryId) return favorites;
    return favorites.filter((f) => f.product.categoryId === activeCategoryId);
  }, [favorites, activeCategoryId]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Món yêu thích</Text>
      </View>

      {favorites?.length ? (
        <View className="py-sm">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
            <Pressable
              className="px-5 py-2 rounded-full"
              style={{ backgroundColor: !activeCategoryId ? colors.primaryContainer : colors.surfaceContainer }}
              onPress={() => setActiveCategoryId(null)}
            >
              <Text className="font-title-md text-sm" style={{ color: !activeCategoryId ? colors.onPrimaryContainer : colors.onSurfaceVariant }}>
                Tất cả
              </Text>
            </Pressable>
            {categories?.map((cat) => {
              const active = cat.id === activeCategoryId;
              return (
                <Pressable
                  key={cat.id}
                  className="px-5 py-2 rounded-full"
                  style={{ backgroundColor: active ? colors.primaryContainer : colors.surfaceContainer }}
                  onPress={() => setActiveCategoryId(cat.id)}
                >
                  <Text className="font-title-md text-sm" style={{ color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant }}>
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {!favorites?.length ? (
        <EmptyState
          title="Chưa có món yêu thích"
          subtitle="Vào chi tiết món và bấm biểu tượng trái tim để lưu món bạn thích nhé!"
          ctaLabel="Khám phá ngay"
          onPressCta={() => navigation.navigate('CustomerTabs', { screen: 'Home' })}
        />
      ) : !filtered.length ? (
        <EmptyState
          title="Không có món nào"
          subtitle="Danh mục này chưa có món yêu thích nào cả"
          ctaLabel="Xem tất cả yêu thích"
          onPressCta={() => setActiveCategoryId(null)}
        />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8 }}>
          <View className="flex-row flex-wrap justify-between" style={{ rowGap: GRID_GUTTER }}>
            {filtered.map((favorite) => (
              <Pressable
                key={favorite.id}
                style={{ width: CARD_WIDTH, shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 }}
                className="bg-inverse-on-surface rounded-lg p-sm"
                onPress={() => navigation.navigate('ProductDetail', { productId: favorite.productId })}
              >
                <View className="w-full aspect-square rounded-xl overflow-hidden mb-3 bg-surface-container items-center justify-center relative">
                  <Image source={{ uri: favorite.product.imageUrl }} className="w-full h-full" resizeMode="contain" />
                  <Pressable
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-surface/90 items-center justify-center"
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleFavorite.mutate(favorite.productId);
                    }}
                  >
                    <MaterialIcons name="favorite" size={18} color={colors.error} />
                  </Pressable>
                </View>
                <Text className="font-title-md text-[16px] text-on-surface mb-1" numberOfLines={2}>
                  {favorite.product.name}
                </Text>
                <FormattedPrice value={favorite.product.basePrice} className="font-title-md text-[16px] text-primary" />
              </Pressable>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
