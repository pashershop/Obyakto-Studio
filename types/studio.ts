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
  | 'চিত্রিত প্রিমিয়াম'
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
  'চিত্রিত প্রিমিয়াম',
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

export type TemplateCollection = 'classic' | 'color' | 'illustrated';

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
  | 'swiss-monochrome-grid'
  | 'lit-01-nishongo-bikel'
  | 'lit-02-shesh-chithi'
  | 'lit-03-brishtibheja-smriti'
  | 'lit-04-chander-opekkha'
  | 'lit-05-ostogami-golpo'
  | 'lit-06-oprokashito-odhyay'
  | 'lit-07-harano-manush'
  | 'lit-08-mayar-shohor'
  | 'lit-09-shesh-bikeler-alo'
  | 'lit-10-obhimaner-janala'
  | 'lit-11-smritir-bagan'
  | 'lit-12-opekkhar-prohor'
  | 'lit-13-nirob-rat'
  | 'lit-14-oshomapto-bhalobasha'
  | 'lit-15-jiboner-golpo';

export interface LiteraryLayerSettings {
  enabled: boolean;
  showBorder: boolean;
  showTopBranches: boolean;
  showBottomScene: boolean;
  showMasthead: boolean;
  borderColor: string;
}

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

export type TextLayerRole = 'heading' | 'body' | 'subtitle' | 'signature' | 'footer';
export type BackgroundFitMode = 'fit' | 'fill' | 'original';

export interface ImageBackgroundTransform {
  fitMode: BackgroundFitMode;
  zoom: number; // 0.5..2.5
  offsetX: number; // -50..50 %
  offsetY: number; // -50..50 %
  locked: boolean; // true by default
  visible: boolean;
}

export interface TextOverlayLayer {
  id: string;
  role: TextLayerRole;
  nameBn: string;
  text: string;
  x: number; // center X % (0..100)
  y: number; // center Y % (0..100)
  widthPct: number; // box width % (20..94)
  heightPct: number; // box height % (8..85)
  rotation: number; // -180..180 degrees
  visible: boolean;
  locked: boolean;

  fontFamily: FontFamilyId;
  fontSize: number; // 14..120 in 1080px reference coordinate space
  fontWeight: '400' | '500' | '600' | '700';
  italic: boolean;
  color: string;
  align: TextAlignment;
  lineHeight: number; // 1.1..2.6
  letterSpacing: number; // 0..10 px
  opacity: number; // 0.1..1

  hasBackground: boolean;
  backgroundColor: string;
  backgroundOpacity: number; // 0.05..1
  backgroundPadding: number; // 8..40 px
  backgroundRadius: number; // 0..36 px

  hasOutline: boolean;
  outlineColor: string;
  outlineWidth: number; // 1..12 px

  hasShadow: boolean;
  shadowColor: string;
  shadowBlur: number; // 0..30 px
  shadowOffsetX: number; // -16..16 px
  shadowOffsetY: number; // -16..16 px
}

export interface ImageOverlayConfig {
  enabled: boolean;
  bgTransform: ImageBackgroundTransform;
  layers: TextOverlayLayer[];
  decorationsVisible: boolean;
  decorationsLocked: boolean;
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
  literaryLayers?: LiteraryLayerSettings;
  imageOverlay?: ImageOverlayConfig;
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
  fileSize?: number;
  kind?: 'template' | 'background' | 'sticker';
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

export type AppTab = 'home' | 'templates' | 'my-templates' | 'designs' | 'settings';
export type AppView = AppTab | 'editor' | 'image-editor' | 'export';
