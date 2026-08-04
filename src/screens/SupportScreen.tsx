import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/RootNavigator';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useSupportTickets, useCreateSupportTicket } from '@/hooks/useSupportTickets';
import { IconButton } from '@/components/common/IconButton';
import { ClayCard } from '@/components/common/ClayCard';
import { ClayButton } from '@/components/common/ClayButton';
import { colors } from '@/constants/theme';

type Props = StackScreenProps<RootStackParamList, 'Support'>;

const inputClass = 'bg-surface-container-highest rounded-xl px-sm py-3 font-body-sm text-body-sm text-on-surface';

const FAQ = [
  { q: 'Làm sao để đặt hàng?', a: 'Chọn món ở Trang chủ/Danh mục, thêm vào giỏ hàng, chọn địa chỉ giao/phương thức thanh toán rồi bấm "Đặt ngay cùng Timmy".' },
  { q: 'Tôi có thể thanh toán bằng cách nào?', a: 'Hiện hỗ trợ tiền mặt khi nhận hàng, ví điện tử, thẻ và ví nội bộ trong app. Chọn ở bước thanh toán trong giỏ hàng.' },
  { q: 'Làm sao để huỷ đơn hàng?', a: 'Vào Đơn hàng của bạn → chọn đơn đang ở trạng thái "Đã tiếp nhận" → bấm "Huỷ đơn hàng". Sau khi bếp bắt đầu chuẩn bị sẽ không huỷ được nữa.' },
  { q: 'Timmy Coins tích luỹ như thế nào?', a: 'Mỗi đơn hàng hoàn tất, bạn nhận được điểm thưởng (khoảng 1 điểm/1.000đ). Tích đủ điểm sẽ được thăng hạng thành viên và nhận thêm ưu đãi.' },
  { q: 'Làm sao để dùng mã giảm giá?', a: 'Nhập mã ở mục "Mã khuyến mãi" trong Giỏ hàng, hoặc lưu mã yêu thích ở màn Ưu đãi để dùng sau.' },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <ClayCard className="p-md">
      <Pressable className="flex-row items-center justify-between" onPress={() => setOpen((v) => !v)}>
        <Text className="flex-1 font-title-md text-body-lg text-on-surface pr-sm">{q}</Text>
        <MaterialIcons name={open ? 'expand-less' : 'expand-more'} size={22} color={colors.primary} />
      </Pressable>
      {open ? <Text className="font-body-sm text-body-sm text-on-surface-variant mt-sm leading-relaxed">{a}</Text> : null}
    </ClayCard>
  );
}

export default function SupportScreen({ navigation }: Props) {
  const { data: config } = useAppConfig();
  const { data: tickets } = useSupportTickets();
  const createTicket = useCreateSupportTicket();

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tiêu đề và nội dung cần hỗ trợ');
      return;
    }
    try {
      await createTicket.mutateAsync({ subject: subject.trim(), message: message.trim() });
      setSubject('');
      setMessage('');
      Alert.alert('Đã gửi', 'Timmy đã nhận được yêu cầu của bạn, sẽ phản hồi sớm nhé!');
    } catch (e: any) {
      Alert.alert('Lỗi', e?.response?.data?.message ?? 'Không thể gửi yêu cầu');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-container-margin py-base flex-row items-center gap-sm">
        <IconButton icon="arrow-back" onPress={() => navigation.goBack()} />
        <Text className="font-title-md text-title-md text-on-surface">Hỗ trợ / Liên hệ</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <ClayCard className="p-md gap-sm">
          <Text className="font-title-md text-body-lg text-on-surface mb-xs">Liên hệ trực tiếp</Text>
          <View className="flex-row items-center gap-sm">
            <MaterialIcons name="call" size={18} color={colors.primary} />
            <Text className="font-body-sm text-body-sm text-on-surface-variant">{config?.contact_phone ?? '—'}</Text>
          </View>
          <View className="flex-row items-center gap-sm">
            <MaterialIcons name="location-on" size={18} color={colors.primary} />
            <Text className="font-body-sm text-body-sm text-on-surface-variant flex-1">{config?.contact_address ?? '—'}</Text>
          </View>
          <View className="flex-row items-center gap-sm">
            <MaterialIcons name="schedule" size={18} color={colors.primary} />
            <Text className="font-body-sm text-body-sm text-on-surface-variant">{config?.open_hours ?? '—'}</Text>
          </View>
        </ClayCard>

        <View>
          <Text className="font-title-md text-title-md text-on-surface mb-sm">Câu hỏi thường gặp</Text>
          <View className="gap-sm">
            {FAQ.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </View>
        </View>

        <ClayCard className="p-md gap-sm">
          <Text className="font-title-md text-body-lg text-on-surface mb-xs">Gửi yêu cầu hỗ trợ</Text>
          <TextInput className={inputClass} placeholder="Tiêu đề" value={subject} onChangeText={setSubject} placeholderTextColor={colors.outline} />
          <TextInput
            className={inputClass}
            placeholder="Nội dung cần hỗ trợ..."
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
            style={{ minHeight: 90, textAlignVertical: 'top' }}
            placeholderTextColor={colors.outline}
          />
          <ClayButton label="Gửi yêu cầu" loading={createTicket.isPending} onPress={handleSend} />
        </ClayCard>

        {tickets?.length ? (
          <View>
            <Text className="font-title-md text-title-md text-on-surface mb-sm">Yêu cầu đã gửi</Text>
            <View className="gap-sm">
              {tickets.map((ticket) => (
                <ClayCard key={ticket.id} className="p-md gap-xs">
                  <View className="flex-row justify-between items-start">
                    <Text className="font-title-md text-body-lg text-on-surface flex-1 pr-sm">{ticket.subject}</Text>
                    <View className="px-2 py-1 rounded-full" style={{ backgroundColor: ticket.status === 'resolved' ? colors.secondaryContainer : colors.primaryFixed }}>
                      <Text className="font-label-caps text-[10px]" style={{ color: ticket.status === 'resolved' ? colors.onSecondaryContainer : '#6d3545' }}>
                        {ticket.status === 'resolved' ? 'Đã phản hồi' : 'Đang chờ'}
                      </Text>
                    </View>
                  </View>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant">{ticket.message}</Text>
                  {ticket.response ? (
                    <View className="mt-xs p-sm bg-surface-container-low rounded-lg">
                      <Text className="font-label-caps text-[10px] text-primary mb-xs">PHẢN HỒI TỪ TIMMY</Text>
                      <Text className="font-body-sm text-body-sm text-on-surface">{ticket.response}</Text>
                    </View>
                  ) : null}
                </ClayCard>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
