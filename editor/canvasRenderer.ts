import { getStickerById } from '@/data/stickers';
import {
  drawLiteraryBorder,
  drawLiteraryBottomScene,
  drawLiteraryMasthead,
  drawLiteraryTopBranches,
  getLiteraryZoneMetrics,
  isLiteraryDecoration,
} from '@/templates/literaryIllustrations';
import { drawTemplateDecoration } from '@/templates/templateDecorations';
import {
  BackgroundTexture,
  CANVAS_SIZES,
  ExportFormat,
  FontFamilyId,
  ImageBackgroundTransform,
  PostDesignState,
  StoredAsset,
  TextOverlayLayer,
} from '@/types/studio';
import { ensureBengaliFontsLoaded } from '@/utils/fontLoader';
import { loadImageElement } from '@/utils/imageHelpers';

export interface RenderResult {
  effectiveFontSize: number;
  wasAutoFitted: boolean;
  missingAssetWarning: boolean;
}

const imageCache = new Map<string, HTMLImageElement>();

async function getDecodedAssetImage(
  assetId: string | undefined,
  assetsMap: Map<string, StoredAsset>
): Promise<{ img: HTMLImageElement | null; missing: boolean }> {
  if (!assetId) return { img: null, missing: false };
  const cached = imageCache.get(assetId);
  if (cached) return { img: cached, missing: false };

  const asset = assetsMap.get(assetId);
  if (!asset) return { img: null, missing: true };

  try {
    const img = await loadImageElement(asset.dataUrl);
    imageCache.set(assetId, img);
    return { img, missing: false };
  } catch {
    return { img: null, missing: true };
  }
}

function splitGraphemes(str: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const SegmenterCtor = Intl.Segmenter as new (
      locale?: string,
      options?: { granularity: 'grapheme' }
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
    const segmenter = new SegmenterCtor('bn', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(str), (s) => s.segment);
  }
  return Array.from(str);
}

function wrapTextParagraphs(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  fontString: string
): Array<{ text: string; isSpacer: boolean }> {
  ctx.font = fontString;
  const rawLines = text.split('\n');
  const out: Array<{ text: string; isSpacer: boolean }> = [];

  for (const rawLine of rawLines) {
    const trimmedRight = rawLine.replace(/\s+$/g, '');
    if (trimmedRight.trim() === '') {
      out.push({ text: '', isSpacer: true });
      continue;
    }

    const words = trimmedRight.split(/(\s+)/);
    let currentLine = '';

    for (const token of words) {
      const candidate = currentLine + token;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else if (currentLine.trim() === '') {
        // Single very long token: wrap safely by Bengali grapheme clusters
        const graphemes = splitGraphemes(token);
        let chunk = '';
        for (const g of graphemes) {
          if (ctx.measureText(chunk + g).width <= maxWidth) {
            chunk += g;
          } else {
            if (chunk) out.push({ text: chunk, isSpacer: false });
            chunk = g;
          }
        }
        currentLine = chunk;
      } else {
        out.push({ text: currentLine.trimEnd(), isSpacer: false });
        currentLine = token.trimStart();
      }
    }

    if (currentLine.trim().length > 0) {
      out.push({ text: currentLine.trimEnd(), isSpacer: false });
    }
  }

  return out;
}

function drawTextureOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  texture: BackgroundTexture,
  baseColor: string
): void {
  if (texture === 'none') return;
  const s = w / 1080;
  ctx.save();

  if (texture === 'cream-paper' || texture === 'soft-vintage') {
    // Deterministic subtle paper fibers & warm vignette
    const isVintage = texture === 'soft-vintage';
    const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.85);
    vignette.addColorStop(0, 'rgba(255,255,255,0)');
    vignette.addColorStop(1, isVintage ? 'rgba(110, 82, 52, 0.16)' : 'rgba(139, 115, 94, 0.08)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = isVintage ? 'rgba(95, 72, 48, 0.06)' : 'rgba(139, 115, 94, 0.05)';
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const count = 420;
    for (let i = 0; i < count; i++) {
      const fx = rand() * w;
      const fy = rand() * h;
      const fw = (1 + rand() * 3.5) * s;
      const fh = (1 + rand() * 1.5) * s;
      ctx.fillRect(fx, fy, fw, fh);
    }
  } else if (texture === 'dark-matte') {
    const spotlight = ctx.createRadialGradient(w / 2, h * 0.42, w * 0.08, w / 2, h * 0.5, w * 0.82);
    spotlight.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
    spotlight.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    ctx.fillStyle = spotlight;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    let seed = 99;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 360; i++) {
      ctx.fillRect(rand() * w, rand() * h, 2 * s, 2 * s);
    }
  } else if (texture === 'linen') {
    ctx.strokeStyle =
      baseColor.toLowerCase() === '#171717' ? 'rgba(255,255,255,0.04)' : 'rgba(100,85,70,0.045)';
    ctx.lineWidth = 1 * s;
    const step = 14 * s;
    ctx.beginPath();
    for (let x = 0; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  } else if (texture === 'diary-lines') {
    const lineStep = 44 * s;
    ctx.strokeStyle = 'rgba(139, 115, 94, 0.16)';
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    for (let y = 140 * s; y < h - 120 * s; y += lineStep) {
      ctx.moveTo(84 * s, y);
      ctx.lineTo(w - 84 * s, y);
    }
    ctx.stroke();

    // Soft crimson margin line
    ctx.strokeStyle = 'rgba(139, 30, 36, 0.22)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(126 * s, 96 * s);
    ctx.lineTo(126 * s, h - 96 * s);
    ctx.stroke();
  }

  ctx.restore();
}

function getBrandingSymbolText(symbol: PostDesignState['branding']['symbol']): string {
  switch (symbol) {
    case 'heart':
      return '♡';
    case 'feather':
      return '❦';
    case 'star':
      return '✦';
    case 'rose':
      return '✿';
    default:
      return '';
  }
}

function drawImageOverlayBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  img: HTMLImageElement,
  transform: ImageBackgroundTransform,
  imageOpacity: number
): void {
  if (!transform.visible) return;
  const imgW = img.naturalWidth || img.width || w;
  const imgH = img.naturalHeight || img.height || h;
  const imgRatio = imgW / Math.max(1, imgH);
  const canvasRatio = w / Math.max(1, h);

  let baseW = w;
  let baseH = h;

  if (transform.fitMode === 'fit') {
    if (imgRatio > canvasRatio) {
      baseW = w;
      baseH = w / imgRatio;
    } else {
      baseH = h;
      baseW = h * imgRatio;
    }
  } else if (transform.fitMode === 'fill') {
    if (imgRatio > canvasRatio) {
      baseH = h;
      baseW = h * imgRatio;
    } else {
      baseW = w;
      baseH = w / imgRatio;
    }
  } else {
    // 'original': preserve natural aspect ratio relative to 1080px target canvas width
    const s = w / 1080;
    baseW = imgW * s;
    baseH = imgH * s;
    // If huge photo exceeds canvas significantly, cap initial 1x scale gently without distortion
    if (imgW > 1080) {
      const capScale = 1080 / imgW;
      baseW = imgW * capScale * s;
      baseH = imgH * capScale * s;
    }
  }

  const zoom = Math.max(0.25, Math.min(3, transform.zoom || 1));
  const drawW = baseW * zoom;
  const drawH = baseH * zoom;
  const cx = w / 2 + ((transform.offsetX || 0) / 100) * w;
  const cy = h / 2 + ((transform.offsetY || 0) / 100) * h;

  ctx.save();
  ctx.globalAlpha = Math.max(0.05, Math.min(1, imageOpacity));
  ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  ctx.restore();
}

function drawTextOverlayLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layer: TextOverlayLayer,
  s: number
): void {
  if (!layer.visible || !layer.text.trim()) return;

  const cx = (layer.x / 100) * w;
  const cy = (layer.y / 100) * h;
  const boxW = Math.max(120 * s, (layer.widthPct / 100) * w);
  const minBoxH = Math.max(44 * s, (layer.heightPct / 100) * h);
  const padX = layer.hasBackground ? layer.backgroundPadding * s : 8 * s;
  const padY = layer.hasBackground ? layer.backgroundPadding * 0.72 * s : 4 * s;
  const maxTextWidth = Math.max(60 * s, boxW - padX * 2);

  const fontPx = Math.max(12, layer.fontSize) * s;
  const lineStep = fontPx * Math.max(1.05, layer.lineHeight);
  const fontStyle = layer.italic ? 'italic' : 'normal';
  const fontCSS = `"${layer.fontFamily}", "Noto Sans Bengali", "Hind Siliguri", sans-serif`;
  const fontStr = `${fontStyle} ${layer.fontWeight} ${fontPx}px ${fontCSS}`;

  const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ('letterSpacing' in ctxWithSpacing) {
    ctxWithSpacing.letterSpacing = layer.letterSpacing > 0 ? `${layer.letterSpacing * s}px` : '0px';
  }

  const lines = wrapTextParagraphs(ctx, layer.text, maxTextWidth, fontStr);
  let totalTextH = 0;
  for (const line of lines) {
    totalTextH += line.isSpacer ? lineStep * 0.55 : lineStep;
  }

  const boxH = Math.max(minBoxH, totalTextH + padY * 2);

  ctx.save();
  ctx.translate(cx, cy);
  if (layer.rotation) {
    ctx.rotate((layer.rotation * Math.PI) / 180);
  }
  ctx.globalAlpha = Math.max(0.05, Math.min(1, layer.opacity));

  // Optional background box behind text
  if (layer.hasBackground) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.02, Math.min(1, layer.opacity * layer.backgroundOpacity));
    ctx.fillStyle = layer.backgroundColor || '#F5F1EB';
    ctx.beginPath();
    ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, Math.max(0, layer.backgroundRadius) * s);
    ctx.fill();
    ctx.restore();
  }

  // Render text block vertically centered inside box
  ctx.font = fontStr;
  ctx.textAlign = layer.align;
  ctx.textBaseline = 'top';

  const anchorX =
    layer.align === 'left'
      ? -boxW / 2 + padX
      : layer.align === 'right'
        ? boxW / 2 - padX
        : 0;
  let cursorY = -totalTextH / 2;

  for (const line of lines) {
    if (line.isSpacer) {
      cursorY += lineStep * 0.55;
      continue;
    }

    if (layer.hasOutline && layer.outlineWidth > 0) {
      ctx.save();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.strokeStyle = layer.outlineColor || '#FFFFFF';
      ctx.lineWidth = layer.outlineWidth * s;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeText(line.text, anchorX, cursorY);
      ctx.restore();
    }

    ctx.save();
    if (layer.hasShadow) {
      ctx.shadowColor = layer.shadowColor || 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = Math.max(0, layer.shadowBlur) * s;
      ctx.shadowOffsetX = layer.shadowOffsetX * s;
      ctx.shadowOffsetY = layer.shadowOffsetY * s;
    }
    ctx.fillStyle = layer.color || '#171717';
    ctx.fillText(line.text, anchorX, cursorY);
    ctx.restore();

    cursorY += lineStep;
  }

  ctx.restore();

  if ('letterSpacing' in ctxWithSpacing) {
    ctxWithSpacing.letterSpacing = '0px';
  }
}

