export interface ColorPreset {
  nameBn: string;
  hex: string;
  textColor: string;
  collection: 'classic' | 'color';
}

export const BACKGROUND_PALETTES: ColorPreset[] = [
  { nameBn: 'ক্লাসিক ক্রিম', hex: '#F5F1EB', textColor: '#171717', collection: 'classic' },
  { nameBn: 'শুদ্ধ সাদা', hex: '#FFFFFF', textColor: '#171717', collection: 'color' },
  { nameBn: 'উষ্ণ বেইজ', hex: '#EDE4D6', textColor: '#171717', collection: 'classic' },
  { nameBn: 'কোমল গোলাপি', hex: '#F7E7E7', textColor: '#3A1E20', collection: 'color' },
  { nameBn: 'গভীর লাল', hex: '#8B1E24', textColor: '#FAF5EE', collection: 'classic' },
  { nameBn: 'অরণ্য সবুজ', hex: '#1B3B2B', textColor: '#F5F1EB', collection: 'color' },
  { nameBn: 'নেভি ব্লু', hex: '#182635', textColor: '#F2F4F7', collection: 'color' },
  { nameBn: 'চারকোল কালো', hex: '#1E1F22', textColor: '#F5F1EB', collection: 'color' },
  { nameBn: 'গাঢ় কালো', hex: '#121212', textColor: '#FFFFFF', collection: 'color' },
  { nameBn: 'মাটি বাদামি', hex: '#5D4B3E', textColor: '#FAF5EE', collection: 'color' },
];

export const TEXT_COLOR_PRESETS: string[] = [
  '#171717',
  '#FFFFFF',
  '#F5F1EB',
  '#8B1E24',
  '#8B735E',
  '#2C3E50',
  '#1B3B2B',
  '#D4A853',
  '#E8C5B0',
  '#4A3B32',
];

export const TEXTURE_PRESETS: Array<{ id: 'none' | 'cream-paper' | 'soft-vintage' | 'dark-matte' | 'linen' | 'diary-lines'; labelBn: string }> = [
  { id: 'none', labelBn: 'কোনো টেক্সচার নয়' },
  { id: 'cream-paper', labelBn: 'ক্রিম কাগজ' },
  { id: 'soft-vintage', labelBn: 'ভিন্টেজ কাগজ' },
  { id: 'linen', labelBn: 'লিনেন টেক্সচার' },
  { id: 'diary-lines', labelBn: 'ডায়েরির পাতা' },
  { id: 'dark-matte', labelBn: 'ডার্ক ম্যাট' },
];
