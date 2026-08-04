import React, { useEffect, useState } from 'react';
import { Dimensions, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CustomerTabParamList, RootStackParamList } from '@/navigation/RootNavigator';
import { useCategories } from '@/hooks/useCategories';
import { useProducts } from '@/hooks/useProducts';
import { useAddToCart } from '@/hooks/useCart';
import { FormattedPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

type Nav = StackNavigationProp<RootStackParamList>;

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_GUTTER = 12;
const CONTAINER_MARGIN = 20;
const CARD_WIDTH = (SCREEN_WIDTH - CONTAINER_MARGIN * 2 - GRID_GUTTER) / 2;

export default function CategoryScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteProp<CustomerTabParamList, 'Category'>>();
  const { data: categories } = useCategories();
  const [activeCategoryId, setActiveCategoryId] = useState<string | undefined>(route.params?.categoryId);
  const { data: products } = useProducts(activeCategoryId ? { categoryId: activeCategoryId } : undefined);
  const addToCart = useAddToCart();

  // Khi Home điều hướng vào đây kèm categoryId (bấm thẻ danh mục), đổi tab hiện đang chọn theo đúng
  // danh mục đó — tab screen được React Navigation giữ nguyên instance nên cần lắng nghe param đổi.
  useEffect(() => {
    if (route.params?.categoryId) setActiveCategoryId(route.params.categoryId);
  }, [route.params?.categoryId]);

  useEffect(() => {
    if (!activeCategoryId && categories?.length) setActiveCategoryId(categories[0].id);
  }, [categories, activeCategoryId]);

  const [featured, ...rest] = products ?? [];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center justify-between bg-surface-container-low">
        <Text className="font-headline-lg-mobile text-[22px] text-primary">Tăm Cay Timmy</Text>
        <Pressable className="w-10 h-10 rounded-full bg-surface-container-high items-center justify-center" onPress={() => navigation.navigate('Cart')}>
          <MaterialIcons name="shopping-basket" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <View className="py-md">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {categories?.map((cat) => {
            const active = cat.id === activeCategoryId;
            return (
              <Pressable
                key={cat.id}
                className="px-6 py-3 rounded-full"
                style={{ backgroundColor: active ? colors.primaryContainer : colors.surfaceContainer }}
                onPress={() => setActiveCategoryId(cat.id)}
              >
                <Text className="font-title-md text-title-md" style={{ color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant }}>
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, gap: 16 }}>
        {featured ? (
          <Pressable
            className="bg-inverse-on-surface rounded-lg p-sm"
            style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.12, shadowRadius: 32, elevation: 8 }}
            onPress={() => navigation.navigate('ProductDetail', { productId: featured.id })}
          >
            <View className="w-full h-48 rounded-xl overflow-hidden mb-4 bg-surface-container items-center justify-center">
              <Image source={{ uri: featured.imageUrl }} className="w-full h-full" resizeMode="contain" />
            </View>
            <View className="flex-row justify-between items-start gap-4">
              <View className="flex-1">
                <Text className="font-title-md text-title-md text-on-surface mb-1">{featured.name}</Text>
                <Text className="font-body-sm text-body-sm text-on-surface-variant mb-2">{featured.description}</Text>
                <FormattedPrice value={featured.basePrice} className="font-title-md text-title-md text-primary" />
              </View>
              <Pressable
                className="w-12 h-12 rounded-full bg-primary-container items-center justify-center"
                onPress={(e) => {
                  e.stopPropagation();
                  addToCart.mutate({ productId: featured.id, quantity: 1 });
                }}
              >
                <MaterialIcons name="add" size={22} color="#380a1a" />
              </Pressable>
            </View>
          </Pressable>
        ) : null}

        <View className="flex-row flex-wrap justify-between" style={{ rowGap: GRID_GUTTER }}>
          {rest.map((product) => (
            <Pressable
              key={product.id}
              style={{ width: CARD_WIDTH, shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 }}
              className="bg-inverse-on-surface rounded-lg p-sm"
              onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
            >
              <View className="w-full aspect-square rounded-xl overflow-hidden mb-3 bg-surface-container items-center justify-center">
                <Image source={{ uri: product.imageUrl }} className="w-full h-full" resizeMode="contain" />
              </View>
              <Text className="font-title-md text-[16px] text-on-surface mb-1" numberOfLines={2}>
                {product.name}
              </Text>
              <View className="flex-row justify-between items-end mt-2">
                <FormattedPrice value={product.basePrice} className="font-title-md text-[16px] text-primary" />
                <Pressable
                  className="w-8 h-8 rounded-full bg-primary-container items-center justify-center"
                  onPress={(e) => {
                    e.stopPropagation();
                    addToCart.mutate({ productId: product.id, quantity: 1 });
                  }}
                >
                  <MaterialIcons name="add" size={18} color="#380a1a" />
                </Pressable>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