export async function renderPostToCanvas(
  canvas: HTMLCanvasElement,
  state: PostDesignState,
  assetsMap: Map<string, StoredAsset>,
  targetWidth?: number
): Promise<RenderResult> {
  const spec = CANVAS_SIZES[state.canvasSize] || CANVAS_SIZES.square;
  const w = targetWidth || spec.width;
  const h = Math.round((spec.height / spec.width) * w);
  const s = w / 1080;

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      effectiveFontSize: state.typography.fontSize,
      wasAutoFitted: false,
      missingAssetWarning: false,
    };
  }

  const overlayFonts: FontFamilyId[] = state.imageOverlay?.enabled
    ? state.imageOverlay.layers.map((l) => l.fontFamily)
    : [];
  await ensureBengaliFontsLoaded([state.typography.fontFamily, ...overlayFonts]);

  let missingAssetWarning = false;

  // 1. Base solid background fill (always covers full canvas)
  ctx.fillStyle = state.background.color || '#F5F1EB';
  ctx.fillRect(0, 0, w, h);

  // 2. Texture layer
  if (state.background.mode === 'texture' || state.background.texture !== 'none') {
    drawTextureOverlay(ctx, w, h, state.background.texture, state.background.color);
  }

  // 3. Optional uploaded background image + overlay
  if (state.background.mode === 'image' && state.background.imageAssetId) {
    const { img, missing } = await getDecodedAssetImage(state.background.imageAssetId, assetsMap);
    if (missing) missingAssetWarning = true;
    if (img) {
      if (state.imageOverlay?.enabled) {
        drawImageOverlayBackground(
          ctx,
          w,
          h,
          img,
          state.imageOverlay.bgTransform,
          state.background.imageOpacity
        );
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0.05, Math.min(1, state.background.imageOpacity));
        const imgRatio = img.width / img.height;
        const canvasRatio = w / h;
        let drawW = w;
        let drawH = h;
        let drawX = 0;
        let drawY = 0;
        if (imgRatio > canvasRatio) {
          drawH = h;
          drawW = h * imgRatio;
          drawX = (w - drawW) / 2;
        } else {
          drawW = w;
          drawH = w / imgRatio;
          drawY = (h - drawH) / 2;
        }
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        ctx.restore();
      }
    }
  }

  if (state.background.overlayOpacity > 0) {
    ctx.save();
    ctx.fillStyle = state.background.overlayColor || '#000000';
    ctx.globalAlpha = Math.max(0, Math.min(0.9, state.background.overlayOpacity));
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const isImageOverlayMode = !!state.imageOverlay?.enabled;

  // 4. Template architectural decoration OR 6-Layer Literary Illustrated Composition
  const isLiterary =
    isLiteraryDecoration(state.decorationType) && (state.literaryLayers?.enabled ?? true);
  const literaryLayers = state.literaryLayers ?? {
    enabled: isLiterary,
    showBorder: true,
    showTopBranches: true,
    showBottomScene: true,
    showMasthead: true,
    borderColor: state.decorationColor || '#8B1E24',
  };
  const literaryMetrics = isLiterary ? getLiteraryZoneMetrics(w, h, literaryLayers) : null;

  if (!isImageOverlayMode) {
    if (isLiterary && literaryMetrics) {
      if (literaryLayers.showBottomScene) {
        drawLiteraryBottomScene(
          ctx,
          literaryMetrics,
          state.decorationType,
          state.background.color || '#F5F1EB'
        );
      }
      if (literaryLayers.showTopBranches) {
        drawLiteraryTopBranches(ctx, w, h);
      }
      if (literaryLayers.showBorder) {
        drawLiteraryBorder(
          ctx,
          w,
          h,
          literaryLayers.borderColor || state.decorationColor || '#8B1E24'
        );
      }
      if (literaryLayers.showMasthead) {
        drawLiteraryMasthead(
          ctx,
          w,
          state.branding,
          state.typography.fontFamily,
          state.typography.accentColor || '#8B1E24'
        );
      }
    } else {
      drawTemplateDecoration(
        ctx,
        w,
        h,
        state.decorationType,
        state.decorationColor,
        state.decorationAccentColor
      );
    }
  }

  // 5. User Stickers (behind text or floating layer)
  const shouldDrawStickers = isImageOverlayMode
    ? state.imageOverlay?.decorationsVisible !== false
    : true;
  for (const st of shouldDrawStickers ? state.stickers : []) {
    const cx = (st.x / 100) * w;
    const cy = (st.y / 100) * h;
    const targetPx = st.size * s;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((st.rotation * Math.PI) / 180);
    ctx.globalAlpha = Math.max(0.05, Math.min(1, st.opacity));

    if (st.stickerId === 'custom' && st.customAssetId) {
      const { img, missing } = await getDecodedAssetImage(st.customAssetId, assetsMap);
      if (missing) missingAssetWarning = true;
      if (img) {
        const aspect = img.width / img.height || 1;
        const dw = aspect >= 1 ? targetPx : targetPx * aspect;
        const dh = aspect >= 1 ? targetPx / aspect : targetPx;
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      }
    } else {
      const def = getStickerById(st.stickerId);
      if (def) {
        const scale100 = targetPx / 100;
        ctx.translate(-targetPx / 2, -targetPx / 2);
        ctx.scale(scale100, scale100);
        for (const p of def.paths) {
          const path = new Path2D(p.d);
          ctx.save();
          ctx.globalAlpha = Math.max(0.05, Math.min(1, st.opacity * (p.opacity ?? 1)));
          if (p.mode === 'fill') {
            ctx.fillStyle = st.color || def.defaultColor;
            ctx.fill(path);
          } else {
            ctx.strokeStyle = st.color || def.defaultColor;
            ctx.lineWidth = p.strokeWidth || 4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke(path);
          }
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  // 5b. Multi-Layer Image Overlay Mode Text Rendering
  if (isImageOverlayMode && state.imageOverlay) {
    for (const layer of state.imageOverlay.layers) {
      drawTextOverlayLayer(ctx, w, h, layer, s);
    }
    return {
      effectiveFontSize: state.typography.fontSize,
      wasAutoFitted: false,
      missingAssetWarning,
    };
  }

  // 6. Typography Layout & Auto-Fit Computation
  const typo = state.typography;
  const maxWidthPx = Math.min(w - 136 * s, Math.max(420 * s, (typo.maxWidthPercent / 100) * w));
  const topBrandClearance =
    state.branding.showBrand && state.branding.position === 'top-center' ? 140 * s : 112 * s;
  const bottomBrandClearance =
    state.branding.showBrand && state.branding.position !== 'top-center'
      ? (state.branding.showTagline ? 175 : 138) * s
      : 108 * s;

  const extraTopForSplit = state.decorationType === 'life-story-split' ? h * 0.25 + 32 * s : 0;
  const safeTop = literaryMetrics ? literaryMetrics.safeTop : Math.max(topBrandClearance, extraTopForSplit);
  const safeBottom = literaryMetrics ? literaryMetrics.safeBottom : h - bottomBrandClearance;
  const availableHeight = Math.max(220 * s, safeBottom - safeTop);

  // Set letter spacing safely if supported and non-zero
  const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ('letterSpacing' in ctxWithSpacing) {
    ctxWithSpacing.letterSpacing = typo.letterSpacing > 0 ? `${typo.letterSpacing * s}px` : '0px';
  }

  const fontWeight = typo.bold ? '700' : '400';
  const fontStyle = typo.italic ? 'italic' : 'normal';
  const fontFamilyCSS = `"${typo.fontFamily}", "Noto Sans Bengali", "Hind Siliguri", sans-serif`;

  interface MeasuredLayout {
    bodySize: number;
    headingSize: number;
    subtitleSize: number;
    signatureSize: number;
    footerNoteSize: number;
    headingLines: Array<{ text: string; isSpacer: boolean }>;
    subtitleLines: Array<{ text: string; isSpacer: boolean }>;
    bodyLines: Array<{ text: string; isSpacer: boolean }>;
    signatureLines: Array<{ text: string; isSpacer: boolean }>;
    footerNoteLines: Array<{ text: string; isSpacer: boolean }>;
    totalHeight: number;
  }

  const measureAtSize = (baseBodySize: number): MeasuredLayout => {
    const bodySize = baseBodySize * s;
    const headingSize = Math.round(baseBodySize * 1.26) * s;
    const subtitleSize = Math.round(baseBodySize * 0.72) * s;
    const signatureSize = Math.round(baseBodySize * 0.8) * s;
    const footerNoteSize = Math.round(baseBodySize * 0.65) * s;

    const headingText = state.text.heading.trim();
    const subtitleText = state.text.subtitle.trim();
    const bodyText = state.text.body;
    const signatureText = state.text.signature.trim();
    const footerNoteText = state.text.footerNote.trim();

    const headingLines = headingText
      ? wrapTextParagraphs(ctx, headingText, maxWidthPx, `700 ${headingSize}px ${fontFamilyCSS}`)
      : [];
    const subtitleLines = subtitleText
      ? wrapTextParagraphs(
          ctx,
          subtitleText,
          maxWidthPx,
          `${fontStyle} 400 ${subtitleSize}px ${fontFamilyCSS}`
        )
      : [];
    const bodyLines = bodyText.trim()
      ? wrapTextParagraphs(
          ctx,
          bodyText,
          maxWidthPx,
          `${fontStyle} ${fontWeight} ${bodySize}px ${fontFamilyCSS}`
        )
      : [];
    const signatureLines = signatureText
      ? wrapTextParagraphs(
          ctx,
          signatureText,
          maxWidthPx,
          `italic 400 ${signatureSize}px ${fontFamilyCSS}`
        )
      : [];
    const footerNoteLines = footerNoteText
      ? wrapTextParagraphs(
          ctx,
          footerNoteText,
          maxWidthPx,
          `400 ${footerNoteSize}px ${fontFamilyCSS}`
        )
      : [];

    const pGap = typo.paragraphSpacing * s * (baseBodySize / typo.fontSize);
    let totalHeight = 0;

    if (headingLines.length) {
      totalHeight += headingLines.length * (headingSize * 1.32);
      if (subtitleLines.length || bodyLines.length) totalHeight += pGap * 0.85;
    }
    if (subtitleLines.length) {
      totalHeight += subtitleLines.length * (subtitleSize * 1.4);
      if (bodyLines.length) totalHeight += pGap * 0.85;
    }
    if (bodyLines.length) {
      for (const l of bodyLines) {
        totalHeight += l.isSpacer ? pGap * 0.95 : bodySize * typo.lineHeight;
      }
      if (signatureLines.length || footerNoteLines.length) totalHeight += pGap * 0.95;
    }
    if (signatureLines.length) {
      totalHeight += signatureLines.length * (signatureSize * 1.45);
      if (footerNoteLines.length) totalHeight += pGap * 0.5;
    }
    if (footerNoteLines.length) {
      totalHeight += footerNoteLines.length * (footerNoteSize * 1.4);
    }

    return {
      bodySize,
      headingSize,
      subtitleSize,
      signatureSize,
      footerNoteSize,
      headingLines,
      subtitleLines,
      bodyLines,
      signatureLines,
      footerNoteLines,
      totalHeight,
    };
  };

  let chosenBaseSize = typo.fontSize;
  let layout = measureAtSize(chosenBaseSize);
  let wasAutoFitted = false;

  const minAutoFitSize = isLiterary ? 14 : 18;
  if (typo.autoFit) {
    while (layout.totalHeight > availableHeight && chosenBaseSize > minAutoFitSize) {
      chosenBaseSize = Math.max(minAutoFitSize, chosenBaseSize - 2);
      layout = measureAtSize(chosenBaseSize);
      wasAutoFitted = true;
    }
  }

  // Vertical positioning within safe bounds
  const blockLeft = (w - maxWidthPx) / 2;
  const anchorX =
    typo.align === 'left'
      ? blockLeft
      : typo.align === 'right'
        ? blockLeft + maxWidthPx
        : w / 2;

  let startY = safeTop;
  if (typo.verticalAlign === 'center') {
    startY = safeTop + Math.max(0, (availableHeight - layout.totalHeight) / 2);
  } else if (typo.verticalAlign === 'bottom') {
    startY = Math.max(safeTop, safeBottom - layout.totalHeight);
  }
  startY += typo.verticalOffset * s;
  // Clamp to guarantee text never clips top or bottom safe margins
  startY = Math.max(safeTop, Math.min(safeBottom - Math.min(layout.totalHeight, availableHeight), startY));

  ctx.textAlign = typo.align;
  ctx.textBaseline = 'top';

  let cursorY = startY;
  const pGap = typo.paragraphSpacing * s * (chosenBaseSize / typo.fontSize);

  const drawLines = (
    lines: Array<{ text: string; isSpacer: boolean }>,
    fontStr: string,
    lineStep: number,
    color: string,
    drawHighlight = false,
    fontPx = layout.bodySize
  ) => {
    ctx.font = fontStr;
    for (const line of lines) {
      if (line.isSpacer) {
        cursorY += pGap * 0.95;
        continue;
      }
      if (cursorY + fontPx > safeBottom + (isLiterary ? 0 : 16 * s)) break; // safety guard

      if (drawHighlight && line.text.trim()) {
        const metrics = ctx.measureText(line.text);
        const padX = 14 * s;
        const padY = 5 * s;
        let rectX = anchorX - metrics.width / 2 - padX;
        if (typo.align === 'left') rectX = anchorX - padX;
        if (typo.align === 'right') rectX = anchorX - metrics.width - padX;

        ctx.save();
        ctx.fillStyle = typo.highlightColor || '#8B1E24';
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.roundRect(rectX, cursorY - padY * 0.5, metrics.width + padX * 2, fontPx * 1.2 + padY, 8 * s);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = color;
      ctx.fillText(line.text, anchorX, cursorY);
      cursorY += lineStep;
    }
  };

  if (layout.headingLines.length) {
    drawLines(
      layout.headingLines,
      `700 ${layout.headingSize}px ${fontFamilyCSS}`,
      layout.headingSize * 1.32,
      typo.accentColor || typo.color,
      false,
      layout.headingSize
    );
    if (layout.subtitleLines.length || layout.bodyLines.length) {
      cursorY += pGap * 0.85;
    }
  }

  if (layout.subtitleLines.length) {
    drawLines(
      layout.subtitleLines,
      `${fontStyle} 400 ${layout.subtitleSize}px ${fontFamilyCSS}`,
      layout.subtitleSize * 1.4,
      typo.accentColor || typo.color,
      false,
      layout.subtitleSize
    );
    if (layout.bodyLines.length) {
      cursorY += pGap * 0.85;
    }
  }

  if (layout.bodyLines.length) {
    drawLines(
      layout.bodyLines,
      `${fontStyle} ${fontWeight} ${layout.bodySize}px ${fontFamilyCSS}`,
      layout.bodySize * typo.lineHeight,
      typo.color,
      typo.hasHighlight,
      layout.bodySize
    );
    if (layout.signatureLines.length || layout.footerNoteLines.length) {
      cursorY += pGap * 0.95;
    }
  }

  if (layout.signatureLines.length) {
    drawLines(
      layout.signatureLines,
      `italic 400 ${layout.signatureSize}px ${fontFamilyCSS}`,
      layout.signatureSize * 1.45,
      typo.accentColor || typo.color,
      false,
      layout.signatureSize
    );
    if (layout.footerNoteLines.length) {
      cursorY += pGap * 0.5;
    }
  }

  if (layout.footerNoteLines.length) {
    drawLines(
      layout.footerNoteLines,
      `400 ${layout.footerNoteSize}px ${fontFamilyCSS}`,
      layout.footerNoteSize * 1.4,
      typo.color,
      false,
      layout.footerNoteSize
    );
  }

  // 7. Brand Footer (skip when literary masthead or bottom scenery owns the top/bottom zones)
  const suppressBottomBranding =
    isLiterary && (literaryLayers.showMasthead || literaryLayers.showBottomScene);
  if (!suppressBottomBranding && (state.branding.showBrand || state.branding.showTagline)) {
    if ('letterSpacing' in ctxWithSpacing) {
      ctxWithSpacing.letterSpacing = '0px';
    }
    const b = state.branding;
    const bFontPx = b.fontSize * s;
    const tFontPx = Math.max(15, b.fontSize * 0.72) * s;
    const sym = getBrandingSymbolText(b.symbol);
    const brandLine = b.showBrand
      ? `— ${b.brandName}${sym ? ` ${sym}` : ''}`
      : '';

    let bx = w / 2;
    let bAlign: CanvasTextAlign = 'center';
    if (b.position === 'bottom-left') {
      bx = 82 * s;
      bAlign = 'left';
    } else if (b.position === 'bottom-right') {
      bx = w - 82 * s;
      bAlign = 'right';
    }

    const by =
      b.position === 'top-center'
        ? 66 * s
        : h - (b.showTagline && b.tagline.trim() ? 120 : 86) * s;

    ctx.save();
    ctx.fillStyle = b.color || '#8B735E';
    ctx.textAlign = bAlign;
    ctx.textBaseline = 'top';

    if (brandLine) {
      ctx.font = `600 ${bFontPx}px ${fontFamilyCSS}`;
      ctx.fillText(brandLine, bx, by);
    }

    if (b.showTagline && b.tagline.trim()) {
      ctx.globalAlpha = 0.82;
      ctx.font = `400 ${tFontPx}px ${fontFamilyCSS}`;
      ctx.fillText(b.tagline.trim(), bx, by + (brandLine ? bFontPx * 1.38 : 0));
    }
    ctx.restore();
  }

  return {
    effectiveFontSize: chosenBaseSize,
    wasAutoFitted,
    missingAssetWarning,
  };
}

export async function exportCanvasToBlob(
  state: PostDesignState,
  format: ExportFormat,
  jpgQuality: number,
  assetsMap: Map<string, StoredAsset>
): Promise<{ blob: Blob; dataUrl: string; width: number; height: number; renderResult: RenderResult }> {
  const spec = CANVAS_SIZES[state.canvasSize] || CANVAS_SIZES.square;
  const offscreen = document.createElement('canvas');
  const renderResult = await renderPostToCanvas(offscreen, state, assetsMap, spec.width);

  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpg' ? Math.max(0.5, Math.min(1, jpgQuality)) : undefined;

  const blob = await new Promise<Blob>((resolve, reject) => {
    offscreen.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('ছবি তৈরি করতে সমস্যা হয়েছে।'));
      },
      mime,
      quality
    );
  });

  const dataUrl = offscreen.toDataURL(mime, quality);
  return {
    blob,
    dataUrl,
    width: spec.width,
    height: spec.height,
    renderResult,
  };
}

export async function generateThumbnailDataUrl(
  state: PostDesignState,
  assetsMap: Map<string, StoredAsset>
): Promise<string> {
  const offscreen = document.createElement('canvas');
  await renderPostToCanvas(offscreen, state, assetsMap, 360);
  return offscreen.toDataURL('image/jpeg', 0.82);
}
