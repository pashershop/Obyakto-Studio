import {
  CanvasSizeId,
  PostDesignState,
  StoredAsset,
  TextLayerRole,
  TextOverlayLayer,
} from '@/types/studio';

export const TEXT_ROLE_LABELS: Record<TextLayerRole, string> = {
  heading: 'মূল শিরোনাম',
  body: 'মূল লেখা',
  subtitle: 'উপ-শিরোনাম',
  signature: 'স্বাক্ষর',
  footer: 'ফুটার',
};

export interface TextPositionPreset {
  id: 'top' | 'top-center' | 'center' | 'bottom-center' | 'custom';
  labelBn: string;
  x: number;
  y: number;
}

export const TEXT_POSITION_PRESETS: TextPositionPreset[] = [
  { id: 'top', labelBn: 'উপরে', x: 50, y: 17 },
  { id: 'top-center', labelBn: 'উপরে মাঝে', x: 50, y: 31 },
  { id: 'center', labelBn: 'মাঝে', x: 50, y: 50 },
  { id: 'bottom-center', labelBn: 'নিচে মাঝে', x: 50, y: 80 },
  { id: 'custom', labelBn: 'কাস্টম', x: 50, y: 50 },
];

export function nextOverlayLayerId(): string {
  return `txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createTextOverlayLayer(
  role: TextLayerRole,
  existingLayers: TextOverlayLayer[],
  brandName = 'অব্যক্ত উপাখ্যান'
): TextOverlayLayer {
  const count = existingLayers.filter((l) => l.role === role).length + 1;
  const label = count > 1 ? `${TEXT_ROLE_LABELS[role]} ${count}` : TEXT_ROLE_LABELS[role];
  const base: Omit<TextOverlayLayer, 'id' | 'role' | 'nameBn' | 'text' | 'x' | 'y' | 'widthPct' | 'heightPct' | 'fontSize' | 'fontWeight'> = {
    rotation: 0,
    visible: true,
    locked: false,
    fontFamily: 'Noto Sans Bengali',
    italic: false,
    color: '#171717',
    align: 'center',
    lineHeight: 1.55,
    letterSpacing: 0,
    opacity: 1,
    hasBackground: false,
    backgroundColor: '#F5F1EB',
    backgroundOpacity: 0.78,
    backgroundPadding: 18,
    backgroundRadius: 14,
    hasOutline: false,
    outlineColor: '#FFFFFF',
    outlineWidth: 4,
    hasShadow: false,
    shadowColor: 'rgba(0,0,0,0.45)',
    shadowBlur: 10,
    shadowOffsetX: 0,
    shadowOffsetY: 3,
  };

  switch (role) {
    case 'heading':
      return {
        ...base,
        id: nextOverlayLayerId(),
        role,
        nameBn: label,
        text: 'মনের অব্যক্ত কথা',
        x: 50,
        y: 26,
        widthPct: 80,
        heightPct: 12,
        fontSize: 44,
        fontWeight: '700',
      };
    case 'subtitle':
      return {
        ...base,
        id: nextOverlayLayerId(),
        role,
        nameBn: label,
        text: 'ছোট্ট একটি অনুভূতি',
        x: 50,
        y: 38,
        widthPct: 74,
        heightPct: 9,
        fontSize: 28,
        fontWeight: '600',
      };
    case 'signature':
      return {
        ...base,
        id: nextOverlayLayerId(),
        role,
        nameBn: label,
        text: `— ${brandName}`,
        x: 50,
        y: 78,
        widthPct: 68,
        heightPct: 9,
        fontSize: 26,
        fontWeight: '600',
        italic: true,
      };
    case 'footer':
      return {
        ...base,
        id: nextOverlayLayerId(),
        role,
        nameBn: label,
        text: 'মনের কথা, জীবনের গল্প',
        x: 50,
        y: 88,
        widthPct: 76,
        heightPct: 8,
        fontSize: 22,
        fontWeight: '500',
      };
    case 'body':
    default:
      return {
        ...base,
        id: nextOverlayLayerId(),
        role: 'body',
        nameBn: label,
        text: 'এখানে আপনার বাংলা লেখা,\nকবিতা বা অনুভূতি লিখুন...',
        x: 50,
        y: 50,
        widthPct: 82,
        heightPct: 24,
        fontSize: 34,
        fontWeight: '400',
      };
  }
}

export function inferBestCanvasSizeForImage(width?: number, height?: number): CanvasSizeId {
  if (!width || !height) return 'portrait';
  const ratio = height / width;
  if (ratio >= 1.5) return 'story';
  if (ratio >= 1.12) return 'portrait';
  return 'square';
}

export function createDefaultImageOverlayState(
  asset: StoredAsset,
  brandName = 'অব্যক্ত উপাখ্যান',
  preferredCanvasSize?: CanvasSizeId
): PostDesignState {
  const canvasSize = preferredCanvasSize || inferBestCanvasSizeForImage(asset.width, asset.height);
  const bodyLayer = createTextOverlayLayer('body', [], brandName);
  bodyLayer.y = 48;

  const sigLayer = createTextOverlayLayer('signature', [bodyLayer], brandName);
  sigLayer.y = 82;

  return {
    templateId: `img-overlay-${asset.id}`,
    decorationType: 'minimal-rule',
    decorationColor: '#171717',
    decorationAccentColor: '#8B1E24',
    canvasSize,
    text: {
      heading: '',
      body: bodyLayer.text,
      subtitle: '',
      signature: sigLayer.text,
      footerNote: '',
    },
    typography: {
      fontFamily: 'Noto Sans Bengali',
      fontSize: 34,
      autoFit: false,
      bold: false,
      italic: false,
      color: '#171717',
      accentColor: '#8B1E24',
      hasHighlight: false,
      highlightColor: '#8B1E24',
      align: 'center',
      lineHeight: 1.55,
      letterSpacing: 0,
      paragraphSpacing: 20,
      verticalAlign: 'center',
      verticalOffset: 0,
      maxWidthPercent: 82,
    },
    background: {
      mode: 'image',
      color: '#F5F1EB',
      texture: 'none',
      imageAssetId: asset.id,
      imageOpacity: 1,
      overlayColor: '#000000',
      overlayOpacity: 0,
    },
    branding: {
      showBrand: false,
      showTagline: false,
      brandName,
      tagline: 'মনের কথা, জীবনের গল্প',
      color: '#171717',
      position: 'bottom-center',
      fontSize: 24,
      symbol: 'none',
    },
    stickers: [],
    imageOverlay: {
      enabled: true,
      bgTransform: {
        fitMode: 'fit',
        zoom: 1,
        offsetX: 0,
        offsetY: 0,
        locked: true,
        visible: true,
      },
      layers: [bodyLayer, sigLayer],
      decorationsVisible: true,
      decorationsLocked: false,
    },
  };
}

export interface OverlapWarning {
  layerId: string;
  message: string;
}

export function detectLayerOverlaps(state: PostDesignState): OverlapWarning[] {
  const overlay = state.imageOverlay;
  if (!overlay?.enabled) return [];

  const warnings: OverlapWarning[] = [];
  const visibleLayers = overlay.layers.filter((l) => l.visible && l.text.trim().length > 0);

  for (const l of visibleLayers) {
    const left = l.x - l.widthPct / 2;
    const right = l.x + l.widthPct / 2;
    const top = l.y - l.heightPct / 2;
    const bottom = l.y + l.heightPct / 2;

    if (left < 4.5 || right > 95.5 || top < 5 || bottom > 95) {
      warnings.push({
        layerId: l.id,
        message: `"${l.nameBn}" নিরাপদ সীমানার বাইরে চলে গেছে — এক্সপোর্টে কেটে যেতে পারে।`,
      });
      continue;
    }

    if (top < 11 || bottom > 89) {
      warnings.push({
        layerId: l.id,
        message: `"${l.nameBn}" উপরের বা নিচের প্রান্তের অলংকরণ অংশের খুব কাছাকাছি।`,
      });
    }
  }

  // Pairwise overlap check between visible text layers
  for (let i = 0; i < visibleLayers.length; i++) {
    for (let j = i + 1; j < visibleLayers.length; j++) {
      const a = visibleLayers[i];
      const b = visibleLayers[j];
      const overlapX = Math.abs(a.x - b.x) < (a.widthPct + b.widthPct) / 2 - 4;
      const overlapY = Math.abs(a.y - b.y) < (a.heightPct + b.heightPct) / 2 - 2;
      if (overlapX && overlapY) {
        warnings.push({
          layerId: b.id,
          message: `"${a.nameBn}" এবং "${b.nameBn}" একে অপরের ওপর চেপে যাচ্ছে।`,
        });
      }
    }
  }

  // Sticker overlap check
  if (overlay.decorationsVisible && state.stickers.length > 0) {
    for (const l of visibleLayers) {
      for (const st of state.stickers) {
        const stHalf = Math.max(4, ((st.size / 1080) * 100) / 2);
        const overlapX = Math.abs(l.x - st.x) < l.widthPct / 2 + stHalf - 3;
        const overlapY = Math.abs(l.y - st.y) < l.heightPct / 2 + stHalf - 3;
        if (overlapX && overlapY) {
          warnings.push({
            layerId: l.id,
            message: `"${l.nameBn}" একটি স্টিকার বা অলংকরণের ওপর পড়েছে।`,
          });
          break;
        }
      }
    }
  }

  return warnings;
}

export function matchPositionPreset(layer: TextOverlayLayer): TextPositionPreset['id'] {
  for (const preset of TEXT_POSITION_PRESETS) {
    if (preset.id === 'custom') continue;
    if (Math.abs(layer.x - preset.x) <= 2 && Math.abs(layer.y - preset.y) <= 2) {
      return preset.id;
    }
  }
  return 'custom';
}
