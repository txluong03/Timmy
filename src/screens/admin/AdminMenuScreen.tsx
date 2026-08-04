import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCategories } from '@/hooks/useCategories';
import { useProducts, useSetProductAvailability } from '@/hooks/useProducts';
import * as productApi from '@/services/productApi';
import { ClayButton } from '@/components/common/ClayButton';
import { FormattedPrice } from '@/components/common/FormattedPrice';
import { TIMMY_LOGO } from '@/components/common/EmptyState';
import { colors } from '@/constants/theme';

const inputClass = 'bg-surface-container-highest rounded-xl px-sm py-3 font-body-sm text-body-sm text-on-surface';

export default function AdminMenuScreen() {
  const qc = useQueryClient();
  const { data: categories } = useCategories();
  const [activeCategoryId, setActiveCategoryId] = useState<string | undefined>();
  const { data: products } = useProducts(activeCategoryId ? { categoryId: activeCategoryId } : undefined);
  const setAvailability = useSetProductAvailability();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [basePrice, setBasePrice] = useState('');

  const createProduct = useMutation({
    mutationFn: () =>
      productApi.createProduct({
        categoryId: activeCategoryId ?? categories?.[0]?.id,
        name,
        description,
        imageUrl,
        basePrice: Number(basePrice),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      setShowForm(false);
      setName('');
      setDescription('');
      setImageUrl('');
      setBasePrice('');
    },
  });

  const handleAdd = () => {
    if (!name.trim() || !imageUrl.trim() || !basePrice) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên, ảnh và giá món ăn');
      return;
    }
    createProduct.mutate();
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm bg-surface-container-low">
        <View style={{ width: 40, height: 40 }} className="rounded-full bg-surface-container-high items-center justify-center overflow-hidden">
          <Image source={TIMMY_LOGO} style={{ width: 32, height: 32 }} resizeMode="contain" />
        </View>
        <Text className="font-headline-lg-mobile text-[20px] text-primary flex-1">Tăm Cay Timmy</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View className="flex-row justify-between items-end">
          <View>
            <Text className="font-headline-lg-mobile text-headline-lg-mobile text-on-background">Quản lý Menu</Text>
            <Text className="font-body-sm text-on-surface-variant">Admin Dashboard</Text>
          </View>
          <Pressable className="bg-primary-container rounded-xl px-4 py-2 flex-row items-center gap-1" onPress={() => setShowForm((v) => !v)}>
            <MaterialIcons name="add" size={18} color="#380a1a" />
            <Text className="font-title-md text-on-primary-fixed">Thêm món</Text>
          </Pressable>
        </View>

        {showForm ? (
          <View className="bg-surface-container-highest rounded-xl p-md gap-sm">
            <TextInput className={inputClass} placeholder="Tên món" value={name} onChangeText={setName} placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="Mô tả" value={description} onChangeText={setDescription} placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="URL ảnh" value={imageUrl} onChangeText={setImageUrl} placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="Giá (đ)" keyboardType="number-pad" value={basePrice} onChangeText={setBasePrice} placeholderTextColor={colors.outline} />
            <ClayButton label="Lưu món ăn" loading={createProduct.isPending} onPress={handleAdd} />
          </View>
        ) : null}

        <View className="bg-surface-container-highest rounded-xl p-xs flex-row gap-1">
          <Pressable
            className="flex-1 py-2 rounded-lg items-center"
            style={{ backgroundColor: !activeCategoryId ? colors.surface : 'transparent' }}
            onPress={() => setActiveCategoryId(undefined)}
          >
            <Text className="font-title-md" style={{ color: !activeCategoryId ? colors.primary : colors.onSurfaceVariant }}>
              Tất cả
            </Text>
          </Pressable>
          {categories?.map((cat) => (
            <Pressable
              key={cat.id}
              className="flex-1 py-2 rounded-lg items-center"
              style={{ backgroundColor: activeCategoryId === cat.id ? colors.surface : 'transparent' }}
              onPress={() => setActiveCategoryId(cat.id)}
            >
              <Text className="font-title-md" style={{ color: activeCategoryId === cat.id ? colors.primary : colors.onSurfaceVariant }} numberOfLines={1}>
                {cat.name}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="gap-md">
          {products?.map((product) => (
            <View key={product.id} className="bg-[#FCEFE9] rounded-xl p-sm flex-row gap-sm relative overflow-hidden">
              <View className="w-24 h-24 rounded-lg bg-surface-container-lowest">
                <Image source={{ uri: product.imageUrl }} className="w-full h-full rounded-lg" resizeMode="cover" />
              </View>
              <View className="flex-1 justify-between">
                <View>
                  <View className="flex-row justify-between items-start">
                    <Text className="font-title-md text-on-background flex-1 pr-sm" numberOfLines={1}>
                      {product.name}
                    </Text>
                    <Switch
                      value={product.isAvailable}
                      onValueChange={(value) => setAvailability.mutate({ id: product.id, isAvailable: value })}
                      trackColor={{ true: colors.secondaryContainer, false: colors.surfaceContainerHighest }}
                      thumbColor={product.isAvailable ? colors.secondary : colors.outline}
                    />
                  </View>
                  <Text className="font-body-sm text-on-surface-variant mt-1" numberOfLines={1}>
                    {product.description}
                  </Text>
                </View>
                <View className="flex-row justify-between items-end mt-2">
                  <FormattedPrice
                    value={product.basePrice}
                    className="font-title-md"
                    style={{ color: product.isAvailable ? colors.primary : colors.onSurfaceVariant, opacity: product.isAvailable ? 1 : 0.5 }}
                  />
                </View>
              </View>
              {!product.isAvailable ? (
                <View className="absolute inset-0 bg-surface/40 items-center justify-center">
                  <View className="bg-surface px-4 py-1 rounded-full">
                    <Text className="font-title-md text-on-surface">Hết hàng</Text>
                  </View>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
