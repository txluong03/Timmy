# Tăm Cay Timmy — App đặt đồ ăn vặt/cà phê (React Native + Expo + TypeScript)

Ứng dụng di động đặt đồ ăn vặt/cà phê xoay quanh mascot **cừu Timmy**, phong cách "claymation" 3D
bo tròn. Giao diện bám sát 13 màn hình demo trong
`C:\Users\BBK\Downloads\tamcaytimmy.txt`, chức năng theo đúng đặc tả trong
`C:\Users\BBK\Downloads\cautruc.txt` (vai trò Admin duy nhất 1 tài khoản + Người dùng không giới hạn).

## Trạng thái hiện tại

Có **backend thật** tại `server/` (Node.js + Express + TypeScript + Prisma + PostgreSQL), không dùng
dữ liệu mock. Toàn bộ `src/services/*Api.ts` gọi qua `src/services/api.ts` (axios, tự đính JWT + tự
refresh token khi hết hạn) tới `server/`, đúng envelope `{ success, data, message, errors }`.

### Chạy backend
```bash
cd server
npm install
npx prisma migrate dev   # tạo bảng (chỉ cần lần đầu / khi đổi schema) — ĐÃ chạy sẵn
npx prisma db seed       # nạp dữ liệu mẫu thật (đã chạy sẵn)
npm run dev              # chạy tại http://localhost:4001/api/v1
```
Cấu hình kết nối DB ở `server/.env` (`DATABASE_URL`) — trỏ tới PostgreSQL cài sẵn trên máy
(user `postgres`, mật khẩu `Txluong123@`), database `tamcaytimmy` (đã tạo sẵn, xem được qua pgAdmin4).

### Tài khoản demo (mật khẩu chung: `123456`)
| Số điện thoại | Vai trò |
|---|---|
| 0900000000 | admin (duy nhất 1 tài khoản, đúng theo cautruc.txt) |
| 0901234567 | customer |

Đăng nhập trên app dùng luồng OTP demo (nhập SĐT → nhận mã OTP demo cố định `123456` → xác thực) —
khớp đúng màn hình "Đăng nhập cùng Timmy" trong demo (chỉ có ô số điện thoại, không có ô mật khẩu).
Nếu số điện thoại chưa có tài khoản, app tự chuyển sang màn Đăng ký (tự thiết kế, không có trong bộ
demo HTML) để tạo tài khoản mới bằng mật khẩu.

### Chạy app mobile
`src/services/api.ts` trỏ tới `http://192.168.0.30:4001/api/v1` (IP LAN của máy chạy backend) — **đổi
lại IP này** nếu máy đổi mạng/IP khác. Điện thoại và máy tính phải cùng mạng Wi-Fi.

```bash
npm install
npx expo start
```
Quét mã QR bằng app **Expo Go**, hoặc nhấn `a`/`i` để mở Android/iOS emulator.

## Màn hình đã hiện thực (bám demo HTML pixel-level)

**Khách hàng**: Splash (mascot chào mừng) → Đăng nhập (OTP) → Đăng ký → Trang chủ (banner, danh mục,
món nổi bật) → Tìm kiếm (lịch sử + phổ biến + empty state mascot) → Danh mục (tab + bento grid) →
Chi tiết món (size/topping/số lượng) → Giỏ hàng (voucher, tóm tắt, đặt hàng) → Theo dõi đơn hàng
(trạng thái theo thời gian thực, poll 15s) → Lịch sử đơn hàng + đặt lại đơn cũ → Hồ sơ (Timmy Coins,
hạng thành viên) → Thông báo (lọc theo loại) → Sổ địa chỉ giao hàng.

**Admin**: Dashboard (doanh thu ngày/tuần/tháng, đơn chờ xử lý, khách hàng, món bán chạy) → Quản lý
thực đơn (thêm món, bật/tắt hết hàng theo danh mục) → Quản lý đơn hàng (lọc theo trạng thái, modal
chi tiết, xác nhận/chuyển trạng thái/huỷ đơn).

Đăng nhập bằng tài khoản admin sẽ tự động vào thẳng khu vực quản trị (3 tab riêng), không thấy tab
khách hàng — đúng yêu cầu "Admin duy nhất 1 tài khoản, toàn quyền quản trị".

## Ngoài phạm vi / còn là placeholder

- Thanh toán thật (ví điện tử/thẻ) — chỉ có UI chọn phương thức, chưa nối cổng thanh toán thật.
- Bản đồ thật ở màn Theo dõi đơn hàng — dùng nền giả lập tĩnh giống demo HTML mô tả, có thể nâng cấp
  `react-native-maps` sau.
- Push notification thật qua Expo Push Service — có bảng `Notification` + polling 30s, chưa nối
  `expo-notifications`.
- Đăng nhập Google/Facebook — nút có UI đầy đủ, luồng OAuth thật chưa được nối.
- Quản lý khách hàng/khuyến mãi/banner/cấu hình vận hành ở phía Admin: đã có đầy đủ API backend
  (`server/src/modules/{user,voucher,banner}.routes.ts`) nhưng chưa có màn hình riêng trong app —
  3 màn Admin hiện có (Dashboard/Menu/Orders) là phần lõi theo demo HTML.

## Cấu trúc thư mục

```
tamcaytimmy/
├── src/
│   ├── screens/         # Splash, Login, Register, Home, Search, Category, ProductDetail, Cart,
│   │                    # OrdersList, OrderTracking, Notification, Profile, AddressList, admin/*
│   ├── components/      # common/ (ClayCard, ClayButton, IconButton, Badge, EmptyState...)
│   ├── navigation/       # RootNavigator.tsx — rẽ nhánh theo auth + role (customer/admin)
│   ├── services/         # api.ts (axios + JWT interceptor) + *Api.ts gọi backend thật
│   ├── hooks/            # React Query hooks theo domain (useProducts, useCart, useOrders,...)
│   ├── store/            # Zustand: useAuthStore (JWT thật), useCartStore (state checkout tạm thời)
│   ├── types/            # Interface TypeScript theo entity
│   └── constants/theme.ts  # Design token JS song song với tailwind.config.js
├── tailwind.config.js    # Design token NativeWind — copy nguyên từ tailwind.config trong demo HTML
├── server/                # Backend thật: Node.js + Express + TypeScript + Prisma + PostgreSQL
│   ├── prisma/           # schema.prisma (15 model), seed.ts (dữ liệu mẫu thật từ demo)
│   ├── src/modules/       # auth, user, address, category, product, cart, order, voucher, review,
│   │                       # notification, banner, admin (dashboard stats)
│   └── src/middlewares/   # requireAuth (JWT), requireRole (RBAC theo admin/customer), errorHandler
```

## Việc cần làm tiếp theo

- Nối OAuth Google/Facebook thật (nút bấm đã có UI ở LoginScreen).
- Thêm `react-native-maps` cho màn Theo dõi đơn hàng thay bản đồ giả lập tĩnh.
- Nối `expo-notifications` cho push notification thật (server đã có bảng + endpoint broadcast).
- Bổ sung màn Admin cho quản lý khách hàng/khuyến mãi/banner (API đã sẵn sàng ở `server/src/modules/`).
- Thêm icon/splash thật vào `src/assets/` (hiện đang là ảnh 1x1 placeholder để build không lỗi).
- Đổi `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET` trong `server/.env` trước khi triển khai thật.

## Build ra app thật

```bash
npm install -g eas-cli
eas build --platform android
eas build --platform ios
```
