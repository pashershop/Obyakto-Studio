'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookmarkPlus,
  Copy,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Italic,
  Layers,
  Lock,
  Maximize2,
  Minimize2,
  Move,
  Palette,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  ShieldCheck,
  Sticker,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ImageOverlayPreview } from '@/components/ImageOverlayPreview';
import { TEXT_COLOR_PRESETS } from '@/data/palettes';
import { BUILT_IN_STICKERS } from '@/data/stickers';
import { RenderResult } from '@/editor/canvasRenderer';
import {
  createTextOverlayLayer,
  detectLayerOverlaps,
  matchPositionPreset,
  nextOverlayLayerId,
  TEXT_POSITION_PRESETS,
  TEXT_ROLE_LABELS,
} from '@/editor/imageOverlayHelpers';
import {
  BackgroundFitMode,
  BENGALI_FONTS,
  CANVAS_SIZES,
  CanvasSizeId,
  FontFamilyId,
  ImageBackgroundTransform,
  ImageOverlayConfig,
  PostDesignState,
  StickerInstance,
  StoredAsset,
  TEMPLATE_CATEGORIES,
  TemplateCategory,
  TextLayerRole,
  TextOverlayLayer,
} from '@/types/studio';
import { optimizeUploadedImage } from '@/utils/imageHelpers';

