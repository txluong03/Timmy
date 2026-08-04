/**
 * Tích hợp SePay thật cho nạp Ví Timmy: sinh mã QR VietQR (ảnh động chứa số tài khoản/ngân hàng/
 * số tiền/nội dung) và đối soát giao dịch chuyển khoản qua SePay API bằng API Token thật.
 */
const SEPAY_API_BASE = 'https://my.sepay.vn/userapi';

export function buildSepayQrUrl(amount: number, code: string): string {
  const params = new URLSearchParams({
    acc: process.env.SEPAY_ACCOUNT_NUMBER ?? '',
    bank: process.env.SEPAY_BANK_CODE ?? '',
    amount: String(Math.round(amount)),
    des: code,
    template: 'compact',
  });
  return `https://qr.sepay.vn/img?${params.toString()}`;
}

type SepayTransaction = {
  id: string;
  account_number: string;
  transaction_content: string;
  amount_in: string;
  amount_out: string;
  reference_number: string;
  transaction_date: string;
};

const normalize = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** So khớp không phân biệt khoảng trắng/dấu câu — app ngân hàng của người chuyển có thể tự
 * chèn thêm ký tự vào nội dung chuyển khoản (vd "MBCT ... TIMMYAB12CD/959657"). */
export function contentMatchesCode(content: string, code: string): boolean {
  return normalize(content).includes(normalize(code));
}

/** Tìm giao dịch chuyển khoản vào tài khoản đã đăng ký khớp nội dung (code) và số tiền tối thiểu. */
export async function findMatchingSepayTransaction(code: string, minAmount: number): Promise<SepayTransaction | null> {
  const token = process.env.SEPAY_API_TOKEN;
  if (!token) return null;

  const res = await fetch(`${SEPAY_API_BASE}/transactions/list?limit=20`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;

  const json = (await res.json()) as { transactions?: SepayTransaction[] };
  const transactions = json.transactions ?? [];

  return (
    transactions.find((t) => {
      const amountIn = Number(t.amount_in ?? 0);
      return amountIn >= minAmount && contentMatchesCode(t.transaction_content ?? '', code);
    }) ?? null
  );
}

export function generateTopupCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 8; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `TIMMY${suffix}`;
}
