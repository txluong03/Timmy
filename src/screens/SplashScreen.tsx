import React, { useRef, useState } from 'react';
import { Dimensions, Image, NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { ClayButton } from '@/components/common/ClayButton';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Splash'>;

const SPLASH_MASCOT = require('../assets/timmy-splash.png');
const LOGIN_MASCOT = require('../assets/timmy-login.png');
const TIMMY_SCOOTER_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDCJBZF-TYiJThBhh3BANmu3PfTxf7eJk8KWvqEyrxBZQWkBj1OfiPhExHfWj1ca26FvzhRsvlRoFLLNRwaZBCXbOyHOZuq38J6w4H_uZF_xF-zYWBVv78xjqrWwjnUenlL1hwO6uyBRybuda3FqIQMKCRH72jBDjfUt6-cNAkAXbZq798e-JLbWDPAvpVM7P__EZZvdLljOcshAN8zWWfPLioT-Q7VZKCzQ9AgTm3DFkgwgP1tmHS46A';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    key: 'welcome',
    image: SPLASH_MASCOT,
    isRemote: false,
    title: 'Chào mừng bạn đến với thế giới của Timmy!',
    subtitle: 'Thưởng thức đồ ăn vặt tuyệt ngon cùng Timmy',
  },
  {
    key: 'delivery',
    image: TIMMY_SCOOTER_URL,
    isRemote: true,
    title: 'Giao hàng siêu tốc tận nơi',
    subtitle: 'Đặt món chỉ trong vài chạm, Timmy mang tới tận cửa nhà bạn',
  },
  {
    key: 'rewards',
    image: LOGIN_MASCOT,
    isRemote: false,
    title: 'Món ngon đa dạng, ưu đãi mỗi ngày',
    subtitle: 'Tích Timmy Coins mỗi đơn hàng, đổi ngay ưu đãi hấp dẫn',
  },
];

export default function SplashScreen({ navigation }: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);
  const isLast = index === SLIDES.length - 1;

  const goToSlide = (i: number) => {
    scrollRef.current?.scrollTo({ x: i * SCREEN_WIDTH, animated: true });
    setIndex(i);
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setIndex(newIndex);
  };

  const handleNext = () => {
    if (isLast) navigation.navigate('Login');
    else goToSlide(index + 1);
  };

  return (
    <View className="flex-1 bg-background overflow-hidden">
      <View className="absolute -top-24 -left-24 w-[300px] h-[300px] rounded-full bg-secondary-container opacity-40" />
      <View className="absolute -bottom-24 -right-24 w-[400px] h-[400px] rounded-full bg-primary-container opacity-30" />
      <SafeAreaView className="flex-1">
        <View className="flex-row justify-end px-container-margin pt-sm">
          {!isLast ? (
            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text className="font-title-md text-body-lg text-on-surface-variant">Bỏ qua</Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScrollEnd}
        >
          {SLIDES.map((slide) => (
            <View key={slide.key} style={{ width: SCREEN_WIDTH }} className="items-center justify-center px-container-margin">
              <View style={{ width: 176, height: 176 }} className="items-center justify-center mb-md">
                <Image
                  source={slide.isRemote ? { uri: slide.image as string } : slide.image}
                  style={{ width: 176, height: 176 }}
                  resizeMode="contain"
                />
              </View>
              <Text className="font-headline-lg-mobile text-headline-lg-mobile text-primary text-center max-w-[85%] leading-tight">
                {slide.title}
              </Text>
              <Text className="font-body-lg text-body-lg text-on-surface-variant text-center mt-sm max-w-[80%]">
                {slide.subtitle}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View className="items-center pb-sm">
          <View className="flex-row gap-2">
            {SLIDES.map((slide, i) => (
              <View
                key={slide.key}
                style={{
                  width: i === index ? 20 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: i === index ? colors.primary : colors.outlineVariant,
                }}
              />
            ))}
          </View>
        </View>

        <View className="px-container-margin pb-md pt-sm">
          <ClayButton onPress={handleNext}>
            <Text className="font-title-md text-title-md text-on-primary-fixed mr-1">{isLast ? 'Bắt đầu ngay' : 'Tiếp theo'}</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#380a1a" />
          </ClayButton>
        </View>
      </SafeAreaView>
    </View>
  );
}