function makeStickerInstanceId(): string {
  return `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

interface ImageOverlayEditorViewProps {
  projectName: string;
  onChangeProjectName: (name: string) => void;
  state: PostDesignState;
  onChangeState: (next: PostDesignState, pushHistory?: boolean) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  assetsMap: Map<string, StoredAsset>;
  templateAssets: StoredAsset[];
  onUploadAsset: (asset: StoredAsset) => Promise<void>;
  onSaveProject: () => Promise<void>;
  onSaveAsTemplate: (name: string, category: Exclude<TemplateCategory, 'সব'>) => Promise<void>;
  onGoExport: () => void;
  onBack: () => void;
  onShowToast: (msg: string, isError?: boolean) => void;
}

type OverlayEditorTab = 'text' | 'style' | 'position' | 'layers' | 'background';

export const ImageOverlayEditorView: React.FC<ImageOverlayEditorViewProps> = ({
  projectName,
  onChangeProjectName,
  state,
  onChangeState,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  assetsMap,
  templateAssets,
  onUploadAsset,
  onSaveProject,
  onSaveAsTemplate,
  onGoExport,
  onBack,
  onShowToast,
}) => {
  const overlay: ImageOverlayConfig = useMemo(
    () =>
      state.imageOverlay ?? {
        enabled: true,
        bgTransform: {
          fitMode: 'fit',
          zoom: 1,
          offsetX: 0,
          offsetY: 0,
          locked: true,
          visible: true,
        },
        layers: [],
        decorationsVisible: true,
        decorationsLocked: false,
      },
    [state.imageOverlay]
  );

  const [activeTab, setActiveTab] = useState<OverlayEditorTab>('text');
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(
    overlay.layers[0]?.id ?? null
  );
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [previewZoom, setPreviewZoom] = useState<number>(1);
  const [showSafeGuides, setShowSafeGuides] = useState<boolean>(true);
  const [compactPreview, setCompactPreview] = useState<boolean>(false);
  const [renderInfo, setRenderInfo] = useState<RenderResult | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showTemplateModal, setShowTemplateModal] = useState<boolean>(false);
  const [tplName, setTplName] = useState<string>(projectName || 'আমার ছবি টেমপ্লেট');
  const [tplCategory, setTplCategory] = useState<Exclude<TemplateCategory, 'সব'>>('সাধারণ লেখা');

  const bgUploadRef = useRef<HTMLInputElement | null>(null);

  const selectedLayer = useMemo(() => {
    if (selectedLayerId) {
      const found = overlay.layers.find((l) => l.id === selectedLayerId);
      if (found) return found;
    }
    return overlay.layers[0] ?? null;
  }, [overlay.layers, selectedLayerId]);

  const selectedSticker = useMemo(
    () => state.stickers.find((s) => s.id === selectedStickerId) ?? null,
    [state.stickers, selectedStickerId]
  );

  const overlapWarnings = useMemo(() => detectLayerOverlaps(state), [state]);

  const patchOverlay = useCallback(
    (patch: Partial<ImageOverlayConfig>, pushHistory = true) => {
      onChangeState(
        {
          ...state,
          imageOverlay: {
            ...overlay,
            ...patch,
          },
        },
        pushHistory
      );
    },
    [onChangeState, overlay, state]
  );

  const updateLayer = useCallback(
    (id: string, patch: Partial<TextOverlayLayer>, pushHistory = true) => {
      patchOverlay(
        {
          layers: overlay.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        },
        pushHistory
      );
    },
    [overlay.layers, patchOverlay]
  );

  const handleUpdateLayerLive = useCallback(
    (id: string, patch: Partial<TextOverlayLayer>) => {
      updateLayer(id, patch, false);
    },
    [updateLayer]
  );

  const handleCommitLayerUpdate = useCallback(
    (id: string, patch: Partial<TextOverlayLayer>) => {
      updateLayer(id, patch, true);
    },
    [updateLayer]
  );

  const handleUpdateBgTransformLive = useCallback(
    (patch: Partial<ImageBackgroundTransform>) => {
      patchOverlay({ bgTransform: { ...overlay.bgTransform, ...patch } }, false);
    },
    [overlay.bgTransform, patchOverlay]
  );

  const handleCommitBgTransform = useCallback(
    (patch: Partial<ImageBackgroundTransform>) => {
      patchOverlay({ bgTransform: { ...overlay.bgTransform, ...patch } }, true);
    },
    [overlay.bgTransform, patchOverlay]
  );

  const handleAddTextLayer = (role: TextLayerRole) => {
    const newLayer = createTextOverlayLayer(
      role,
      overlay.layers,
      state.branding.brandName || 'অব্যক্ত উপাখ্যান'
    );
    patchOverlay({ layers: [...overlay.layers, newLayer] }, true);
    setSelectedLayerId(newLayer.id);
    setSelectedStickerId(null);
    onShowToast(`"${newLayer.nameBn}" স্তর যোগ করা হয়েছে`);
  };

  const handleDuplicateLayer = (layer: TextOverlayLayer) => {
    const copy: TextOverlayLayer = {
      ...layer,
      id: nextOverlayLayerId(),
      nameBn: `${layer.nameBn} (কপি)`,
      x: Math.min(90, layer.x + 3),
      y: Math.min(90, layer.y + 4),
      locked: false,
    };
    patchOverlay({ layers: [...overlay.layers, copy] }, true);
    setSelectedLayerId(copy.id);
    onShowToast('টেক্সট স্তর ডুপ্লিকেট করা হয়েছে');
  };

  const handleDeleteLayer = (id: string) => {
    const remaining = overlay.layers.filter((l) => l.id !== id);
    patchOverlay({ layers: remaining }, true);
    if (selectedLayerId === id) {
      setSelectedLayerId(remaining[0]?.id ?? null);
    }
    onShowToast('টেক্সট স্তর মুছে ফেলা হয়েছে');
  };

  const handleMoveLayerOrder = (id: string, direction: 'forward' | 'backward') => {
    const idx = overlay.layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const targetIdx = direction === 'forward' ? idx + 1 : idx - 1;
    if (targetIdx < 0 || targetIdx >= overlay.layers.length) return;
    const copy = [...overlay.layers];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    patchOverlay({ layers: copy }, true);
  };

  const handleMoveSticker = useCallback(
    (id: string, x: number, y: number) => {
      onChangeState(
        {
          ...state,
          stickers: state.stickers.map((s) => (s.id === id ? { ...s, x, y } : s)),
        },
        false
      );
    },
    [onChangeState, state]
  );

  const handleAddBuiltInSticker = (stickerId: string) => {
    const def = BUILT_IN_STICKERS.find((s) => s.id === stickerId);
    if (!def) return;
    const instance: StickerInstance = {
      id: makeStickerInstanceId(),
      stickerId: def.id,
      label: def.labelBn,
      x: 50,
      y: 20,
      size: 76,
      rotation: 0,
      opacity: 0.9,
      color: def.defaultColor,
    };
    onChangeState(
      {
        ...state,
        stickers: [...state.stickers, instance],
        imageOverlay: { ...overlay, decorationsVisible: true },
      },
      true
    );
    setSelectedStickerId(instance.id);
    setSelectedLayerId(null);
    onShowToast(`"${def.labelBn}" স্টিকার যোগ হয়েছে`);
  };

  const handleUploadNewBackground = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const optimized = await optimizeUploadedImage(file, 2160);
      const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || 'টেমপ্লেট ছবি';
      const asset: StoredAsset = {
        id: `imgtpl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        mimeType: optimized.mimeType,
        dataUrl: optimized.dataUrl,
        width: optimized.width,
        height: optimized.height,
        fileSize: optimized.fileSize,
        kind: 'template',
        createdAt: Date.now(),
      };
      await onUploadAsset(asset);
      onChangeState(
        {
          ...state,
          background: { ...state.background, mode: 'image', imageAssetId: asset.id },
          imageOverlay: {
            ...overlay,
            bgTransform: { ...overlay.bgTransform, offsetX: 0, offsetY: 0, zoom: 1 },
          },
        },
        true
      );
      onShowToast('পটভূমির নতুন ছবি সংরক্ষিত হয়েছে');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।', true);
    }
  };

  const handleSaveClick = async () => {
    setIsSaving(true);
    try {
      await onSaveProject();
    } finally {
      setIsSaving(false);
    }
  };

  const activePreset = selectedLayer ? matchPositionPreset(selectedLayer) : 'custom';

  return (
    <div className="flex min-h-screen flex-col bg-[#EFEAE2] dark:bg-[#141312]">
      {/* Sticky Compact Editor Top Bar */}
      <header className="sticky top-0 z-30 border-b border-black/10 bg-white/95 px-3 py-2 backdrop-blur-md dark:border-white/10 dark:bg-[#1E1C1A]/95 sm:px-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="ফিরে যান"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#171717] hover:bg-black/5 dark:text-[#F5F1EB] dark:hover:bg-white/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={projectName}
              onChange={(e) => onChangeProjectName(e.target.value)}
              aria-label="প্রজেক্টের নাম"
              className="min-w-0 max-w-[130px] truncate rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-sm font-bold text-[#171717] hover:border-black/10 focus:border-[#8B1E24] focus:outline-hidden dark:text-[#F5F1EB] sm:max-w-[220px]"
            />
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="পূর্বাবস্থায় ফিরুন"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[#171717] hover:bg-black/5 disabled:opacity-30 dark:text-[#F5F1EB]"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="পুনরায় করুন"
              className="hidden h-10 w-10 items-center justify-center rounded-xl text-[#171717] hover:bg-black/5 disabled:opacity-30 dark:text-[#F5F1EB] sm:flex"
            >
              <Redo2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setTplName(projectName || 'আমার ছবি টেমপ্লেট');
                setShowTemplateModal(true);
              }}
              title="টেমপ্লেট হিসেবে সংরক্ষণ"
              aria-label="টেমপ্লেট হিসেবে সংরক্ষণ"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 text-[#171717] hover:bg-black/5 dark:border-white/15 dark:text-[#F5F1EB] sm:w-auto sm:gap-1.5 sm:px-3"
            >
              <BookmarkPlus className="h-4 w-4" />
              <span className="hidden text-xs font-medium lg:inline">টেমপ্লেট</span>
            </button>

            <button
              type="button"
              onClick={handleSaveClick}
              disabled={isSaving}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-black/15 bg-white px-3 text-xs font-semibold text-[#171717] hover:bg-black/5 dark:border-white/15 dark:bg-[#2A2623] dark:text-[#F5F1EB]"
            >
              <Save className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
              <span className="hidden sm:inline">{isSaving ? 'হচ্ছে...' : 'সংরক্ষণ'}</span>
            </button>

            <button
              type="button"
              onClick={onGoExport}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-[#8B1E24] px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-[#73161B] whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              এক্সপোর্ট
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row lg:gap-6 lg:p-6">
        {/* Left / Top Interactive Canvas Stage */}
        <div className="flex flex-col items-center bg-[#E5DFD5] px-4 py-3 dark:bg-[#191715] lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)] lg:flex-1 lg:justify-center lg:rounded-2xl lg:border lg:border-black/10 lg:p-5 lg:dark:border-white/10">
          {/* Canvas Controls Toolbar */}
          <div className="mb-2.5 flex w-full max-w-lg flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-white/85 p-1 shadow-2xs dark:bg-[#262320]">
              {(Object.keys(CANVAS_SIZES) as CanvasSizeId[]).map((sizeId) => {
                const spec = CANVAS_SIZES[sizeId];
                const active = state.canvasSize === sizeId;
                return (
                  <button
                    key={sizeId}
                    type="button"
                    onClick={() => onChangeState({ ...state, canvasSize: sizeId }, true)}
                    className={`min-h-[34px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#8B1E24] text-white'
                        : 'text-[#5C534A] hover:text-[#171717] dark:text-[#CFC6BC]'
                    }`}
                  >
                    {spec.ratioLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              {/* Viewport Zoom Controls */}
              <div className="flex items-center rounded-xl bg-white/85 p-1 shadow-2xs dark:bg-[#262320]">
                <button
                  type="button"
                  aria-label="জুম কমান"
                  onClick={() => setPreviewZoom((z) => Math.max(0.7, Math.round((z - 0.15) * 100) / 100))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#171717] hover:bg-black/5 dark:text-[#F5F1EB]"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom(1)}
                  className="min-w-[44px] px-1 text-center text-[11px] font-semibold text-[#5C534A] tabular-nums dark:text-[#CFC6BC]"
                >
                  {Math.round(previewZoom * 100)}%
                </button>
                <button
                  type="button"
                  aria-label="জুম বাড়ান"
                  onClick={() => setPreviewZoom((z) => Math.min(1.8, Math.round((z + 0.15) * 100) / 100))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#171717] hover:bg-black/5 dark:text-[#F5F1EB]"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowSafeGuides((v) => !v)}
                aria-label="সেফ এরিয়া গাইড"
                title="সেফ এরিয়া গাইড"
                className={`flex h-9 items-center gap-1 rounded-xl px-2.5 text-xs font-semibold ${
                  showSafeGuides
                    ? 'bg-[#8B1E24] text-white'
                    : 'bg-white/85 text-[#5C534A] dark:bg-[#262320] dark:text-[#CFC6BC]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">গাইড</span>
              </button>

              <button
                type="button"
                onClick={() => setCompactPreview((p) => !p)}
                className="flex h-9 items-center gap-1 rounded-xl bg-white/85 px-2.5 text-xs font-medium text-[#171717] dark:bg-[#262320] dark:text-[#F5F1EB] lg:hidden"
              >
                {compactPreview ? (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" /> বড়
                  </>
                ) : (
                  <>
                    <Minimize2 className="h-3.5 w-3.5" /> ছোট
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Preview Box */}
          <div
            className={`w-full transition-all ${
              compactPreview
                ? 'max-w-[175px]'
                : state.canvasSize === 'story'
                  ? 'max-w-[230px] sm:max-w-[270px] lg:max-w-[330px]'
                  : state.canvasSize === 'portrait'
                    ? 'max-w-[270px] sm:max-w-[320px] lg:max-w-[385px]'
                    : 'max-w-[310px] sm:max-w-[360px] lg:max-w-[440px]'
            }`}
          >
            <ImageOverlayPreview
              state={state}
              assetsMap={assetsMap}
              renderWidth={720}
              previewZoom={previewZoom}
              showSafeGuides={showSafeGuides}
              selectedLayerId={selectedLayer?.id ?? null}
              selectedStickerId={selectedStickerId}
              onSelectLayer={setSelectedLayerId}
              onSelectSticker={setSelectedStickerId}
              onUpdateLayerLive={handleUpdateLayerLive}
              onCommitLayerUpdate={handleCommitLayerUpdate}
              onDeleteLayer={handleDeleteLayer}
              onUpdateBgTransformLive={handleUpdateBgTransformLive}
              onCommitBgTransform={handleCommitBgTransform}
              onMoveSticker={handleMoveSticker}
              onRenderInfo={setRenderInfo}
            />
          </div>

          {/* Helpful Status & Overlap Warnings */}
          <div className="mt-2.5 w-full max-w-lg space-y-1.5 text-center">
            {overlapWarnings.length > 0 && (
              <div className="flex items-start justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-50 px-3 py-2 text-left text-[11px] font-medium text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>{overlapWarnings[0].message}</span>
              </div>
            )}
            {renderInfo?.missingAssetWarning && (
              <p className="text-xs font-medium text-[#8B1E24] dark:text-[#E5989B]">
                পটভূমির ছবি ডিভাইসে খুঁজে পাওয়া যায়নি — &ldquo;পটভূমি&rdquo; ট্যাব থেকে পুনরায় নির্বাচন করুন।
              </p>
            )}
            {selectedLayer ? (
              <p className="text-[11px] text-[#5C534A] dark:text-[#ACA298]">
                নির্বাচিত: <strong className="text-[#171717] dark:text-[#F5F1EB]">{selectedLayer.nameBn}</strong> · টেনে সরান, কোণা ধরে আকার বদলান
              </p>
            ) : (
              <p className="text-[11px] text-[#5C534A] dark:text-[#ACA298]">
                যেকোনো লেখায় ট্যাপ করে নির্বাচন করুন বা &ldquo;টেক্সট&rdquo; ট্যাব থেকে নতুন স্তর যোগ করুন
              </p>
            )}
          </div>
        </div>

        {/* Right / Bottom Customization Tabs */}
        <div className="flex flex-1 flex-col bg-white dark:bg-[#1E1C1A] lg:max-w-[500px] lg:rounded-2xl lg:border lg:border-black/10 lg:dark:border-white/10">
          {/* Tab Switcher */}
          <div className="sticky top-[57px] z-20 flex border-b border-black/10 bg-white px-2 pt-2 dark:border-white/10 dark:bg-[#1E1C1A] lg:static lg:rounded-t-2xl overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'text', label: 'টেক্সট', icon: Type },
                { id: 'style', label: 'স্টাইল', icon: Palette },
                { id: 'position', label: 'পজিশন', icon: Move },
                { id: 'layers', label: 'স্তর', icon: Layers },
                { id: 'background', label: 'পটভূমি', icon: ImageIcon },
              ] as Array<{ id: OverlayEditorTab; label: string; icon: React.ComponentType<{ className?: string }> }>
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-[46px] flex-1 shrink-0 items-center justify-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#8B1E24] text-[#8B1E24] dark:border-[#E5989B] dark:text-[#E5989B]'
                      : 'border-transparent text-[#6D635A] hover:text-[#171717] dark:text-[#ACA298] dark:hover:text-[#F5F1EB]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panel Content */}
          <div className="flex-1 space-y-5 p-4 pb-12 sm:p-5">
            {/* TAB 1: TEXT & ADD LAYERS */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                {/* Add Unlimited Text Layers by Role */}
                <div className="space-y-2 rounded-xl border border-black/10 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#262320]">
                  <span className="block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    নতুন টেক্সট স্তর যোগ করুন
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(TEXT_ROLE_LABELS) as TextLayerRole[]).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleAddTextLayer(role)}
                        className="flex min-h-[38px] items-center gap-1 rounded-lg border border-[#8B1E24]/30 bg-white px-2.5 text-xs font-semibold text-[#8B1E24] hover:bg-[#8B1E24]/5 dark:bg-[#1E1C1A] dark:text-[#E5989B]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {TEXT_ROLE_LABELS[role]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Active Text Layers Quick Switcher */}
                {overlay.layers.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      সক্রিয় টেক্সট স্তর ({overlay.layers.length})
                    </span>
                    <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                      {overlay.layers.map((l) => {
                        const active = selectedLayer?.id === l.id;
                        return (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => setSelectedLayerId(l.id)}
                            className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap ${
                              active
                                ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                                : 'border-black/15 bg-[#FAF8F5] text-[#171717] dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]'
                            }`}
                          >
                            {l.locked && <Lock className="h-3 w-3" />}
                            {!l.visible && <EyeOff className="h-3 w-3" />}
                            <span>{l.nameBn}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedLayer ? (
                  <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={selectedLayer.nameBn}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { nameBn: e.target.value }, true)
                        }
                        aria-label="স্তরের নাম"
                        className="min-h-[38px] flex-1 rounded-lg border border-black/15 bg-white px-2.5 text-xs font-bold text-[#171717] dark:border-white/15 dark:bg-[#1E1C1A] dark:text-[#F5F1EB]"
                      />
                      <button
                        type="button"
                        onClick={() => handleDuplicateLayer(selectedLayer)}
                        aria-label="ডুপ্লিকেট"
                        title="ডুপ্লিকেট"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 bg-white text-[#171717] dark:border-white/15 dark:bg-[#1E1C1A] dark:text-[#F5F1EB]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLayer(selectedLayer.id)}
                        aria-label="স্তর মুছুন"
                        title="স্তর মুছুন"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 bg-white text-[#8B1E24] dark:border-white/15 dark:bg-[#1E1C1A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5C534A] dark:text-[#CFC6BC]">
                        বাংলা লেখা লিখুন ({TEXT_ROLE_LABELS[selectedLayer.role]})
                      </label>
                      <textarea
                        rows={5}
                        value={selectedLayer.text}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { text: e.target.value }, true)
                        }
                        placeholder="এখানে আপনার বাংলা লেখা লিখুন..."
                        className="w-full rounded-xl border border-black/15 bg-white p-3 text-sm leading-relaxed text-[#171717] focus:border-[#8B1E24] focus:outline-hidden dark:border-white/15 dark:bg-[#1E1C1A] dark:text-[#F5F1EB]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-black/20 p-6 text-center text-xs text-[#6D635A] dark:border-white/15 dark:text-[#ACA298]">
                    কোনো টেক্সট স্তর নেই। ওপরের &ldquo;মূল শিরোনাম&rdquo; বা &ldquo;মূল লেখা&rdquo; বোতামে ট্যাপ করে যোগ করুন।
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: STYLE & TYPOGRAPHY */}
            {activeTab === 'style' && (
              selectedLayer ? (
                <div className="space-y-4">
                  {/* Font Family */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      বাংলা ফন্ট ({selectedLayer.nameBn})
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {BENGALI_FONTS.map((f) => {
                        const active = selectedLayer.fontFamily === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() =>
                              updateLayer(
                                selectedLayer.id,
                                { fontFamily: f.id as FontFamilyId },
                                true
                              )
                            }
                            className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl border p-2.5 text-left ${
                              active
                                ? 'border-[#8B1E24] bg-[#8B1E24]/8 dark:border-[#E5989B] dark:bg-[#E5989B]/10'
                                : 'border-black/10 bg-[#FAF8F5] dark:border-white/10 dark:bg-[#262320]'
                            }`}
                          >
                            <span
                              className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]"
                              style={{ fontFamily: `"${f.id}", sans-serif` }}
                            >
                              {f.nameBn}
                            </span>
                            <span className="text-[10px] text-[#8B735E] dark:text-[#ACA298]">
                              {f.styleTag}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Size, Weight, Italic, Align */}
                  <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                    <div>
                      <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                        <span>ফন্ট সাইজ</span>
                        <span>{selectedLayer.fontSize}px</span>
                      </div>
                      <input
                        type="range"
                        min={14}
                        max={120}
                        value={selectedLayer.fontSize}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { fontSize: Number(e.target.value) }, true)
                        }
                        className="h-2 w-full accent-[#8B1E24]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold">ফন্ট ওয়েট ও স্টাইল</label>
                      <div className="grid grid-cols-5 gap-1.5">
                        {(
                          [
                            { w: '400', label: 'সাধারণ' },
                            { w: '500', label: 'মাঝারি' },
                            { w: '600', label: 'সেমি' },
                            { w: '700', label: 'বোল্ড' },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.w}
                            type="button"
                            onClick={() =>
                              updateLayer(selectedLayer.id, { fontWeight: item.w }, true)
                            }
                            className={`min-h-[40px] rounded-lg border text-[11px] font-semibold ${
                              selectedLayer.fontWeight === item.w
                                ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                                : 'border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          aria-label="ইটালিক"
                          onClick={() =>
                            updateLayer(selectedLayer.id, { italic: !selectedLayer.italic }, true)
                          }
                          className={`flex min-h-[40px] items-center justify-center rounded-lg border ${
                            selectedLayer.italic
                              ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                              : 'border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]'
                          }`}
                        >
                          <Italic className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold">লেখার সারিবদ্ধতা</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'left', icon: AlignLeft, label: 'বামে' },
                          { id: 'center', icon: AlignCenter, label: 'মাঝে' },
                          { id: 'right', icon: AlignRight, label: 'ডানে' },
                        ].map((a) => {
                          const Icon = a.icon;
                          return (
                            <button
                              key={a.id}
                              type="button"
                              aria-label={a.label}
                              onClick={() =>
                                updateLayer(
                                  selectedLayer.id,
                                  { align: a.id as 'left' | 'center' | 'right' },
                                  true
                                )
                              }
                              className={`flex min-h-[40px] items-center justify-center gap-1 rounded-lg border text-xs font-semibold ${
                                selectedLayer.align === a.id
                                  ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                                  : 'border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                              {a.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <div className="mb-1 flex justify-between text-[11px] font-semibold tabular-nums">
                          <span>লাইন স্পেস</span>
                          <span>{selectedLayer.lineHeight.toFixed(2)}</span>
                        </div>
                        <input
                          type="range"
                          min={1.1}
                          max={2.6}
                          step={0.05}
                          value={selectedLayer.lineHeight}
                          onChange={(e) =>
                            updateLayer(
                              selectedLayer.id,
                              { lineHeight: Number(e.target.value) },
                              true
                            )
                          }
                          className="h-2 w-full accent-[#8B1E24]"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-[11px] font-semibold tabular-nums">
                          <span>অক্ষর স্পেস</span>
                          <span>{selectedLayer.letterSpacing}px</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={10}
                          step={0.5}
                          value={selectedLayer.letterSpacing}
                          onChange={(e) =>
                            updateLayer(
                              selectedLayer.id,
                              { letterSpacing: Number(e.target.value) },
                              true
                            )
                          }
                          className="h-2 w-full accent-[#8B1E24]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex justify-between text-[11px] font-semibold tabular-nums">
                        <span>স্বচ্ছতা (Opacity)</span>
                        <span>{Math.round(selectedLayer.opacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={selectedLayer.opacity}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { opacity: Number(e.target.value) }, true)
                        }
                        className="h-2 w-full accent-[#8B1E24]"
                      />
                    </div>
                  </div>

                  {/* Text Color */}
                  <div className="rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold">লেখার রঙ</span>
                      <input
                        type="color"
                        value={selectedLayer.color}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { color: e.target.value }, true)
                        }
                        className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {TEXT_COLOR_PRESETS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`রঙ ${hex}`}
                          onClick={() => updateLayer(selectedLayer.id, { color: hex }, true)}
                          style={{ backgroundColor: hex }}
                          className={`h-8 w-8 rounded-full border-2 ${
                            selectedLayer.color.toLowerCase() === hex.toLowerCase()
                              ? 'scale-110 border-[#8B1E24] ring-2 ring-[#8B1E24]/30'
                              : 'border-black/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Text Background Box */}
                  <div className="space-y-2.5 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">টেক্সট ব্যাকগ্রাউন্ড বক্স</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(
                            selectedLayer.id,
                            { hasBackground: !selectedLayer.hasBackground },
                            true
                          )
                        }
                        className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold ${
                          selectedLayer.hasBackground
                            ? 'bg-[#8B1E24] text-white'
                            : 'border border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]'
                        }`}
                      >
                        {selectedLayer.hasBackground ? 'চালু' : 'বন্ধ'}
                      </button>
                    </div>
                    {selectedLayer.hasBackground && (
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between text-xs">
                          <span>বক্সের রঙ ও স্বচ্ছতা ({Math.round(selectedLayer.backgroundOpacity * 100)}%)</span>
                          <input
                            type="color"
                            value={selectedLayer.backgroundColor}
                            onChange={(e) =>
                              updateLayer(
                                selectedLayer.id,
                                { backgroundColor: e.target.value },
                                true
                              )
                            }
                            className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                          />
                        </div>
                        <input
                          type="range"
                          min={0.1}
                          max={1}
                          step={0.05}
                          value={selectedLayer.backgroundOpacity}
                          onChange={(e) =>
                            updateLayer(
                              selectedLayer.id,
                              { backgroundOpacity: Number(e.target.value) },
                              true
                            )
                          }
                          className="h-2 w-full accent-[#8B1E24]"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <span className="text-[11px] tabular-nums">প্যাডিং: {selectedLayer.backgroundPadding}px</span>
                            <input
                              type="range"
                              min={8}
                              max={40}
                              value={selectedLayer.backgroundPadding}
                              onChange={(e) =>
                                updateLayer(
                                  selectedLayer.id,
                                  { backgroundPadding: Number(e.target.value) },
                                  true
                                )
                              }
                              className="h-2 w-full accent-[#8B1E24]"
                            />
                          </div>
                          <div>
                            <span className="text-[11px] tabular-nums">কোণা গোলাকার: {selectedLayer.backgroundRadius}px</span>
                            <input
                              type="range"
                              min={0}
                              max={36}
                              value={selectedLayer.backgroundRadius}
                              onChange={(e) =>
                                updateLayer(
                                  selectedLayer.id,
                                  { backgroundRadius: Number(e.target.value) },
                                  true
                                )
                              }
                              className="h-2 w-full accent-[#8B1E24]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Text Outline & Shadow */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-2 rounded-xl border border-black/10 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#262320]">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">আউটলাইন</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateLayer(
                              selectedLayer.id,
                              { hasOutline: !selectedLayer.hasOutline },
                              true
                            )
                          }
                          className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold ${
                            selectedLayer.hasOutline
                              ? 'bg-[#8B1E24] text-white'
                              : 'border border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]'
                          }`}
                        >
                          {selectedLayer.hasOutline ? 'চালু' : 'বন্ধ'}
                        </button>
                      </div>
                      {selectedLayer.hasOutline && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px]">
                            <span>পুরুত্ব: {selectedLayer.outlineWidth}px</span>
                            <input
                              type="color"
                              value={selectedLayer.outlineColor}
                              onChange={(e) =>
                                updateLayer(
                                  selectedLayer.id,
                                  { outlineColor: e.target.value },
                                  true
                                )
                              }
                              className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                            />
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={12}
                            value={selectedLayer.outlineWidth}
                            onChange={(e) =>
                              updateLayer(
                                selectedLayer.id,
                                { outlineWidth: Number(e.target.value) },
                                true
                              )
                            }
                            className="h-2 w-full accent-[#8B1E24]"
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 rounded-xl border border-black/10 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#262320]">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">ছায়া (Shadow)</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateLayer(
                              selectedLayer.id,
                              { hasShadow: !selectedLayer.hasShadow },
                              true
                            )
                          }
                          className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold ${
                            selectedLayer.hasShadow
                              ? 'bg-[#8B1E24] text-white'
                              : 'border border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]'
                          }`}
                        >
                          {selectedLayer.hasShadow ? 'চালু' : 'বন্ধ'}
                        </button>
                      </div>
                      {selectedLayer.hasShadow && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px]">
                            <span>ব্লার: {selectedLayer.shadowBlur}px</span>
                            <input
                              type="color"
                              value={
                                selectedLayer.shadowColor.startsWith('#')
                                  ? selectedLayer.shadowColor
                                  : '#000000'
                              }
                              onChange={(e) =>
                                updateLayer(
                                  selectedLayer.id,
                                  { shadowColor: e.target.value },
                                  true
                                )
                              }
                              className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                            />
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={30}
                            value={selectedLayer.shadowBlur}
                            onChange={(e) =>
                              updateLayer(
                                selectedLayer.id,
                                { shadowBlur: Number(e.target.value) },
                                true
                              )
                            }
                            className="h-2 w-full accent-[#8B1E24]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#6D635A]">প্রথমে একটি টেক্সট স্তর নির্বাচন বা যোগ করুন।</p>
              )
            )}

            {/* TAB 3: POSITION PRESETS, NUDGE, SIZE & ROTATION */}
            {activeTab === 'position' && (
              selectedLayer ? (
                <div className="space-y-4">
                  {/* Position Presets */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      দ্রুত অবস্থান (Position Presets)
                    </label>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {TEXT_POSITION_PRESETS.map((preset) => {
                        const isActive = activePreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              if (preset.id !== 'custom') {
                                updateLayer(
                                  selectedLayer.id,
                                  { x: preset.x, y: preset.y },
                                  true
                                );
                              }
                            }}
                            className={`min-h-[42px] rounded-xl border px-2 text-xs font-semibold ${
                              isActive
                                ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                                : 'border-black/15 bg-[#FAF8F5] text-[#171717] dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]'
                            }`}
                          >
                            {preset.labelBn}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Precision Move D-Pad */}
                  <div className="rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold">
                      <span>সূক্ষ্ম নড়াচড়া (Precision Move)</span>
                      <span className="font-mono text-[11px] text-[#8B735E] tabular-nums">
                        X: {selectedLayer.x}% · Y: {selectedLayer.y}%
                      </span>
                    </div>
                    <div className="mx-auto grid w-44 grid-cols-3 gap-1.5">
                      <div />
                      <button
                        type="button"
                        aria-label="উপরে"
                        onClick={() =>
                          updateLayer(
                            selectedLayer.id,
                            { y: Math.max(4, Math.round((selectedLayer.y - 1) * 10) / 10) },
                            true
                          )
                        }
                        className="flex h-11 items-center justify-center rounded-xl border border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <div />
                      <button
                        type="button"
                        aria-label="বামে"
                        onClick={() =>
                          updateLayer(
                            selectedLayer.id,
                            { x: Math.max(4, Math.round((selectedLayer.x - 1) * 10) / 10) },
                            true
                          )
                        }
                        className="flex h-11 items-center justify-center rounded-xl border border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="মাঝে আনুন"
                        onClick={() => updateLayer(selectedLayer.id, { x: 50, y: 50 }, true)}
                        className="flex h-11 items-center justify-center rounded-xl bg-[#8B1E24] text-[10px] font-bold text-white"
                      >
                        মাঝে
                      </button>
                      <button
                        type="button"
                        aria-label="ডানে"
                        onClick={() =>
                          updateLayer(
                            selectedLayer.id,
                            { x: Math.min(96, Math.round((selectedLayer.x + 1) * 10) / 10) },
                            true
                          )
                        }
                        className="flex h-11 items-center justify-center rounded-xl border border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <div />
                      <button
                        type="button"
                        aria-label="নিচে"
                        onClick={() =>
                          updateLayer(
                            selectedLayer.id,
                            { y: Math.min(96, Math.round((selectedLayer.y + 1) * 10) / 10) },
                            true
                          )
                        }
                        className="flex h-11 items-center justify-center rounded-xl border border-black/15 bg-white dark:border-white/15 dark:bg-[#1E1C1A]"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <div />
                    </div>
                  </div>

                  {/* Width, Height & Rotation */}
                  <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                    <div>
                      <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                        <span>টেক্সট বক্সের প্রস্থ (Width)</span>
                        <span>{selectedLayer.widthPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={94}
                        value={selectedLayer.widthPct}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { widthPct: Number(e.target.value) }, true)
                        }
                        className="h-2 w-full accent-[#8B1E24]"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                        <span>টেক্সট বক্সের উচ্চতা (Height)</span>
                        <span>{selectedLayer.heightPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={85}
                        value={selectedLayer.heightPct}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { heightPct: Number(e.target.value) }, true)
                        }
                        className="h-2 w-full accent-[#8B1E24]"
                      />
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs font-semibold tabular-nums">
                        <span className="flex items-center gap-1">
                          <RotateCw className="h-3.5 w-3.5" /> ঘোরানো (Rotation): {selectedLayer.rotation}°
                        </span>
                        <button
                          type="button"
                          onClick={() => updateLayer(selectedLayer.id, { rotation: 0 }, true)}
                          className="text-[11px] font-semibold text-[#8B1E24]"
                        >
                          ০° রিসেট
                        </button>
                      </div>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        value={selectedLayer.rotation}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { rotation: Number(e.target.value) }, true)
                        }
                        className="h-2 w-full accent-[#8B1E24]"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#6D635A]">অবস্থান পরিবর্তনের জন্য একটি টেক্সট স্তর নির্বাচন করুন।</p>
              )
            )}

            {/* TAB 4: LAYER MANAGEMENT PANEL */}
            {activeTab === 'layers' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    স্তর ব্যবস্থাপনা (Layer Panel)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddTextLayer('body')}
                    className="flex min-h-[36px] items-center gap-1 rounded-lg bg-[#8B1E24] px-3 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    টেক্সট যোগ
                  </button>
                </div>

                {/* Text Layers (Top-most first visually) */}
                <div className="space-y-2">
                  {[...overlay.layers].reverse().map((layer, revIdx) => {
                    const realIdx = overlay.layers.length - 1 - revIdx;
                    const isSelected = selectedLayer?.id === layer.id;
                    const canForward = realIdx < overlay.layers.length - 1;
                    const canBackward = realIdx > 0;
                    return (
                      <div
                        key={layer.id}
                        className={`flex items-center gap-2 rounded-xl border p-2.5 ${
                          isSelected
                            ? 'border-[#8B1E24] bg-[#8B1E24]/[0.06] dark:border-[#E5989B]'
                            : 'border-black/10 bg-[#FAF8F5] dark:border-white/10 dark:bg-[#262320]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLayerId(layer.id);
                            setSelectedStickerId(null);
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <span className="block truncate text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                            {layer.nameBn}
                          </span>
                          <span className="block truncate text-[11px] text-[#6D635A] dark:text-[#ACA298]">
                            {layer.text.trim() || 'খালি লেখা'}
                          </span>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="সামনে আনুন"
                            disabled={!canForward}
                            onClick={() => handleMoveLayerOrder(layer.id, 'forward')}
                            className="flex h-9 w-8 items-center justify-center rounded-lg border border-black/10 bg-white disabled:opacity-30 dark:border-white/10 dark:bg-[#1E1C1A]"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="পেছনে নিন"
                            disabled={!canBackward}
                            onClick={() => handleMoveLayerOrder(layer.id, 'backward')}
                            className="flex h-9 w-8 items-center justify-center rounded-lg border border-black/10 bg-white disabled:opacity-30 dark:border-white/10 dark:bg-[#1E1C1A]"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={layer.visible ? 'লুকান' : 'দেখান'}
                            onClick={() => updateLayer(layer.id, { visible: !layer.visible }, true)}
                            className="flex h-9 w-8 items-center justify-center rounded-lg border border-black/10 bg-white dark:border-white/10 dark:bg-[#1E1C1A]"
                          >
                            {layer.visible ? (
                              <Eye className="h-3.5 w-3.5" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-[#8B1E24]" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={layer.locked ? 'আনলক করুন' : 'লক করুন'}
                            onClick={() => updateLayer(layer.id, { locked: !layer.locked }, true)}
                            className={`flex h-9 w-8 items-center justify-center rounded-lg border border-black/10 dark:border-white/10 ${
                              layer.locked ? 'bg-amber-500/15 text-amber-700' : 'bg-white dark:bg-[#1E1C1A]'
                            }`}
                          >
                            {layer.locked ? (
                              <Lock className="h-3.5 w-3.5" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label="ডুপ্লিকেট"
                            onClick={() => handleDuplicateLayer(layer)}
                            className="flex h-9 w-8 items-center justify-center rounded-lg border border-black/10 bg-white dark:border-white/10 dark:bg-[#1E1C1A]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="মুছুন"
                            onClick={() => handleDeleteLayer(layer.id)}
                            className="flex h-9 w-8 items-center justify-center rounded-lg border border-black/10 bg-white text-[#8B1E24] dark:border-white/10 dark:bg-[#1E1C1A]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Decorations / Stickers Layer */}
                  <div className="flex items-center justify-between rounded-xl border border-black/10 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#262320]">
                    <div className="flex items-center gap-2">
                      <Sticker className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
                      <div>
                        <p className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                          অলংকরণ ও স্টিকার ({state.stickers.length})
                        </p>
                        <p className="text-[11px] text-[#6D635A] dark:text-[#ACA298]">
                          সাজসজ্জা স্তর
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="অলংকরণ দেখান/লুকান"
                        onClick={() =>
                          patchOverlay({ decorationsVisible: !overlay.decorationsVisible }, true)
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-white dark:border-white/10 dark:bg-[#1E1C1A]"
                      >
                        {overlay.decorationsVisible ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-[#8B1E24]" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label="অলংকরণ লক/আনলক"
                        onClick={() =>
                          patchOverlay({ decorationsLocked: !overlay.decorationsLocked }, true)
                        }
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 dark:border-white/10 ${
                          overlay.decorationsLocked
                            ? 'bg-amber-500/15 text-amber-700'
                            : 'bg-white dark:bg-[#1E1C1A]'
                        }`}
                      >
                        {overlay.decorationsLocked ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <Unlock className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Background Image Layer (Locked by Default) */}
                  <div className="flex items-center justify-between rounded-xl border border-black/10 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#262320]">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-[#8B735E]" />
                      <div>
                        <p className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                          পটভূমির ছবি (Background)
                        </p>
                        <p className="text-[11px] text-[#6D635A] dark:text-[#ACA298]">
                          {overlay.bgTransform.locked ? 'সুরক্ষিত (লকড)' : 'আনলকড — টেনে সরানো যাবে'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="পটভূমি দেখান/লুকান"
                        onClick={() =>
                          patchOverlay(
                            {
                              bgTransform: {
                                ...overlay.bgTransform,
                                visible: !overlay.bgTransform.visible,
                              },
                            },
                            true
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-white dark:border-white/10 dark:bg-[#1E1C1A]"
                      >
                        {overlay.bgTransform.visible ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-[#8B1E24]" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label="পটভূমি লক/আনলক"
                        onClick={() =>
                          patchOverlay(
                            {
                              bgTransform: {
                                ...overlay.bgTransform,
                                locked: !overlay.bgTransform.locked,
                              },
                            },
                            true
                          )
                        }
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 dark:border-white/10 ${
                          overlay.bgTransform.locked
                            ? 'bg-amber-500/15 text-amber-700'
                            : 'bg-white dark:bg-[#1E1C1A]'
                        }`}
                      >
                        {overlay.bgTransform.locked ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <Unlock className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick Stickers Adder */}
                <div className="rounded-xl border border-black/10 bg-[#FAF8F5] p-3 dark:border-white/10 dark:bg-[#262320]">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold">সাজসজ্জা / স্টিকার যোগ করুন</span>
                    {selectedSticker && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeState(
                            {
                              ...state,
                              stickers: state.stickers.filter((s) => s.id !== selectedSticker.id),
                            },
                            true
                          );
                          setSelectedStickerId(null);
                        }}
                        className="text-xs font-semibold text-[#8B1E24]"
                      >
                        নির্বাচিত স্টিকার মুছুন
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {BUILT_IN_STICKERS.slice(0, 8).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleAddBuiltInSticker(st.id)}
                        className="flex min-h-[54px] min-w-[60px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-black/10 bg-white p-1.5 dark:border-white/10 dark:bg-[#1E1C1A]"
                      >
                        <svg viewBox="0 0 100 100" className="h-6 w-6">
                          {st.paths.map((p, idx) => (
                            <path
                              key={idx}
                              d={p.d}
                              fill={p.mode === 'fill' ? st.defaultColor : 'none'}
                              stroke={p.mode === 'stroke' ? st.defaultColor : 'none'}
                              strokeWidth={p.strokeWidth || 4}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              opacity={p.opacity ?? 1}
                            />
                          ))}
                        </svg>
                        <span className="text-[10px] font-medium">{st.labelBn}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: BACKGROUND FIT, ZOOM, POSITION & OVERLAY */}
            {activeTab === 'background' && (
              <div className="space-y-4">
                {/* Fit Mode (Always Aspect-Ratio Safe) */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    ছবির মাপ ও অনুপাত (Aspect Ratio)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'fit', label: 'ফিট (সম্পূর্ণ)' },
                        { id: 'fill', label: 'ফিল (পূর্ণ)' },
                        { id: 'original', label: 'আসল অনুপাত' },
                      ] as Array<{ id: BackgroundFitMode; label: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          patchOverlay(
                            {
                              bgTransform: {
                                ...overlay.bgTransform,
                                fitMode: m.id,
                                offsetX: 0,
                                offsetY: 0,
                              },
                            },
                            true
                          )
                        }
                        className={`min-h-[44px] rounded-xl border px-2 text-xs font-semibold ${
                          overlay.bgTransform.fitMode === m.id
                            ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                            : 'border-black/15 bg-[#FAF8F5] text-[#171717] dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zoom & Position */}
                <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">পটভূমির জুম ও অবস্থান</span>
                    <button
                      type="button"
                      onClick={() =>
                        patchOverlay(
                          {
                            bgTransform: {
                              ...overlay.bgTransform,
                              zoom: 1,
                              offsetX: 0,
                              offsetY: 0,
                            },
                          },
                          true
                        )
                      }
                      className="flex items-center gap-1 text-xs font-semibold text-[#8B1E24]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> রিসেট
                    </button>
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs tabular-nums">
                      <span>ছবির জুম</span>
                      <span>{Math.round(overlay.bgTransform.zoom * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.5}
                      step={0.05}
                      value={overlay.bgTransform.zoom}
                      onChange={(e) =>
                        patchOverlay(
                          {
                            bgTransform: {
                              ...overlay.bgTransform,
                              zoom: Number(e.target.value),
                            },
                          },
                          true
                        )
                      }
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="mb-1 flex justify-between text-[11px] tabular-nums">
                        <span>অনুভূমিক (X)</span>
                        <span>{overlay.bgTransform.offsetX}%</span>
                      </div>
                      <input
                        type="range"
                        min={-50}
                        max={50}
                        value={overlay.bgTransform.offsetX}
                        onChange={(e) =>
                          patchOverlay(
                            {
                              bgTransform: {
                                ...overlay.bgTransform,
                                offsetX: Number(e.target.value),
                              },
                            },
                            true
                          )
                        }
                        className="h-2 w-full accent-[#8B1E24]"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-[11px] tabular-nums">
                        <span>উল্লম্ব (Y)</span>
                        <span>{overlay.bgTransform.offsetY}%</span>
                      </div>
                      <input
                        type="range"
                        min={-50}
                        max={50}
                        value={overlay.bgTransform.offsetY}
                        onChange={(e) =>
                          patchOverlay(
                            {
                              bgTransform: {
                                ...overlay.bgTransform,
                                offsetY: Number(e.target.value),
                              },
                            },
                            true
                          )
                        }
                        className="h-2 w-full accent-[#8B1E24]"
                      />
                    </div>
                  </div>
                </div>

                {/* Readability Tint & Image Opacity */}
                <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <div>
                    <div className="mb-1 flex justify-between text-xs tabular-nums">
                      <span>ছবির স্বচ্ছতা</span>
                      <span>{Math.round(state.background.imageOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={state.background.imageOpacity}
                      onChange={(e) =>
                        onChangeState(
                          {
                            ...state,
                            background: {
                              ...state.background,
                              imageOpacity: Number(e.target.value),
                            },
                          },
                          true
                        )
                      }
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs tabular-nums">
                      <span>লেখা স্পষ্ট করতে ওভারলে পর্দা</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={state.background.overlayColor}
                          onChange={(e) =>
                            onChangeState(
                              {
                                ...state,
                                background: {
                                  ...state.background,
                                  overlayColor: e.target.value,
                                },
                              },
                              true
                            )
                          }
                          className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent"
                        />
                        <span>{Math.round(state.background.overlayOpacity * 100)}%</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.85}
                      step={0.05}
                      value={state.background.overlayOpacity}
                      onChange={(e) =>
                        onChangeState(
                          {
                            ...state,
                            background: {
                              ...state.background,
                              overlayOpacity: Number(e.target.value),
                            },
                          },
                          true
                        )
                      }
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold">ক্যানভাসের পেছনের রঙ</span>
                    <input
                      type="color"
                      value={state.background.color}
                      onChange={(e) =>
                        onChangeState(
                          {
                            ...state,
                            background: { ...state.background, color: e.target.value },
                          },
                          true
                        )
                      }
                      className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                    />
                  </div>
                </div>

                {/* Swap or Upload New Template Background */}
                <div className="space-y-2.5 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <span className="block text-xs font-bold">পটভূমির ছবি বদলান</span>
                  <input
                    ref={bgUploadRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleUploadNewBackground}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bgUploadRef.current?.click()}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#8B1E24]/50 bg-white px-4 text-xs font-semibold text-[#8B1E24] dark:bg-[#1E1C1A] dark:text-[#E5989B]"
                  >
                    <Upload className="h-4 w-4" />
                    নতুন ছবি আপলোড করুন
                  </button>

                  {templateAssets.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pt-1 no-scrollbar">
                      {templateAssets.slice(0, 10).map((asset) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() =>
                            onChangeState(
                              {
                                ...state,
                                background: {
                                  ...state.background,
                                  mode: 'image',
                                  imageAssetId: asset.id,
                                },
                              },
                              true
                            )
                          }
                          className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 ${
                            state.background.imageAssetId === asset.id
                              ? 'border-[#8B1E24]'
                              : 'border-transparent'
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={asset.dataUrl}
                            alt={asset.name}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save As Reusable Image Template Modal */}
      {showTemplateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-[#1E1C1A]">
            <h3 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
              ছবি-টেমপ্লেট হিসেবে সংরক্ষণ করুন
            </h3>
            <p className="mt-1 text-xs text-[#6D635A] dark:text-[#ACA298]">
              পটভূমির ছবি ও টেক্সট স্তরের অবস্থানসহ এটি &ldquo;আমার টেমপ্লেট&rdquo; বিভাগে সংরক্ষিত থাকবে।
            </p>
            <div className="mt-3 space-y-3">
              <input
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="টেমপ্লেটের নাম"
                className="min-h-[44px] w-full rounded-xl border border-black/15 bg-transparent px-3 text-sm dark:border-white/15"
              />
              <select
                value={tplCategory}
                onChange={(e) =>
                  setTplCategory(e.target.value as Exclude<TemplateCategory, 'সব'>)
                }
                className="min-h-[44px] w-full rounded-xl border border-black/15 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#262320]"
              >
                {TEMPLATE_CATEGORIES.filter((c) => c !== 'সব').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTemplateModal(false)}
                className="min-h-[44px] rounded-xl border border-black/15 px-4 text-sm dark:border-white/15"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onSaveAsTemplate(tplName.trim() || 'আমার ছবি টেমপ্লেট', tplCategory);
                  setShowTemplateModal(false);
                }}
                className="min-h-[44px] rounded-xl bg-[#8B1E24] px-4 text-sm font-semibold text-white"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
