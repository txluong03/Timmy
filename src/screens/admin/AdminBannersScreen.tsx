import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useBanners, useSaveBanner, useDeleteBanner } from '@/hooks/useBanners';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { ClayButton } from '@/components/common/ClayButton';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'AdminBanners'>;

const inputClass = 'bg-surface-container-highest rounded-xl px-sm py-3 font-body-sm text-body-sm text-on-surface';

export default function AdminBannersScreen({ navigation }: Props) {
  const { data: banners } = useBanners(true);
  const saveBanner = useSaveBanner();
  const deleteBanner = useDeleteBanner();

  const [showForm, setShowForm] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');

  const resetForm = () => {
    setImageUrl('');
    setTitle('');
    setSubtitle('');
    setShowForm(false);
  };

  const handleCreate = async () => {
    if (!imageUrl.trim() || !title.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập ảnh và tiêu đề banner');
      return;
    }
    try {
      await saveBanner.mutateAsync({ imageUrl: imageUrl.trim(), title: title.trim(), subtitle: subtitle.trim(), sortOrder: banners?.length ?? 0 });
      resetForm();
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể tạo banner');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface flex-1">Banner trang chủ</Text>
        <Pressable className="bg-primary-container rounded-full px-3 py-2 flex-row items-center gap-1" onPress={() => setShowForm((v) => !v)}>
          <MaterialIcons name="add" size={18} color="#380a1a" />
          <Text className="font-title-md text-sm text-on-primary-fixed">Thêm banner</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        {showForm ? (
          <ClayCard className="p-md gap-sm">
            <TextInput className={inputClass} placeholder="URL ảnh banner" value={imageUrl} onChangeText={setImageUrl} autoCapitalize="none" placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="Tiêu đề (VD: Giảm 20%)" value={title} onChangeText={setTitle} placeholderTextColor={colors.outline} />
            <TextInput className={inputClass} placeholder="Mô tả phụ" value={subtitle} onChangeText={setSubtitle} placeholderTextColor={colors.outline} />
            <ClayButton label="Lưu banner" loading={saveBanner.isPending} onPress={handleCreate} />
          </ClayCard>
        ) : null}

        {banners?.map((banner) => (
          <ClayCard key={banner.id} className="overflow-hidden">
            <View className="w-full h-32 bg-surface-container-high">
              <Image source={{ uri: banner.imageUrl }} className="w-full h-full" resizeMode="cover" />
            </View>
            <View className="p-sm gap-xs">
              <View className="flex-row justify-between items-start">
                <View className="flex-1 pr-sm">
                  <Text className="font-title-md text-body-lg text-on-surface">{banner.title}</Text>
                  {banner.subtitle ? <Text className="font-body-sm text-body-sm text-on-surface-variant">{banner.subtitle}</Text> : null}
                </View>
                <Switch
                  value={banner.isActive}
                  onValueChange={(isActive) => saveBanner.mutate({ id: banner.id, imageUrl: banner.imageUrl, title: banner.title, isActive })}
                  trackColor={{ true: colors.secondaryContainer, false: colors.surfaceContainerHighest }}
                  thumbColor={banner.isActive ? colors.secondary : colors.outline}
                />
              </View>
              <Pressable className="self-end" onPress={() => deleteBanner.mutate(banner.id)}>
                <MaterialIcons name="delete-outline" size={20} color={colors.outline} />
              </Pressable>
            </View>
          </ClayCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
