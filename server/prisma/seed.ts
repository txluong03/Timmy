import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Ảnh mascot Timmy + món ăn — lấy nguyên URL demo trong tamcaytimmy.txt để đồng nhất nhân vật/hình ảnh.
const IMG = {
  tamCay: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWj-5funl6c42oa2bGWRSC8xoP6w8qvr0c34HJFgINOSYAL9KTOnUoSE2AYvCbyha706sAbeG6rbmJ2dhOjt976vZxSW7STG7YKEJ4IP9gYiHyfT5zp3k3YqFS1EPs8JzFAJnfiWKnoqAfKZChowzdsoxjrAhWErAB2oqtJrz7VGMgaPh8wqxDEZw7q8CPn320KJpmkCJGfrZ9xZXNFwN_pfeJ2LSU3CuZriS3tc6pEBCLYmJ2o_ekFQ',
  xucXich: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgN0RCblzXGe5ovoYAEisIoIFYPAmnUy-0ZolfpU7B0pW3aiIUUs0BmlBsbKawxKtlA4_znYmMRfL1krJqXw0kT2v0VH4Oxg-WGymfZFe2fW4f07zuJpkfrEyngj6dVdVYPgRUCiax4kvo4sQi99bvoYl2T4uTmen9LIPYIi_cAIevSjHcwQCYw_uQ6a9Ovf0r0-hAXz4dPbPuAiHMksnAzFRhp66DPikARlAEgJx8fUfJFcGdmyfwUw',
  caPheSuaDa: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBlhriYgxET6Wd2fxrogKnAIT21KY1Jp_EMfZB8FsCWhLFvbBusVoUqzOiED4PVUBTpHAJU1EngyBH5eLuwJHfQ-u_xjNudj9VLZxgvSY9LdJE0qTbPoH24lYMFU3pEZPnGy2gtX1g57SrVhIdl_M3R7ycT9e9jcQlspsZnw5OvWNCYEVYP4WygYa23aeawFsmDZddJZ-JJNNwY-ft3H50L9E9j9tpZhyE_wpyNGOhmxZ9_I1tVHUvqBA',
  banhTrangTron: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDM06__JOmQXZKO7Ydm2E4Xg4HQejTFswYidGoEyi3yERiKafxXeQco066h4QklveFs0SVjzhOOKi9nKL4EX9rmq69pgYY8uLAdX6ZpJkyqPZh-_AlvYVA7p7rd6SMVDCM8bgCn-qCEb9UzFyUlIEphXDEHEc9WIWuaJ5PNvWEeda5DbhpthnpQCi0amJoeS-fodZKTPwkCQpYjDVCgXhuS5emqx2RdI_ZZt7VB8TulletAeycUr30Y6A',
  tamCayDacBiet: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBlKRMlAN6FcpmnVPMi30ETsnfKGflZeYYtTcoxt4_Uns2CKAzAOSc1VgrwvFkXEFgrjzOX8QcPKcUmH45pPMqA-P0SyBj5rTXyqaHsSWFR0UaazpF9C9fXIC1LTetgyR3Bph3UNcwmXZeQc_XBNh-cZJ9CVYkIhQ252XP-MrP6M3opOvAN2mzi_bLO-slkvjn_nRXdMBGwltv9c7KIPXnVFXR3y_hBUyx_zDNHx1gGfKp2GdgAFUegng',
  bannerTamCay: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBKA-EgeV6-Vo5ArVGTXe2Os9an1CJJwrT10xaeKp8oWCUjRkQy5o_6PGJqcYdXMTYbW_mCErmwrsVpiMwiu5VSjNSKQCXRQXP0wuE3phrxFJGtmyy5wGiId1bLU9JXjD8rF17m4PuO5RtjuY29XT9y-ac0HP3H0KVMCqPE7mq5SNCBrTa70rLwLXYNfGEfPpSABf6kC7KE_QA0ZFPh_LSUd9PeYs7cVE3aIre17yGR2Y7Segqz7O3_Tg',
  bannerCaPhe: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_GVepxyofwoS7cMsmEKs5oNyUZnxE5hB1SIzyJaIBM6hl3Jgc4_ZraQKsS5sh2UdOrmsylc2K-KpjK7yXoB9-cM_na5Z5EaU3AzNrp_uv6pyW7LMr1zr9RrkS8SG0hDTvjhW3jal_2w7ClIYPLcYuUjXu-iihOQaVnE-rTvMrfCBPuw3HI2WC8Q6RK7SqvLEESIBULtqjJ_EyDuV6B9xzsZYLybH7h6dk_QMM7K8lzeCRpTqHsmVMMQ',
  mascot:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuD1dLtjlJN0cMw8E7xDrA4-Ndf8rPDcWkeU6oj7wEVzOqBRZ4-ipSfBBPlkr-XcEwiiWzbZGMpx8Pe4vRSfDRAgBlxdI-UUIRIAmGqrCDMKN2zkL7ao1A4IgzbrIPoQhY8ZTMK9JBpt7tfNbD3AuOTiKEfUns_Hth3SgoB8LLMajTzgVbWfovx93vRBbyDItHr6W59muclSZq2LK1QyVk5Fce0baAzi61rEWnBYetY_uBqchKRAPNjAHw',
};

