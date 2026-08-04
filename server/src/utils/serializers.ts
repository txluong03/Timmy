import { Prisma } from '@prisma/client';

/** Prisma Decimal -> number, an toàn cho JSON response gửi về app. */
export function toNumber(value: Prisma.Decimal | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  return typeof value === 'number' ? value : value.toNumber();
}
