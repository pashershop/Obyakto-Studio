const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

const BN_MONTHS_SHORT = [
  'জানু',
  'ফেব্রু',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টে',
  'অক্টো',
  'নভে',
  'ডিসে',
] as const;

export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatShortDateBn(ts: number): string {
  if (!Number.isFinite(ts) || ts <= 0) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const day = toBengaliDigits(d.getDate());
  const month = BN_MONTHS_SHORT[d.getMonth()] || '';
  return `${day} ${month}`;
}

export function formatFullDateBn(ts: number): string {
  if (!Number.isFinite(ts) || ts <= 0) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const day = toBengaliDigits(d.getDate());
  const month = BN_MONTHS_SHORT[d.getMonth()] || '';
  const year = toBengaliDigits(d.getFullYear());
  const hh = toBengaliDigits(String(d.getHours()).padStart(2, '0'));
  const mm = toBengaliDigits(String(d.getMinutes()).padStart(2, '0'));
  return `${day} ${month} ${year}, ${hh}:${mm}`;
}
