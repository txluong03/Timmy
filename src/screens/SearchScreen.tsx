import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useProducts } from '@/hooks/useProducts';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { EmptyState } from '@/components/common/EmptyState';
import { FormattedPrice } from '@/components/common/FormattedPrice';
import { colors } from '@/constants/theme';

type Nav = StackNavigationProp<RootStackParamList>;

const POPULAR_SEARCHES = ['Tăm cay', 'Khô gà lá chanh', 'Cơm cháy chà bông', 'Nước ép cóc'];

export default function SearchScreen() {
  const navigation = useNavigation<Nav>();
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState(['Bánh tráng trộn', 'Trà sữa trân châu']);

  const { data: results, isFetching } = useProducts(query.length > 1 ? { search: query } : undefined);
  const showEmptyState = query.length > 3 && !isFetching && (results?.length ?? 0) === 0;

  const runSearch = (term: string) => {
    setQuery(term);
    if (term && !history.includes(term)) setHistory((h) => [term, ...h].slice(0, 6));
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-md flex-row items-center gap-sm bg-surface-container-low rounded-b-lg">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <View className="flex-1 relative">
          <MaterialIcons name="search" size={20} color={colors.outline} style={{ position: 'absolute', left: 12, top: 14, zIndex: 10 }} />
          <TextInput
            autoFocus
            className="w-full bg-surface-container-highest rounded-full py-3 pl-10 pr-4 font-body-lg text-body-lg text-on-surface"
            placeholder="Bạn muốn ăn gì hôm nay?"
            placeholderTextColor={colors.outline}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => runSearch(query)}
          />
        </View>
      </View>

      {showEmptyState ? (
        <EmptyState
          title="Timmy chưa thấy món này"
          subtitle="Thử từ khóa khác nha, biết đâu có món ngon bất ngờ!"
          ctaLabel="Khám phá ngay"
          onPressCta={() => setQuery('')}
        />
      ) : query.length > 1 && results?.length ? (
        <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
          {results.map((product) => (
            <Pressable key={product.id} onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}>
              <ClayCard className="flex-row p-sm items-center gap-sm">
                <Image source={{ uri: product.imageUrl }} className="w-16 h-16 rounded-lg" resizeMode="contain" />
                <View className="flex-1">
                  <Text className="font-title-md text-[16px] text-on-surface">{product.name}</Text>
                  <FormattedPrice value={product.basePrice} className="font-title-md text-[14px] text-primary" />
                </View>
              </ClayCard>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>
          <View className="gap-sm">
            <Text className="font-title-md text-title-md text-on-surface-variant">Lịch sử tìm kiếm</Text>
            <View className="flex-row flex-wrap gap-2">
              {history.map((term) => (
                <Pressable key={term} className="bg-surface-container-highest px-sm py-xs rounded-full flex-row items-center gap-1" onPress={() => runSearch(term)}>
                  <MaterialIcons name="history" size={16} color={colors.onSurfaceVariant} />
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View className="gap-sm">
            <Text className="font-title-md text-title-md text-on-surface-variant">Tìm kiếm phổ biến</Text>
            <View className="flex-row flex-wrap gap-2">
              {POPULAR_SEARCHES.map((term) => (
                <Pressable key={term} className="bg-primary-fixed px-sm py-xs rounded-full" onPress={() => runSearch(term)}>
                  <Text className="font-body-sm text-body-sm text-on-primary-fixed">{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
