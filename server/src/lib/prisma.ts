import { Prisma, PrismaClient } from '@prisma/client';

// Prisma Decimal mặc định JSON.stringify thành CHUỖI (vd. "15000") chứ không phải số — khiến mọi phép
// cộng ở phía client bị nối chuỗi thay vì cộng số (bug giá x10/x100 khi tính unitPrice, subtotal...).
// Patch toàn cục 1 lần: mọi Decimal trả về qua res.json() sẽ tự động serialize thành number thật.
// any-cast: kiểu gốc khai báo toJSON(): string, nhưng ta cố tình trả về number nên JSON.stringify
// (dùng bởi res.json()) xuất ra number thật thay vì chuỗi.
(Prisma.Decimal.prototype as any).toJSON = function (this: InstanceType<typeof Prisma.Decimal>) {
  return this.toNumber();
};

export const prisma = new PrismaClient();