async function main() {
  const adminPasswordHash = await bcrypt.hash('123456', 10);
  const admin = await prisma.user.upsert({
    where: { phone: '0900000000' },
    update: {},
    create: {
      phone: '0900000000',
      email: 'admin@tamcaytimmy.com',
      passwordHash: adminPasswordHash,
      fullName: 'Admin Timmy',
      role: 'admin',
      referralCode: 'TMADMIN',
    },
  });

  const customerPasswordHash = await bcrypt.hash('123456', 10);
  const customer = await prisma.user.upsert({
    where: { phone: '0901234567' },
    update: {},
    create: {
      phone: '0901234567',
      email: 'khachhang@example.com',
      passwordHash: customerPasswordHash,
      fullName: 'Nguyễn Văn A',
      role: 'customer',
      referralCode: 'TMDEMO1',
      points: 120,
      memberTier: 'bronze',
    },
  });

  const address = await prisma.address.upsert({
    where: { id: 'seed-address-1' },
    update: {},
    create: {
      id: 'seed-address-1',
      userId: customer.id,
      label: 'Nhà riêng',
      recipientName: 'Nguyễn Văn A',
      phone: '0901234567',
      addressLine: '123 Đường Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh',
      isDefault: true,
    },
  });

  // "Tăm Cay" là danh mục chủ đạo của quán (đúng tên thương hiệu) — xếp sortOrder đầu tiên, có nhiều
  // biến thể hương vị nhất. "Đồ ăn vặt" chỉ còn các món ăn vặt khác không thuộc dòng tăm cay.
  const CATEGORY_SEEDS = [
    { id: 'seed-cat-tamcay', name: 'Tăm Cay', icon: 'whatshot', sortOrder: 0 },
    { id: 'seed-cat-snack', name: 'Đồ ăn vặt', icon: 'restaurant_menu', sortOrder: 1 },
    { id: 'seed-cat-cafe', name: 'Cà phê', icon: 'local_cafe', sortOrder: 2 },
    { id: 'seed-cat-icecream', name: 'Kem', icon: 'icecream', sortOrder: 3 },
  ];
  const [catTamCay, catSnack, catCafe, catIceCream] = await Promise.all(
    CATEGORY_SEEDS.map((c) =>
      prisma.category.upsert({ where: { id: c.id }, update: { name: c.name, icon: c.icon, sortOrder: c.sortOrder }, create: c }),
    ),
  );

  const tamCayDacBiet = await prisma.product.upsert({
    where: { id: 'seed-prod-tcdb' },
    update: { categoryId: catTamCay.id },
    create: {
      id: 'seed-prod-tcdb',
      categoryId: catTamCay.id,
      name: 'Tăm Cay Đặc Biệt',
      description:
        'Món ăn vặt trứ danh của Tăm Cay Timmy! Sợi tăm cay giòn rụm, thấm đẫm gia vị độc quyền, mang lại cảm giác bùng nổ hương vị ngay từ miếng đầu tiên.',
      imageUrl: IMG.tamCayDacBiet,
      basePrice: 35000,
      tag: 'bestseller',
      stock: 30,
      variants: {
        create: [
          { name: 'Vừa', priceDelta: 0, isDefault: true },
          { name: 'Lớn', priceDelta: 10000 },
        ],
      },
      toppings: {
        create: [
          { name: 'Phô mai', price: 5000 },
          { name: 'Trứng muối', price: 8000 },
        ],
      },
      images: {
        create: [
          { imageUrl: IMG.tamCayDacBiet, sortOrder: 0 },
          { imageUrl: IMG.tamCay, sortOrder: 1 },
        ],
      },
    },
  });

  const products = [
    {
      id: 'seed-prod-tamcay',
      categoryId: catTamCay.id,
      name: 'Tăm Cay Gây Nghiện',
      description: 'Dai dai, cay cay, ăn là ghiền.',
      imageUrl: IMG.tamCay,
      basePrice: 25000,
      tag: 'spicy' as const,
    },
    {
      id: 'seed-prod-tamcay-phomai',
      categoryId: catTamCay.id,
      name: 'Tăm Cay Vị Phô Mai',
      description: 'Béo ngậy phô mai hoà cùng vị cay đặc trưng, ăn là ghiền.',
      imageUrl: IMG.tamCay,
      basePrice: 28000,
      tag: 'spicy' as const,
      stock: 25,
    },
    {
      id: 'seed-prod-tamcay-bbq',
      categoryId: catTamCay.id,
      name: 'Tăm Cay Vị BBQ',
      description: 'Đậm đà sốt BBQ, cay nồng hậu vị khói.',
      imageUrl: IMG.tamCayDacBiet,
      basePrice: 28000,
      tag: 'spicy' as const,
    },
    {
      id: 'seed-prod-tamcay-sieucay',
      categoryId: catTamCay.id,
      name: 'Tăm Cay Siêu Cay',
      description: 'Dành cho tín đồ mê cay thực thụ — cay xé lưỡi, càng ăn càng cuốn.',
      imageUrl: IMG.tamCay,
      basePrice: 30000,
      tag: 'spicy' as const,
    },
    {
      id: 'seed-prod-micaay',
      categoryId: catTamCay.id,
      name: 'Mì Cay Hàn Quốc 7 Cấp Độ',
      description: 'Mì cay chuẩn vị Hàn Quốc, tự chọn cấp độ cay từ 1 đến 7.',
      imageUrl: IMG.xucXich,
      basePrice: 35000,
      tag: 'spicy' as const,
      variants: {
        create: [
          { name: 'Cấp 3', priceDelta: 0, isDefault: true },
          { name: 'Cấp 5', priceDelta: 0 },
          { name: 'Cấp 7', priceDelta: 0 },
        ],
      },
    },
    {
      id: 'seed-prod-gacay',
      categoryId: catTamCay.id,
      name: 'Gà Cay Sốt Hàn Quốc',
      description: 'Gà giòn phủ sốt cay ngọt kiểu Hàn, ăn kèm bánh mì que.',
      imageUrl: IMG.tamCayDacBiet,
      basePrice: 38000,
      tag: 'spicy' as const,
    },
    {
      id: 'seed-prod-xucxich',
      categoryId: catSnack.id,
      name: 'Xúc Xích Phô Mai',
      description: 'Béo ngậy, nóng hổi.',
      imageUrl: IMG.xucXich,
      basePrice: 30000,
      tag: 'none' as const,
    },
    {
      id: 'seed-prod-caphesuada',
      categoryId: catCafe.id,
      name: 'Cà Phê Sữa Đá',
      description: 'Đậm đà chuẩn vị.',
      imageUrl: IMG.caPheSuaDa,
      basePrice: 20000,
      tag: 'cold' as const,
    },
    {
      id: 'seed-prod-banhtrangtron',
      categoryId: catSnack.id,
      name: 'Bánh Tráng Trộn',
      description: 'Chua cay mặn ngọt đủ vị.',
      imageUrl: IMG.banhTrangTron,
      basePrice: 25000,
      tag: 'none' as const,
      stock: 15,
    },
    {
      id: 'seed-prod-khoga',
      categoryId: catSnack.id,
      name: 'Khô Gà Lá Chanh',
      description: 'Khô gà xé sợi trộn lá chanh thơm nức mũi.',
      imageUrl: IMG.banhTrangTron,
      basePrice: 28000,
      tag: 'none' as const,
    },
    {
      id: 'seed-prod-comchay',
      categoryId: catSnack.id,
      name: 'Cơm Cháy Chà Bông',
      description: 'Giòn tan, phủ đầy chà bông béo ngậy.',
      imageUrl: IMG.xucXich,
      basePrice: 22000,
      tag: 'new' as const,
    },
    {
      id: 'seed-prod-nuocepcoc',
      categoryId: catCafe.id,
      name: 'Nước Ép Cóc',
      description: 'Chua chua ngọt ngọt, giải nhiệt cực đã.',
      imageUrl: IMG.caPheSuaDa,
      basePrice: 18000,
      tag: 'cold' as const,
    },
    {
      id: 'seed-prod-caphemuoi',
      categoryId: catCafe.id,
      name: 'Cà Phê Muối Béo Ngậy',
      description: 'Thức uống mới, đậm đà kiểu Huế.',
      imageUrl: IMG.bannerCaPhe,
      basePrice: 25000,
      tag: 'new' as const,
    },
    {
      id: 'seed-prod-kemvani',
      categoryId: catIceCream.id,
      name: 'Kem Ốc Quế Vani',
      description: 'Kem vani mát lạnh, thơm béo.',
      imageUrl: IMG.mascot,
      basePrice: 15000,
      tag: 'none' as const,
      stock: 40,
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({ where: { id: p.id }, update: { categoryId: p.categoryId }, create: p });
  }

  await prisma.voucher.upsert({
    where: { code: 'GIAM20' },
    update: {},
    create: {
      code: 'GIAM20',
      description: 'Giảm 20% Combo Tăm Cay Siêu Cấp',
      discountType: 'percent',
      value: 20,
      minOrderValue: 0,
    },
  });
  await prisma.voucher.upsert({
    where: { code: 'FREESHIP' },
    update: {},
    create: {
      code: 'FREESHIP',
      description: 'Miễn phí giao hàng cho đơn từ 50.000đ',
      discountType: 'amount',
      value: 15000,
      minOrderValue: 50000,
    },
  });
  await prisma.voucher.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      description: 'Giảm 10% cho đơn hàng đầu tiên',
      discountType: 'percent',
      value: 10,
      minOrderValue: 0,
    },
  });

  await prisma.banner.upsert({
    where: { id: 'seed-banner-1' },
    update: {},
    create: {
      id: 'seed-banner-1',
      imageUrl: IMG.bannerTamCay,
      title: 'Giảm 20%',
      subtitle: 'Combo Tăm Cay Siêu Cấp',
      linkTarget: 'GIAM20',
      sortOrder: 0,
    },
  });
  await prisma.banner.upsert({
    where: { id: 'seed-banner-2' },
    update: {},
    create: {
      id: 'seed-banner-2',
      imageUrl: IMG.bannerCaPhe,
      title: 'Thức uống mới',
      subtitle: 'Cà phê muối béo ngậy',
      linkTarget: 'seed-prod-caphemuoi',
      sortOrder: 1,
    },
  });

  const zone1 = await prisma.deliveryZone.upsert({ where: { id: 'seed-zone-1' }, update: {}, create: { id: 'seed-zone-1', name: 'Nội thành', fee: 15000 } });
  await prisma.deliveryZone.upsert({ where: { id: 'seed-zone-2' }, update: {}, create: { id: 'seed-zone-2', name: 'Ngoại thành', fee: 25000 } });

  await prisma.appConfig.upsert({ where: { key: 'store_name' }, update: {}, create: { key: 'store_name', value: 'Tăm Cay Timmy' } });
  await prisma.appConfig.upsert({ where: { key: 'open_hours' }, update: {}, create: { key: 'open_hours', value: '08:00 - 22:00' } });
  await prisma.appConfig.upsert({ where: { key: 'contact_phone' }, update: {}, create: { key: 'contact_phone', value: '1900 636 999' } });
  await prisma.appConfig.upsert({
    where: { key: 'contact_address' },
    update: {},
    create: { key: 'contact_address', value: '456 Đường Lê Văn Sỹ, Quận 3, TP. Hồ Chí Minh' },
  });

  const driver1 = await prisma.driver.upsert({
    where: { id: 'seed-driver-1' },
    update: {},
    create: { id: 'seed-driver-1', fullName: 'Nguyễn Văn Giao', phone: '0912345678', rating: 4.9, totalDeliveries: 128 },
  });
  await prisma.driver.upsert({
    where: { id: 'seed-driver-2' },
    update: {},
    create: { id: 'seed-driver-2', fullName: 'Trần Thị Hàng', phone: '0987654321', rating: 4.8, totalDeliveries: 96 },
  });

  // Đơn hàng mẫu ở nhiều trạng thái khác nhau để demo OrderTracking / AdminOrders / lịch sử đơn.
  const existingOrders = await prisma.order.count({ where: { userId: customer.id } });
  if (existingOrders === 0) {
    const makeItems = (unitPrice: number, productId: string, productName: string, quantity = 1) => ({
      productId,
      productName,
      unitPrice,
      quantity,
      lineTotal: unitPrice * quantity,
    });

    const completedOrder = await prisma.order.create({
      data: {
        code: 'TCT000001',
        userId: customer.id,
        addressId: address.id,
        deliveryMethod: 'delivery',
        deliveryZoneId: zone1.id,
        driverId: driver1.id,
        paymentMethod: 'cash',
        status: 'completed',
        subtotal: 60000,
        discount: 0,
        deliveryFee: 15000,
        total: 75000,
        items: {
          create: [
            makeItems(35000, tamCayDacBiet.id, 'Tăm Cay Đặc Biệt'),
            makeItems(25000, 'seed-prod-tamcay', 'Tăm Cay Gây Nghiện'),
          ],
        },
      },
    });
    await prisma.orderStatusHistory.createMany({
      data: (['pending', 'preparing', 'delivering', 'completed'] as const).map((status) => ({ orderId: completedOrder.id, status })),
    });
    await prisma.loyaltyTransaction.create({
      data: { userId: customer.id, orderId: completedOrder.id, points: 75, type: 'earn', note: `Tích điểm đơn ${completedOrder.code}` },
    });

    const deliveringOrder = await prisma.order.create({
      data: {
        code: 'TCT000002',
        userId: customer.id,
        addressId: address.id,
        deliveryMethod: 'delivery',
        deliveryZoneId: zone1.id,
        driverId: driver1.id,
        paymentMethod: 'ewallet',
        status: 'delivering',
        subtotal: 50000,
        discount: 5000,
        deliveryFee: 15000,
        total: 60000,
        items: {
          create: [makeItems(20000, 'seed-prod-caphesuada', 'Cà Phê Sữa Đá', 2), makeItems(10000, 'seed-prod-nuocepcoc', 'Nước Ép Cóc')],
        },
      },
    });
    await prisma.orderStatusHistory.createMany({
      data: (['pending', 'preparing', 'delivering'] as const).map((status) => ({ orderId: deliveringOrder.id, status })),
    });

    const pendingOrder = await prisma.order.create({
      data: {
        code: 'TCT000003',
        userId: customer.id,
        deliveryMethod: 'pickup',
        paymentMethod: 'cash',
        status: 'pending',
        subtotal: 25000,
        discount: 0,
        deliveryFee: 0,
        total: 25000,
        items: { create: [makeItems(25000, 'seed-prod-banhtrangtron', 'Bánh Tráng Trộn')] },
      },
    });
    await prisma.orderStatusHistory.create({ data: { orderId: pendingOrder.id, status: 'pending' } });

    await prisma.review.create({
      data: {
        userId: customer.id,
        orderId: completedOrder.id,
        productId: tamCayDacBiet.id,
        rating: 5,
        comment: 'Cay xè lưỡi mà ghiền không dứt được, Timmy chọn đồ ăn có tâm thật sự!',
      },
    });

    // Cố tình KHÔNG seed sẵn Favorite — danh sách yêu thích chỉ được tạo khi khách thật sự bấm tim
    // ở ProductDetailScreen, seed sẵn sẽ gây hiểu lầm là món "tự nhiên" xuất hiện trong yêu thích.

    await prisma.supportTicket.create({
      data: {
        userId: customer.id,
        subject: 'Đơn hàng giao trễ so với dự kiến',
        message: 'Đơn TCT000002 của mình dự kiến giao lúc 12h nhưng giờ vẫn chưa thấy, mình có thể theo dõi ở đâu ạ?',
        status: 'resolved',
        response: 'Chào bạn, Timmy xin lỗi vì sự chậm trễ! Đơn hàng đang trên đường tới, bạn có thể theo dõi trực tiếp ở mục Theo dõi đơn hàng nhé.',
      },
    });
    await prisma.supportTicket.create({
      data: {
        userId: customer.id,
        subject: 'Hỏi về chương trình tích điểm',
        message: 'Mình tích được bao nhiêu điểm thì lên hạng Bạc vậy Timmy?',
      },
    });
  }

  await prisma.notification.createMany({
    data: [
      {
        userId: customer.id,
        title: 'Đơn hàng TCT000001 đã hoàn tất',
        body: 'Cảm ơn bạn đã ủng hộ Timmy! Bạn vừa nhận thêm 75 điểm thưởng.',
        type: 'order',
        isRead: true,
      },
      {
        userId: null,
        title: 'Ưu đãi sinh nhật Timmy 🎉',
        body: 'Nhập mã GIAM20 để được giảm ngay 20% cho combo Tăm Cay Siêu Cấp.',
        type: 'promo',
      },
      {
        userId: customer.id,
        title: 'Chúc mừng bạn đạt hạng thành viên mới',
        body: 'Tích thêm điểm để lên hạng Bạc và nhận nhiều ưu đãi hơn nhé!',
        type: 'reward',
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seed hoàn tất:');
  console.log(`- Admin: ${admin.phone} / mật khẩu 123456`);
  console.log(`- Khách hàng demo: ${customer.phone} / mật khẩu 123456`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
