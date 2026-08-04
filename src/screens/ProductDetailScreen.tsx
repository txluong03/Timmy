import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useProductDetail } from '@/hooks/useProducts';
import { useAddToCart } from '@/hooks/useCart';
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites';
import { ClayButton } from '@/components/common/ClayButton';
import { IconButton } from '@/components/common/IconButton';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { FormattedPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'ProductDetail'>;

export default function ProductDetailScreen({ route, navigation }: Props) {
  const { productId } = route.params;
  const { data: product, isLoading } = useProductDetail(productId);
  const addToCart = useAddToCart();
  const { data: favorites } = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const isFavorite = favorites?.some((f) => f.productId === productId) ?? false;

  const [variantName, setVariantName] = useState<string | undefined>();
  const [toppingNames, setToppingNames] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const def = product?.variants.find((v) => v.isDefault) ?? product?.variants[0];
    if (def) setVariantName(def.name);
  }, [product]);

  const totalPrice = useMemo(() => {
    if (!product) return 0;
    const variant = product.variants.find((v) => v.name === variantName);
    const toppingsPrice = product.toppings.filter((t) => toppingNames.includes(t.name)).reduce((s, t) => s + t.price, 0);
    return (product.basePrice + (variant?.priceDelta ?? 0) + toppingsPrice) * quantity;
  }, [product, variantName, toppingNames, quantity]);

  const toggleTopping = (name: string) => {
    setToppingNames((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  };

  if (isLoading || !product) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="font-body-lg text-body-lg text-on-surface-variant">Đang tải...</Text>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <View className="absolute top-0 w-full z-50 px-container-margin pt-14 flex-row justify-between">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <IconButton
          icon={isFavorite ? 'favorite' : 'favorite-border'}
          color={isFavorite ? colors.error : colors.primary}
          onPress={() => toggleFavorite.mutate(productId)}
        />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <View className="w-full aspect-square bg-surface-container-high items-center justify-center">
          <Image source={{ uri: product.imageUrl }} className="w-full h-full" resizeMode="contain" />
        </View>

        <View className="px-container-margin gap-gutter mt-gutter">
          <View className="bg-surface-container rounded-lg p-md">
            <View className="flex-row justify-between items-start mb-sm">
              <View className="flex-1 pr-sm">
                {product.tag === 'bestseller' ? (
                  <View className="self-start px-3 py-1 rounded-full mb-xs" style={{ backgroundColor: '#F9C9D2' }}>
                    <Text className="font-label-caps text-label-caps" style={{ color: '#6d3545' }}>
                      Best Seller
                    </Text>
                  </View>
                ) : null}
                <Text className="font-headline-lg-mobile text-headline-lg-mobile text-primary">{product.name}</Text>
              </View>
              <FormattedPrice value={product.basePrice} className="font-title-md text-title-md text-tertiary" />
            </View>
            <Text className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{product.description}</Text>
            {product.stock !== null ? (
              <Text className="font-label-caps text-[11px] text-tertiary mt-sm">
                {product.stock > 0 ? `Còn ${product.stock} phần hôm nay` : 'Tạm hết hàng hôm nay'}
              </Text>
            ) : null}
          </View>

          {product.variants.length ? (
            <View className="bg-surface-container rounded-lg p-md gap-sm">
              <View className="flex-row items-center gap-xs">
                <MaterialIcons name="straighten" size={20} color={colors.primary} />
                <Text className="font-title-md text-title-md text-on-background">Kích cỡ</Text>
              </View>
              <View className="flex-row gap-sm">
                {product.variants.map((variant) => {
                  const active = variant.name === variantName;
                  return (
                    <Pressable
                      key={variant.id}
                      className="flex-1 h-12 rounded-lg items-center justify-center border-2"
                      style={{ borderColor: active ? colors.primary : colors.outlineVariant, backgroundColor: active ? colors.primaryContainer : 'transparent' }}
                      onPress={() => setVariantName(variant.name)}
                    >
                      <Text className="font-body-sm text-body-sm" style={{ color: active ? colors.onPrimaryContainer : colors.onSurface }}>
                        {variant.name}
                        {variant.priceDelta > 0 ? ` (+${Math.round(variant.priceDelta / 1000)}k)` : ''}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {product.toppings.length ? (
            <View className="bg-surface-container rounded-lg p-md gap-sm">
              <View className="flex-row items-center gap-xs">
                <MaterialIcons name="add-circle" size={20} color={colors.primary} />
                <Text className="font-title-md text-title-md text-on-background">Thêm Topping</Text>
              </View>
              {product.toppings.map((topping) => {
                const checked = toppingNames.includes(topping.name);
                return (
                  <Pressable key={topping.id} className="flex-row items-center justify-between p-sm rounded-lg" onPress={() => toggleTopping(topping.name)}>
                    <View className="flex-row items-center gap-sm">
                      <View
                        className="w-6 h-6 rounded-md border-2 items-center justify-center"
                        style={{ borderColor: colors.outline, backgroundColor: checked ? colors.primary : 'transparent' }}
                      >
                        {checked ? <MaterialIcons name="check" size={16} color={colors.onPrimary} /> : null}
                      </View>
                      <Text className="font-body-sm text-body-sm text-on-surface">{topping.name}</Text>
                    </View>
                    <FormattedPrice value={topping.price} className="font-body-sm text-body-sm text-tertiary" />
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View className="items-center justify-center py-md">
            <QuantityStepper value={quantity} onChange={setQuantity} />
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 w-full p-container-margin bg-background">
        <ClayButton
          disabled={product.stock !== null && product.stock <= 0}
          onPress={() => {
            addToCart.mutate({ productId: product.id, variantName, toppingNames, quantity });
            navigation.goBack();
          }}
        >
          <MaterialIcons name="shopping-bag" size={20} color={colors.onPrimaryContainer} />
          <Text className="font-title-md text-title-md text-on-primary-container ml-2">
            Thêm vào giỏ · <FormattedPrice value={totalPrice} />
          </Text>
        </ClayButton>
      </View>
    </View>
  );
}
