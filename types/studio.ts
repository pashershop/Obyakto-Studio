export type CanvasSizeId = 'square' | 'portrait' | 'story';

export interface CanvasSizeSpec {
  id: CanvasSizeId;
  labelBn: string;
  ratioLabel: string;
  width: number;
  height: number;
}

export const CANVAS_SIZES: Record<CanvasSizeId, CanvasSizeSpec> = {
  square: {
    id: 'square',
    labelBn: 'ফেসবুক স্কয়ার',
    ratioLabel: '১:১',
    width: 1080,
    height: 1080,
  },
  portrait: {
    id: 'portrait',
    labelBn: 'ফেসবুক পোর্ট্রেট',
    ratioLabel: '৪:৫',
    width: 1080,
    height: 1350,
  },
  story: {
    id: 'story',
    labelBn: 'স্টোরি / রিল',
    ratioLabel: '৯:১৬',
    width: 1080,
    height: 1920,
  },
};

export type TemplateCategory =
  | 'সব'
  | 'মন খারাপ'
  | 'প্রেম'
  | 'বিচ্ছেদ'
  | 'অভিমান'
  | 'বাস্তবতা'
  | 'কবিতা'
  | 'জীবনের গল্প'
  | 'অনুপ্রেরণা'
  | 'সাধারণ লেখা';

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'সব',
  'মন খারাপ',
  'প্রেম',
  'বিচ্ছেদ',
  'অভিমান',
  'বাস্তবতা',
  'কবিতা',
  'জীবনের গল্প',
  'অনুপ্রেরণা',
  'সাধারণ লেখা',
];

export type TemplateCollection = 'classic' | 'color';

export type FontFamilyId =
  | 'Noto Sans Bengali'
  | 'Noto Serif Bengali'
  | 'Hind Siliguri'
  | 'Tiro Bangla';

export interface FontOption {
  id: FontFamilyId;
  nameBn: string;
  sampleBn: string;
  styleTag: string;
}

export const BENGALI_FONTS: FontOption[] = [
  {
    id: 'Noto Sans Bengali',
    nameBn: 'নোটো স্যান্স বাংলা',
    sampleBn: 'মনের কথা, জীবনের গল্প',
    styleTag: 'আধুনিক ও স্পষ্ট',
  },
  {
    id: 'Noto Serif Bengali',
    nameBn: 'নোটো সেরিফ বাংলা',
    sampleBn: 'মনের কথা, জীবনের গল্প',
    styleTag: 'সাহিত্যিক ও ক্লাসিক',
  },
  {
    id: 'Hind Siliguri',
    nameBn: 'হিন্দ শিলিগুড়ি',
    sampleBn: 'মনের কথা, জীবনের গল্প',
    styleTag: 'কোমল ও পরিপাটি',
  },
  {
    id: 'Tiro Bangla',
    nameBn: 'তিরো বাংলা',
    sampleBn: 'মনের কথা, জীবনের গল্প',
    styleTag: 'কাব্যিক ও ছাপাখানা',
  },
];

export type BackgroundTexture =
  | 'none'
  | 'cream-paper'
  | 'soft-vintage'
  | 'dark-matte'
  | 'linen'
  | 'diary-lines';

export type TextAlignment = 'left' | 'center' | 'right';
export type VerticalAlignment = 'top' | 'center' | 'bottom';
export type BrandingPosition = 'bottom-center' | 'bottom-left' | 'bottom-right' | 'top-center';
export type BrandingSymbol = 'none' | 'heart' | 'feather' | 'star' | 'rose';
export type ExportFormat = 'png' | 'jpg';
export type ThemePreference = 'light' | 'dark' | 'system';

export type TemplateDecorationType =
  | 'minimal-rule'
  | 'cream-quill-border'
  | 'deep-red-rose-crest'
  | 'monochrome-editorial-split'
  | 'sunset-horizon-silhouette'
  | 'rose-corner-botanical'
  | 'rainy-window-panes'
  | 'lonely-streetlamp'
  | 'open-book-pages'
  | 'vintage-letter-seal'
  | 'nature-branch'
  | 'quote-card-frame'
  | 'long-editorial-kicker'
  | 'royal-corner-filigree'
  | 'night-sky-crescent'
  | 'floral-vine-frame'
  | 'life-story-split'
  | 'swiss-monochrome-grid';

export interface StickerInstance {
  id: string;
  stickerId: string; // built-in sticker id or 'custom'
  customAssetId?: string; // IndexedDB asset id if uploaded PNG/JPEG
  label: string;
  x: number; // 0..100 percentage of canvas width
  y: number; // 0..100 percentage of canvas height
  size: number; // base size in 1080px reference coordinate space
  rotation: number; // -180..180 degrees
  opacity: number; // 0.1..1
  color: string;
}

export interface PostTextContent {
  heading: string;
  body: string;
  subtitle: string;
  signature: string;
  footerNote: string;
}

export interface PostTypographySettings {
  fontFamily: FontFamilyId;
  fontSize: number; // 18..76 in 1080px reference space
  autoFit: boolean;
  bold: boolean;
  italic: boolean;
  color: string;
  accentColor: string;
  hasHighlight: boolean;
  highlightColor: string;
  align: TextAlignment;
  lineHeight: number; // 1.2..2.4
  letterSpacing: number; // 0..6 px
  paragraphSpacing: number; // 8..60 px
  verticalAlign: VerticalAlignment;
  verticalOffset: number; // -200..200 px
  maxWidthPercent: number; // 55..90
}

export interface PostBackgroundSettings {
  mode: 'solid' | 'texture' | 'image';
  color: string;
  texture: BackgroundTexture;
  imageAssetId?: string;
  imageOpacity: number; // 0.1..1
  overlayColor: string;
  overlayOpacity: number; // 0..0.85
}

export interface PostBrandingSettings {
  showBrand: boolean;
  showTagline: boolean;
  brandName: string;
  tagline: string;
  color: string;
  position: BrandingPosition;
  fontSize: number; // 18..42
  symbol: BrandingSymbol;
}

export interface PostDesignState {
  templateId: string;
  decorationType: TemplateDecorationType;
  decorationColor: string;
  decorationAccentColor: string;
  canvasSize: CanvasSizeId;
  text: PostTextContent;
  typography: PostTypographySettings;
  background: PostBackgroundSettings;
  branding: PostBrandingSettings;
  stickers: StickerInstance[];
}

export interface PostTemplate {
  id: string;
  nameBn: string;
  nameEn: string;
  collection: TemplateCollection;
  category: Exclude<TemplateCategory, 'সব'>;
  descriptionBn: string;
  isPopular?: boolean;
  state: PostDesignState;
}

export interface SavedProject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  state: PostDesignState;
  thumbnail: string;
}

export interface CustomTemplate {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, 'সব'>;
  createdAt: number;
  state: PostDesignState;
  thumbnail: string;
}

export interface StoredAsset {
  id: string;
  name: string;
  mimeType: string;
  dataUrl: string;
  width?: number;
  height?: number;
  createdAt: number;
}

export interface AppSettings {
  appName: string;
  brandName: string;
  brandTagline: string;
  defaultBgColor: string;
  defaultCanvasSize: CanvasSizeId;
  defaultExportFormat: ExportFormat;
  defaultJpgQuality: number;
  theme: ThemePreference;
  exportCounter: number;
}

export type AppTab = 'home' | 'templates' | 'designs' | 'settings';
export type AppView = AppTab | 'editor' | 'export';
