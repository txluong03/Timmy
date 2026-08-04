import React from 'react';
import { Dimensions, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useBanners } from '@/hooks/useBanners';
import { useCategories } from '@/hooks/useCategories';
import { useProducts } from '@/hooks/useProducts';
import { useCart, useAddToCart } from '@/hooks/useCart';
import { useAuthStore } from '@/store/useAuthStore';
import { ClayCard } from '@/components/common/ClayCard';
import { SectionHeader } from '@/components/common/SectionHeader';
import { ProductTagBadge } from '@/components/common/Badge';
import { FormattedPrice } from '@/components/common/FormattedPrice';
import { TIMMY_LOGO } from '@/components/common/EmptyState';
import { colors } from '@/constants/theme';

const CATEGORY_ICON: Record<string, keyof typeof MaterialIcons.glyphMap> = {
  local_cafe: 'local-cafe',
  restaurant_menu: 'restaurant-menu',
  icecream: 'icecream',
};

type Nav = StackNavigationProp<RootStackParamList>;

// Tính chính xác chiều rộng thẻ theo màn hình thiết bị thay vì dùng % kết hợp gap cố định (dễ tràn
// dòng trên màn nhỏ, thừa khoảng trắng trên màn lớn) — luôn đảm bảo đúng 2 thẻ/hàng, co giãn theo máy.
const SCREEN_WIDTH = Dimensions.get('window').width;
const GRID_GUTTER = 16;
const CONTAINER_MARGIN = 20;
const CARD_WIDTH = (SCREEN_WIDTH - CONTAINER_MARGIN * 2 - GRID_GUTTER) / 2;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);
  const { data: banners } = useBanners();
  const { data: categories } = useCategories();
  const { data: products } = useProducts();
  const { data: cart } = useCart();
  const addToCart = useAddToCart();

  const cartCount = cart?.reduce((s, i) => s + i.quantity, 0) ?? 0;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center justify-between bg-surface-container-low rounded-b-lg" style={{ shadowColor: 'rgba(74,52,42,1)', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 4 }}>
        <View className="flex-row items-center gap-sm">
          <View style={{ width: 40, height: 40 }} className="rounded-full overflow-hidden border-2 border-primary-container bg-inverse-on-surface items-center justify-center">
            <Image source={TIMMY_LOGO} style={{ width: 32, height: 32 }} resizeMode="contain" />
          </View>
          <Text className="font-headline-lg-mobile text-[22px] text-primary font-extrabold">Tăm Cay Timmy</Text>
        </View>
        <Pressable
          className="w-10 h-10 rounded-full bg-surface-container items-center justify-center"
          onPress={() => navigation.navigate('Cart')}
        >
          <MaterialIcons name="shopping-basket" size={20} color={colors.tertiary} />
          {cartCount > 0 ? (
            <View className="absolute -top-1 -right-1 bg-error rounded-full min-w-[16px] h-4 items-center justify-center px-1">
              <Text className="text-[10px] text-on-error font-title-md">{cartCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 24, gap: 24 }}>
        <Text className="font-body-lg text-body-lg text-on-surface-variant">
          Chào {user.fullName || 'bạn'}, hôm nay Timmy có gì ngon nhỉ?
        </Text>

        <Pressable
          className="w-full flex-row items-center bg-surface-container rounded-full border-2 border-surface-container-highest px-md py-sm"
          onPress={() => navigation.navigate('Search')}
        >
          <MaterialIcons name="search" size={22} color={colors.outline} />
          <Text className="ml-sm font-body-lg text-body-lg text-outline">Tìm món ngon hôm nay...</Text>
        </Pressable>

        {banners?.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16 }}>
            {banners.map((banner) => (
              <View key={banner.id} className="w-[280px] h-40 rounded-xl overflow-hidden bg-primary-fixed">
                <Image source={{ uri: banner.imageUrl }} className="absolute w-full h-full opacity-80" resizeMode="cover" />
                <View className="flex-1 justify-center p-md w-2/3">
                  <Text className="font-headline-lg-mobile text-[22px] font-extrabold text-on-primary-fixed mb-xs">{banner.title}</Text>
                  {banner.subtitle ? <Text className="font-body-sm text-body-sm text-on-primary-fixed opacity-90">{banner.subtitle}</Text> : null}
                </View>
              </View>
            ))}
          </ScrollView>
        ) : null}

        <View>
          <SectionHeader title="Danh mục yêu thích" />
          <View className="flex-row gap-sm">
            {categories?.map((cat) => (
              <Pressable
                key={cat.id}
                className="flex-1"
                onPress={() => navigation.navigate('CustomerTabs', { screen: 'Category', params: { categoryId: cat.id } })}
              >
                <ClayCard className="p-sm items-center justify-center gap-sm">
                  <View className="w-12 h-12 rounded-full bg-secondary-container items-center justify-center">
                    <MaterialIcons name={CATEGORY_ICON[cat.icon] ?? 'restaurant'} size={26} color={colors.onSecondaryContainer} />
                  </View>
                  <Text className="font-label-caps text-label-caps text-on-surface text-center">{cat.name}</Text>
                </ClayCard>
              </Pressable>
            ))}
          </View>
        </View>

        <View>
          <SectionHeader title="Món ngon nổi bật" actionLabel="Xem tất cả" />
          <View className="flex-row flex-wrap justify-between" style={{ rowGap: GRID_GUTTER }}>
            {products?.slice(0, 6).map((product) => (
              <Pressable
                key={product.id}
                style={{ width: CARD_WIDTH }}
                onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
              >
                <ClayCard className="overflow-hidden">
                  <View className="aspect-square bg-surface-container-high relative items-center justify-center p-sm">
                    <ProductTagBadge tag={product.tag} />
                    <Image source={{ uri: product.imageUrl }} className="w-full h-full" resizeMode="contain" />
                  </View>
                  <View className="p-sm gap-xs">
                    <Text className="font-title-md text-[16px] text-on-surface" numberOfLines={1}>
                      {product.name}
                    </Text>
                    <Text className="font-body-sm text-[12px] text-on-surface-variant" numberOfLines={2}>
                      {product.description}
                    </Text>
                    <View className="flex-row items-center justify-between mt-xs">
                      <FormattedPrice value={product.basePrice} className="font-title-md text-[14px] text-primary" />
                      <Pressable
                        className="w-8 h-8 rounded-full bg-primary-container items-center justify-center"
                        onPress={(e) => {
                          e.stopPropagation();
                          addToCart.mutate({ productId: product.id, quantity: 1 });
                        }}
                      >
                        <MaterialIcons name="add" size={18} color={colors.onPrimaryContainer} />
                      </Pressable>
                    </View>
                  </View>
                </ClayCard>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
