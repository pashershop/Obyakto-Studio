'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  BookmarkPlus,
  Check,
  Download,
  Image as ImageIcon,
  Italic,
  Layers,
  Maximize2,
  Minimize2,
  Palette,
  Redo2,
  RotateCw,
  Save,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { PostCanvasPreview } from '@/components/PostCanvasPreview';
import {
  BACKGROUND_PALETTES,
  TEXT_COLOR_PRESETS,
  TEXTURE_PRESETS,
} from '@/data/palettes';
import { BUILT_IN_STICKERS } from '@/data/stickers';
import { RenderResult } from '@/editor/canvasRenderer';
import { ILLUSTRATED_LITERARY_TEMPLATES } from '@/templates/builtInTemplates';
import { isLiteraryDecoration } from '@/templates/literaryIllustrations';
import {
  BENGALI_FONTS,
  BrandingPosition,
  BrandingSymbol,
  CANVAS_SIZES,
  CanvasSizeId,
  FontFamilyId,
  LiteraryLayerSettings,
  PostDesignState,
  StickerInstance,
  StoredAsset,
  TEMPLATE_CATEGORIES,
  TemplateCategory,
} from '@/types/studio';
import { optimizeUploadedImage } from '@/utils/imageHelpers';

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

interface EditorViewProps {
  projectName: string;
  onChangeProjectName: (name: string) => void;
  state: PostDesignState;
  onChangeState: (next: PostDesignState, pushHistory?: boolean) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  assetsMap: Map<string, StoredAsset>;
  onUploadAsset: (asset: StoredAsset) => Promise<void>;
  onSaveProject: () => Promise<void>;
  onSaveAsTemplate: (name: string, category: Exclude<TemplateCategory, 'সব'>) => Promise<void>;
  onSaveDefaultBranding: (brandName: string, tagline: string) => void;
  onGoExport: () => void;
  onBack: () => void;
  onShowToast: (msg: string, isError?: boolean) => void;
}

type EditorTab = 'text' | 'typography' | 'background' | 'stickers' | 'branding';

export const EditorView: React.FC<EditorViewProps> = ({
  projectName,
  onChangeProjectName,
  state,
  onChangeState,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  assetsMap,
  onUploadAsset,
  onSaveProject,
  onSaveAsTemplate,
  onSaveDefaultBranding,
  onGoExport,
  onBack,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('text');
  const [compactPreview, setCompactPreview] = useState(false);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [renderInfo, setRenderInfo] = useState<RenderResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [tplName, setTplName] = useState(projectName || 'আমার টেমপ্লেট');
  const [tplCategory, setTplCategory] = useState<Exclude<TemplateCategory, 'সব'>>('কবিতা');

  const bgInputRef = useRef<HTMLInputElement | null>(null);
  const stickerInputRef = useRef<HTMLInputElement | null>(null);

  const selectedSticker = useMemo(
    () => state.stickers.find((s) => s.id === selectedStickerId) || null,
    [state.stickers, selectedStickerId]
  );

  const uploadedAssets = useMemo(() => Array.from(assetsMap.values()), [assetsMap]);

  const updateText = (patch: Partial<PostDesignState['text']>) => {
    onChangeState({ ...state, text: { ...state.text, ...patch } }, true);
  };

  const updateTypography = (patch: Partial<PostDesignState['typography']>) => {
    onChangeState({ ...state, typography: { ...state.typography, ...patch } }, true);
  };

  const updateBackground = (patch: Partial<PostDesignState['background']>) => {
    onChangeState({ ...state, background: { ...state.background, ...patch } }, true);
  };

  const updateBranding = (patch: Partial<PostDesignState['branding']>) => {
    onChangeState({ ...state, branding: { ...state.branding, ...patch } }, true);
  };

  const isLiteraryMode = isLiteraryDecoration(state.decorationType);
  const resolvedLiteraryLayers: LiteraryLayerSettings = state.literaryLayers ?? {
    enabled: isLiteraryMode,
    showBorder: true,
    showTopBranches: true,
    showBottomScene: true,
    showMasthead: true,
    borderColor: state.decorationColor || '#8B1E24',
  };

  const updateLiteraryLayers = (patch: Partial<LiteraryLayerSettings>) => {
    onChangeState(
      {
        ...state,
        literaryLayers: {
          ...resolvedLiteraryLayers,
          enabled: true,
          ...patch,
        },
      },
      true
    );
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

  const updateSticker = (id: string, patch: Partial<StickerInstance>) => {
    onChangeState(
      {
        ...state,
        stickers: state.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      },
      true
    );
  };

  const addBuiltInSticker = (stickerId: string) => {
    const def = BUILT_IN_STICKERS.find((s) => s.id === stickerId);
    if (!def) return;
    const instance: StickerInstance = {
      id: generateId('st'),
      stickerId: def.id,
      label: def.labelBn,
      x: 50,
      y: 24,
      size: 76,
      rotation: 0,
      opacity: 0.9,
      color: def.defaultColor,
    };
    onChangeState({ ...state, stickers: [...state.stickers, instance] }, true);
    setSelectedStickerId(instance.id);
    onShowToast(`"${def.labelBn}" স্টিকার যোগ করা হয়েছে`);
  };

  const handleUploadBgImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const optimized = await optimizeUploadedImage(file, 1600);
      const asset: StoredAsset = {
        id: `bg-${Date.now()}`,
        name: file.name,
        mimeType: optimized.mimeType,
        dataUrl: optimized.dataUrl,
        width: optimized.width,
        height: optimized.height,
        createdAt: Date.now(),
      };
      await onUploadAsset(asset);
      updateBackground({
        mode: 'image',
        imageAssetId: asset.id,
        imageOpacity: 1,
        overlayOpacity: 0.25,
      });
      onShowToast('পটভূমির ছবি সফলভাবে যোগ হয়েছে');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।', true);
    }
  };

  const handleUploadCustomSticker = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const optimized = await optimizeUploadedImage(file, 900);
      const asset: StoredAsset = {
        id: `stk-${Date.now()}`,
        name: file.name,
        mimeType: optimized.mimeType,
        dataUrl: optimized.dataUrl,
        width: optimized.width,
        height: optimized.height,
        createdAt: Date.now(),
      };
      await onUploadAsset(asset);
      const instance: StickerInstance = {
        id: `st-${Date.now()}`,
        stickerId: 'custom',
        customAssetId: asset.id,
        label: file.name.slice(0, 18),
        x: 50,
        y: 25,
        size: 130,
        rotation: 0,
        opacity: 1,
        color: '#ffffff',
      };
      onChangeState({ ...state, stickers: [...state.stickers, instance] }, true);
      setSelectedStickerId(instance.id);
      onShowToast('নিজস্ব স্টিকার যোগ করা হয়েছে');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'স্টিকার আপলোড করা যায়নি।', true);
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

  const isTextEmpty =
    !state.text.heading.trim() && !state.text.body.trim() && !state.text.subtitle.trim();

  const bodyCharCount = state.text.body.length;
  const bodyLineCount = state.text.body ? state.text.body.split('\n').length : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#EFEAE2] dark:bg-[#141312]">
      {/* Compact Sticky Editor Top Bar */}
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
                setTplName(projectName || 'আমার টেমপ্লেট');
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

      {/* Main Responsive Workspace: Left Preview + Right Controls on Desktop, Stacked on Mobile */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row lg:gap-6 lg:p-6">
        {/* A. Artwork Preview Stage */}
        <div className="flex flex-col items-center bg-[#E5DFD5] px-4 py-3 dark:bg-[#191715] lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)] lg:flex-1 lg:justify-center lg:rounded-2xl lg:border lg:border-black/10 lg:p-6 lg:dark:border-white/10">
          {/* Canvas Size Switcher & Preview Controls */}
          <div className="mb-2.5 flex w-full max-w-md items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-white/80 p-1 shadow-2xs dark:bg-[#262320]">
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

            <div className="flex items-center gap-2">
              {renderInfo?.wasAutoFitted && (
                <span className="text-[11px] font-medium text-[#8B1E24] dark:text-[#E5989B] tabular-nums">
                  অটো-ফিট: {renderInfo.effectiveFontSize}px
                </span>
              )}
              <button
                type="button"
                onClick={() => setCompactPreview((p) => !p)}
                className="flex h-9 items-center gap-1 rounded-lg bg-white/80 px-2.5 text-xs font-medium text-[#171717] dark:bg-[#262320] dark:text-[#F5F1EB] lg:hidden"
              >
                {compactPreview ? (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" />
                    বড়
                  </>
                ) : (
                  <>
                    <Minimize2 className="h-3.5 w-3.5" />
                    ছোট
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Preview Canvas Box */}
          <div
            className={`w-full transition-all ${
              compactPreview
                ? 'max-w-[170px]'
                : state.canvasSize === 'story'
                  ? 'max-w-[230px] sm:max-w-[270px] lg:max-w-[330px]'
                  : state.canvasSize === 'portrait'
                    ? 'max-w-[270px] sm:max-w-[320px] lg:max-w-[380px]'
                    : 'max-w-[310px] sm:max-w-[360px] lg:max-w-[440px]'
            }`}
          >
            <div className="overflow-hidden rounded-xl shadow-lg ring-1 ring-black/15 dark:ring-white/15">
              <PostCanvasPreview
                state={state}
                assetsMap={assetsMap}
                renderWidth={720}
                interactive={true}
                selectedStickerId={selectedStickerId}
                onSelectSticker={(id) => {
                  setSelectedStickerId(id);
                  if (id) setActiveTab('stickers');
                }}
                onMoveSticker={handleMoveSticker}
                onRenderInfo={setRenderInfo}
              />
            </div>
          </div>

          {isTextEmpty && (
            <p className="mt-2 text-center text-xs font-medium text-[#8B1E24] dark:text-[#E5989B]">
              নিচের &ldquo;লেখা&rdquo; অংশে আপনার বাংলা অনুভূতি বা কবিতা লিখুন।
            </p>
          )}
          {renderInfo?.missingAssetWarning && (
            <p className="mt-1.5 text-center text-xs text-amber-700 dark:text-amber-400">
              একটি আপলোড করা ছবি ডিভাইসে খুঁজে পাওয়া যায়নি—অনুগ্রহ করে পুনরায় যোগ করুন।
            </p>
          )}
        </div>

        {/* B & C. Text Editing & Customization Panels */}
        <div className="flex flex-1 flex-col bg-white dark:bg-[#1E1C1A] lg:max-w-[490px] lg:rounded-2xl lg:border lg:border-black/10 lg:dark:border-white/10">
          {/* Tool Tabs Navigation */}
          <div className="sticky top-[57px] z-20 flex border-b border-black/10 bg-white px-2 pt-2 dark:border-white/10 dark:bg-[#1E1C1A] lg:static lg:rounded-t-2xl overflow-x-auto no-scrollbar">
            {[
              { id: 'text', label: 'লেখা', icon: Type },
              { id: 'typography', label: 'ফন্ট', icon: Sparkles },
              { id: 'background', label: 'পটভূমি', icon: Palette },
              { id: 'stickers', label: 'স্টিকার', icon: Sticker },
              { id: 'branding', label: 'ব্র্যান্ডিং', icon: ImageIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as EditorTab)}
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

          {/* Scrollable Panel Content */}
          <div className="flex-1 space-y-5 p-4 pb-10 sm:p-5">
            {/* TAB 1: TEXT */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    মূল শিরোনাম (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={state.text.heading}
                    onChange={(e) => updateText({ heading: e.target.value })}
                    placeholder="যেমন: মনের ডায়েরি থেকে"
                    className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAF8F5] px-3.5 text-sm text-[#171717] focus:border-[#8B1E24] focus:outline-hidden dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      মূল বাংলা লেখা (দীর্ঘ লেখা ও লাইন ব্রেক সাপোর্টেড)
                    </label>
                    <span className="text-[11px] text-[#8B735E] tabular-nums">
                      {bodyLineCount} লাইন · {bodyCharCount} অক্ষর
                    </span>
                  </div>
                  <textarea
                    rows={isLiteraryMode ? 8 : 6}
                    value={state.text.body}
                    onChange={(e) => updateText({ body: e.target.value })}
                    placeholder="এখানে আপনার কবিতা, উক্তি, ভালোবাসার কথা বা দীর্ঘ জীবনের গল্প লিখুন..."
                    className="w-full rounded-xl border border-black/15 bg-[#FAF8F5] p-3.5 text-sm leading-relaxed text-[#171717] focus:border-[#8B1E24] focus:outline-hidden dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]"
                  />
                  {state.text.body && (
                    <div className="mt-1.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => updateText({ body: '' })}
                        className="text-xs font-medium text-[#8B1E24] hover:underline dark:text-[#E5989B]"
                      >
                        মূল লেখা মুছুন
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    উপ-শিরোনাম (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    value={state.text.subtitle}
                    onChange={(e) => updateText({ subtitle: e.target.value })}
                    placeholder="যেমন: একটি ছোট্ট অনুভূতি"
                    className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAF8F5] px-3.5 text-sm text-[#171717] focus:border-[#8B1E24] focus:outline-hidden dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      স্বাক্ষর / লেখক (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      value={state.text.signature}
                      onChange={(e) => updateText({ signature: e.target.value })}
                      placeholder="— লেখকের নাম"
                      className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAF8F5] px-3.5 text-sm text-[#171717] focus:border-[#8B1E24] focus:outline-hidden dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      অতিরিক্ত ফুটার নোট (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      value={state.text.footerNote}
                      onChange={(e) => updateText({ footerNote: e.target.value })}
                      placeholder="যেমন: পর্ব - ০১"
                      className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAF8F5] px-3.5 text-sm text-[#171717] focus:border-[#8B1E24] focus:outline-hidden dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TYPOGRAPHY */}
            {activeTab === 'typography' && (
              <div className="space-y-5">
                {/* Font Family */}
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    বাংলা ফন্ট নির্বাচন করুন
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {BENGALI_FONTS.map((f) => {
                      const active = state.typography.fontFamily === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => updateTypography({ fontFamily: f.id as FontFamilyId })}
                          className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border p-3 text-left transition-colors ${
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
                          <span className="mt-0.5 text-[11px] text-[#8B735E] dark:text-[#ACA298]">
                            {f.styleTag}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Font Size & AutoFit */}
                <div className="space-y-2 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB] tabular-nums">
                      ফন্ট সাইজ: {state.typography.fontSize}px
                    </span>
                    <button
                      type="button"
                      onClick={() => updateTypography({ autoFit: !state.typography.autoFit })}
                      className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                        state.typography.autoFit
                          ? 'bg-[#8B1E24] text-white'
                          : 'border border-black/15 text-[#5C534A] dark:border-white/15 dark:text-[#CFC6BC]'
                      }`}
                    >
                      স্বয়ংক্রিয় ফিট {state.typography.autoFit ? 'চালু' : 'বন্ধ'}
                    </button>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={76}
                    value={state.typography.fontSize}
                    onChange={(e) => updateTypography({ fontSize: Number(e.target.value) })}
                    className="h-2 w-full accent-[#8B1E24]"
                  />
                </div>

                {/* Style & Alignment */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      ফন্ট স্টাইল
                    </label>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateTypography({ bold: !state.typography.bold })}
                        className={`flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl border text-xs font-bold ${
                          state.typography.bold
                            ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                            : 'border-black/15 bg-[#FAF8F5] dark:border-white/15 dark:bg-[#262320]'
                        }`}
                      >
                        <Bold className="h-4 w-4" />
                        মোটা
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTypography({ italic: !state.typography.italic })}
                        className={`flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl border text-xs font-semibold ${
                          state.typography.italic
                            ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                            : 'border-black/15 bg-[#FAF8F5] dark:border-white/15 dark:bg-[#262320]'
                        }`}
                      >
                        <Italic className="h-4 w-4" />
                        বাঁকা
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      লেখার সারিবদ্ধতা
                    </label>
                    <div className="flex gap-1.5">
                      {[
                        { id: 'left', icon: AlignLeft, label: 'বামে' },
                        { id: 'center', icon: AlignCenter, label: 'মাঝে' },
                        { id: 'right', icon: AlignRight, label: 'ডানে' },
                      ].map((a) => {
                        const Icon = a.icon;
                        const active = state.typography.align === a.id;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            aria-label={a.label}
                            onClick={() =>
                              updateTypography({ align: a.id as 'left' | 'center' | 'right' })
                            }
                            className={`flex min-h-[44px] flex-1 items-center justify-center rounded-xl border ${
                              active
                                ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                                : 'border-black/15 bg-[#FAF8F5] dark:border-white/15 dark:bg-[#262320]'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Colors & Highlight */}
                <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                        মূল লেখার রঙ
                      </span>
                      <input
                        type="color"
                        value={state.typography.color}
                        onChange={(e) => updateTypography({ color: e.target.value })}
                        className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {TEXT_COLOR_PRESETS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => updateTypography({ color: hex })}
                          aria-label={`রঙ ${hex}`}
                          style={{ backgroundColor: hex }}
                          className={`h-8 w-8 rounded-full border-2 transition-transform ${
                            state.typography.color.toLowerCase() === hex.toLowerCase()
                              ? 'scale-110 border-[#8B1E24] ring-2 ring-[#8B1E24]/30'
                              : 'border-black/15 dark:border-white/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-black/10 pt-3 dark:border-white/10">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                        শিরোনাম ও স্বাক্ষরের রঙ
                      </span>
                      <input
                        type="color"
                        value={state.typography.accentColor}
                        onChange={(e) => updateTypography({ accentColor: e.target.value })}
                        className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                      />
                    </div>
                  </div>

                  <div className="border-t border-black/10 pt-3 dark:border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                        লেখার পেছনে হাইলাইট রঙ
                      </span>
                      <div className="flex items-center gap-2">
                        {state.typography.hasHighlight && (
                          <input
                            type="color"
                            value={state.typography.highlightColor}
                            onChange={(e) =>
                              updateTypography({ highlightColor: e.target.value })
                            }
                            className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            updateTypography({ hasHighlight: !state.typography.hasHighlight })
                          }
                          className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold ${
                            state.typography.hasHighlight
                              ? 'bg-[#8B1E24] text-white'
                              : 'border border-black/15 text-[#5C534A] dark:border-white/15 dark:text-[#CFC6BC]'
                          }`}
                        >
                          {state.typography.hasHighlight ? 'চালু' : 'বন্ধ'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Spacing & Position Sliders */}
                <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                      <span>লাইন স্পেসিং</span>
                      <span>{state.typography.lineHeight.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={1.2}
                      max={2.4}
                      step={0.05}
                      value={state.typography.lineHeight}
                      onChange={(e) => updateTypography({ lineHeight: Number(e.target.value) })}
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                      <span>প্যারাগ্রাফ স্পেসিং</span>
                      <span>{state.typography.paragraphSpacing}px</span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={60}
                      value={state.typography.paragraphSpacing}
                      onChange={(e) =>
                        updateTypography({ paragraphSpacing: Number(e.target.value) })
                      }
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                      <span>অক্ষর স্পেসিং</span>
                      <span>{state.typography.letterSpacing}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={6}
                      step={0.5}
                      value={state.typography.letterSpacing}
                      onChange={(e) => updateTypography({ letterSpacing: Number(e.target.value) })}
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                      <span>সর্বোচ্চ লেখার প্রস্থ</span>
                      <span>{state.typography.maxWidthPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min={55}
                      max={90}
                      value={state.typography.maxWidthPercent}
                      onChange={(e) =>
                        updateTypography({ maxWidthPercent: Number(e.target.value) })
                      }
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">লেখার অবস্থান</label>
                    <div className="flex gap-1.5">
                      {[
                        { id: 'top', label: 'উপরে' },
                        { id: 'center', label: 'মাঝে' },
                        { id: 'bottom', label: 'নিচে' },
                      ].map((pos) => (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() =>
                            updateTypography({
                              verticalAlign: pos.id as 'top' | 'center' | 'bottom',
                              verticalOffset: 0,
                            })
                          }
                          className={`min-h-[40px] flex-1 rounded-lg border text-xs font-semibold ${
                            state.typography.verticalAlign === pos.id
                              ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                              : 'border-black/15 dark:border-white/15'
                          }`}
                        >
                          {pos.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                      <span>উপর-নিচ সূক্ষ্ম সরানো</span>
                      <span>{state.typography.verticalOffset}px</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={state.typography.verticalOffset}
                      onChange={(e) =>
                        updateTypography({ verticalOffset: Number(e.target.value) })
                      }
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: BACKGROUND */}
            {activeTab === 'background' && (
              <div className="space-y-5">
                {/* Literary Illustrated Layer Controls */}
                {isLiteraryMode && (
                  <div className="space-y-3.5 rounded-xl border border-[#8B1E24]/25 bg-[#FAF6F0] p-3.5 dark:border-[#E5989B]/25 dark:bg-[#24201E]">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
                      <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                        চিত্রিত স্তর ও অলংকরণ (দেখান / লুকান)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { key: 'showMasthead', label: 'শীর্ষ শিরোনাম' },
                          { key: 'showBorder', label: 'সাহিত্যিক বর্ডার' },
                          { key: 'showTopBranches', label: 'উপরের শাখা ও পাখি' },
                          { key: 'showBottomScene', label: 'নিচের চিত্রিত দৃশ্য' },
                        ] as const
                      ).map((item) => {
                        const active = resolvedLiteraryLayers[item.key];
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => updateLiteraryLayers({ [item.key]: !active })}
                            className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3 text-xs font-semibold transition-colors ${
                              active
                                ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                                : 'border-black/15 bg-white text-[#5C534A] dark:border-white/15 dark:bg-[#1E1C1A] dark:text-[#CFC6BC]'
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                            <span className="ml-1 text-[10px] opacity-90">
                              {active ? 'চালু' : 'বন্ধ'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {resolvedLiteraryLayers.showBorder && (
                      <div className="flex items-center justify-between border-t border-black/10 pt-2.5 dark:border-white/10">
                        <span className="text-xs font-semibold text-[#171717] dark:text-[#F5F1EB]">
                          বর্ডারের রঙ
                        </span>
                        <div className="flex items-center gap-1.5">
                          {['#8B1E24', '#6F5643', '#4F6143', '#171717'].map((c) => (
                            <button
                              key={c}
                              type="button"
                              aria-label={`বর্ডারের রঙ ${c}`}
                              onClick={() => updateLiteraryLayers({ borderColor: c })}
                              style={{ backgroundColor: c }}
                              className={`h-7 w-7 rounded-full border-2 ${
                                resolvedLiteraryLayers.borderColor.toLowerCase() === c.toLowerCase()
                                  ? 'border-[#8B1E24] ring-2 ring-[#8B1E24]/30'
                                  : 'border-black/15'
                              }`}
                            />
                          ))}
                          <input
                            type="color"
                            value={resolvedLiteraryLayers.borderColor}
                            onChange={(e) =>
                              updateLiteraryLayers({ borderColor: e.target.value })
                            }
                            className="h-7 w-8 cursor-pointer rounded border-0 bg-transparent"
                          />
                        </div>
                      </div>
                    )}

                    <div className="border-t border-black/10 pt-2.5 dark:border-white/10">
                      <label className="mb-1.5 block text-xs font-semibold text-[#171717] dark:text-[#F5F1EB]">
                        চিত্রিত দৃশ্য পরিবর্তন করুন (১৫টি দৃশ্য)
                      </label>
                      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                        {ILLUSTRATED_LITERARY_TEMPLATES.map((tpl) => {
                          const active = state.decorationType === tpl.state.decorationType;
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() =>
                                onChangeState(
                                  {
                                    ...state,
                                    decorationType: tpl.state.decorationType,
                                  },
                                  true
                                )
                              }
                              className={`min-h-[38px] shrink-0 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap ${
                                active
                                  ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                                  : 'border-black/10 bg-white text-[#171717] dark:border-white/10 dark:bg-[#1E1C1A] dark:text-[#F5F1EB]'
                              }`}
                            >
                              {tpl.nameBn}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Palette Presets */}
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    কালার প্যালেট
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {BACKGROUND_PALETTES.map((pal) => {
                      const active =
                        state.background.color.toLowerCase() === pal.hex.toLowerCase();
                      return (
                        <button
                          key={pal.hex}
                          type="button"
                          onClick={() =>
                            updateBackground({
                              mode: state.background.texture !== 'none' ? 'texture' : 'solid',
                              color: pal.hex,
                            })
                          }
                          className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left ${
                            active
                              ? 'border-[#8B1E24] ring-1 ring-[#8B1E24] dark:border-[#E5989B]'
                              : 'border-black/10 dark:border-white/10'
                          }`}
                        >
                          <span
                            className="h-6 w-6 shrink-0 rounded-full border border-black/15"
                            style={{ backgroundColor: pal.hex }}
                          />
                          <span className="truncate text-xs font-semibold text-[#171717] dark:text-[#F5F1EB]">
                            {pal.nameBn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom HEX Input */}
                <div className="rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <label className="mb-2 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    কাস্টম HEX রঙ
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={state.background.color}
                      onChange={(e) => updateBackground({ color: e.target.value })}
                      className="h-11 w-14 cursor-pointer rounded-xl border border-black/15 bg-transparent"
                    />
                    <input
                      type="text"
                      value={state.background.color}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                          updateBackground({ color: val });
                        }
                      }}
                      placeholder="#F5F1EB"
                      className="min-h-[44px] flex-1 rounded-xl border border-black/15 bg-white px-3 font-mono text-sm text-[#171717] dark:border-white/15 dark:bg-[#1E1C1A] dark:text-[#F5F1EB]"
                    />
                  </div>
                </div>

                {/* Paper / Vintage / Dark Textures */}
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    পেপার ও ভিন্টেজ টেক্সচার
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {TEXTURE_PRESETS.map((tx) => {
                      const active = state.background.texture === tx.id;
                      return (
                        <button
                          key={tx.id}
                          type="button"
                          onClick={() =>
                            updateBackground({
                              mode: tx.id === 'none' ? 'solid' : 'texture',
                              texture: tx.id,
                            })
                          }
                          className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold ${
                            active
                              ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                              : 'border-black/10 bg-[#FAF8F5] text-[#171717] dark:border-white/10 dark:bg-[#262320] dark:text-[#F5F1EB]'
                          }`}
                        >
                          {tx.labelBn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Background Image Upload */}
                <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      নিজের ছবি পটভূমিতে যোগ করুন
                    </span>
                    {state.background.mode === 'image' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateBackground({
                            mode: 'solid',
                            imageAssetId: undefined,
                            overlayOpacity: 0,
                          })
                        }
                        className="text-xs font-semibold text-[#8B1E24]"
                      >
                        ছবি সরান
                      </button>
                    )}
                  </div>

                  <input
                    ref={bgInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleUploadBgImage}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bgInputRef.current?.click()}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#8B1E24]/50 bg-white px-4 text-xs font-semibold text-[#8B1E24] hover:bg-[#8B1E24]/5 dark:bg-[#1E1C1A] dark:text-[#E5989B]"
                  >
                    <Upload className="h-4 w-4" />
                    ডিভাইস থেকে ছবি নির্বাচন করুন
                  </button>

                  {uploadedAssets.filter((a) => a.id.startsWith('bg-')).length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pt-1 no-scrollbar">
                      {uploadedAssets
                        .filter((a) => a.id.startsWith('bg-'))
                        .slice(0, 6)
                        .map((asset) => (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() =>
                              updateBackground({
                                mode: 'image',
                                imageAssetId: asset.id,
                              })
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

                  {state.background.mode === 'image' && (
                    <div className="space-y-2.5 pt-2">
                      <div>
                        <div className="mb-1 flex justify-between text-xs tabular-nums">
                          <span>ছবির স্বচ্ছতা (Opacity)</span>
                          <span>{Math.round(state.background.imageOpacity * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.1}
                          max={1}
                          step={0.05}
                          value={state.background.imageOpacity}
                          onChange={(e) =>
                            updateBackground({ imageOpacity: Number(e.target.value) })
                          }
                          className="h-2 w-full accent-[#8B1E24]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs tabular-nums">
                      <span>ওভারলে পর্দা (লেখা স্পষ্ট করতে)</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={state.background.overlayColor}
                          onChange={(e) =>
                            updateBackground({ overlayColor: e.target.value })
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
                        updateBackground({ overlayOpacity: Number(e.target.value) })
                      }
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: STICKERS */}
            {activeTab === 'stickers' && (
              <div className="space-y-5">
                {/* Selected Sticker Inspector */}
                {selectedSticker && (
                  <div className="space-y-3 rounded-xl border border-[#8B1E24]/30 bg-[#8B1E24]/[0.04] p-3.5 dark:border-[#E5989B]/30">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#8B1E24] dark:text-[#E5989B]">
                        নির্বাচিত স্টিকার: {selectedSticker.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onChangeState(
                              {
                                ...state,
                                stickers: state.stickers.filter(
                                  (s) => s.id !== selectedSticker.id
                                ),
                              },
                              true
                            );
                            setSelectedStickerId(null);
                          }}
                          className="flex min-h-[34px] items-center gap-1 rounded-lg bg-[#8B1E24] px-2.5 text-xs font-semibold text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          মুছুন
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedStickerId(null)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/5 dark:bg-white/10"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#6D635A] dark:text-[#ACA298]">
                      প্রিভিউয়ের ওপর আঙুল দিয়ে টেনে স্টিকারের জায়গা পরিবর্তন করতে পারবেন।
                    </p>

                    <div className="space-y-2.5">
                      <div>
                        <div className="mb-1 flex justify-between text-xs tabular-nums">
                          <span>আকার (Size)</span>
                          <span>{selectedSticker.size}px</span>
                        </div>
                        <input
                          type="range"
                          min={28}
                          max={280}
                          value={selectedSticker.size}
                          onChange={(e) =>
                            updateSticker(selectedSticker.id, { size: Number(e.target.value) })
                          }
                          className="h-2 w-full accent-[#8B1E24]"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-xs tabular-nums">
                          <span className="flex items-center gap-1">
                            <RotateCw className="h-3 w-3" /> ঘোরানো (Rotation)
                          </span>
                          <span>{selectedSticker.rotation}°</span>
                        </div>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          value={selectedSticker.rotation}
                          onChange={(e) =>
                            updateSticker(selectedSticker.id, {
                              rotation: Number(e.target.value),
                            })
                          }
                          className="h-2 w-full accent-[#8B1E24]"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-xs tabular-nums">
                          <span>স্বচ্ছতা (Opacity)</span>
                          <span>{Math.round(selectedSticker.opacity * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.1}
                          max={1}
                          step={0.05}
                          value={selectedSticker.opacity}
                          onChange={(e) =>
                            updateSticker(selectedSticker.id, {
                              opacity: Number(e.target.value),
                            })
                          }
                          className="h-2 w-full accent-[#8B1E24]"
                        />
                      </div>

                      {selectedSticker.stickerId !== 'custom' && (
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-semibold">স্টিকারের রঙ</span>
                          <div className="flex items-center gap-1.5">
                            {['#8B1E24', '#8B735E', '#171717', '#FFFFFF', '#D4A853'].map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => updateSticker(selectedSticker.id, { color: c })}
                                style={{ backgroundColor: c }}
                                className={`h-6 w-6 rounded-full border ${
                                  selectedSticker.color === c
                                    ? 'border-[#8B1E24] ring-2 ring-[#8B1E24]/30'
                                    : 'border-black/20'
                                }`}
                              />
                            ))}
                            <input
                              type="color"
                              value={selectedSticker.color}
                              onChange={(e) =>
                                updateSticker(selectedSticker.id, { color: e.target.value })
                              }
                              className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Active Stickers List */}
                {state.stickers.length > 0 && (
                  <div>
                    <label className="mb-2 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      পোস্টে ব্যবহৃত স্টিকার ({state.stickers.length})
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {state.stickers.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSelectedStickerId(st.id)}
                          className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium ${
                            selectedStickerId === st.id
                              ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                              : 'border-black/15 bg-[#FAF8F5] text-[#171717] dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Built-in Sticker Library */}
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    বিল্ট-ইন সাজসজ্জা ও স্টিকার (যোগ করতে ট্যাপ করুন)
                  </label>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {BUILT_IN_STICKERS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => addBuiltInSticker(st.id)}
                        className="flex min-h-[74px] flex-col items-center justify-center gap-1 rounded-xl border border-black/10 bg-[#FAF8F5] p-2 transition-colors hover:border-[#8B1E24] dark:border-white/10 dark:bg-[#262320]"
                      >
                        <svg viewBox="0 0 100 100" className="h-8 w-8">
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
                        <span className="truncate text-[10px] font-medium text-[#171717] dark:text-[#F5F1EB]">
                          {st.labelBn}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom PNG/JPG Sticker Upload */}
                <div>
                  <input
                    ref={stickerInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleUploadCustomSticker}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => stickerInputRef.current?.click()}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#8B1E24]/50 bg-[#FAF8F5] px-4 text-xs font-semibold text-[#8B1E24] dark:bg-[#262320] dark:text-[#E5989B]"
                  >
                    <Upload className="h-4 w-4" />
                    নিজস্ব PNG/JPG স্টিকার আপলোড করুন
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: BRANDING */}
            {activeTab === 'branding' && (
              <div className="space-y-4">
                {isLiteraryMode && (
                  <p className="rounded-xl border border-[#8B1E24]/20 bg-[#FAF6F0] px-3.5 py-2.5 text-xs leading-relaxed text-[#6F5643] dark:border-[#E5989B]/20 dark:bg-[#24201E] dark:text-[#CFC6BC]">
                    এই চিত্রিত টেমপ্লেটে ব্র্যান্ডের নাম ও ট্যাগলাইন উপরের সাহিত্যিক হেডারে প্রদর্শিত হয়। এটি লুকাতে চাইলে &ldquo;পটভূমি&rdquo; ট্যাব থেকে &ldquo;শীর্ষ শিরোনাম&rdquo; বন্ধ করতে পারেন।
                  </p>
                )}
                <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      ব্র্যান্ডের নাম দেখান
                    </span>
                    <button
                      type="button"
                      onClick={() => updateBranding({ showBrand: !state.branding.showBrand })}
                      className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold ${
                        state.branding.showBrand
                          ? 'bg-[#8B1E24] text-white'
                          : 'border border-black/15 text-[#5C534A] dark:border-white/15 dark:text-[#CFC6BC]'
                      }`}
                    >
                      {state.branding.showBrand ? 'দৃশ্যমান' : 'লুকানো'}
                    </button>
                  </div>

                  <input
                    type="text"
                    value={state.branding.brandName}
                    onChange={(e) => updateBranding({ brandName: e.target.value })}
                    placeholder="অব্যক্ত উপাখ্যান"
                    className="min-h-[44px] w-full rounded-xl border border-black/15 bg-white px-3 text-sm text-[#171717] dark:border-white/15 dark:bg-[#1E1C1A] dark:text-[#F5F1EB]"
                  />

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      ট্যাগলাইন দেখান
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateBranding({ showTagline: !state.branding.showTagline })
                      }
                      className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold ${
                        state.branding.showTagline
                          ? 'bg-[#8B1E24] text-white'
                          : 'border border-black/15 text-[#5C534A] dark:border-white/15 dark:text-[#CFC6BC]'
                      }`}
                    >
                      {state.branding.showTagline ? 'দৃশ্যমান' : 'লুকানো'}
                    </button>
                  </div>

                  <input
                    type="text"
                    value={state.branding.tagline}
                    onChange={(e) => updateBranding({ tagline: e.target.value })}
                    placeholder="মনের কথা, জীবনের গল্প"
                    className="min-h-[44px] w-full rounded-xl border border-black/15 bg-white px-3 text-sm text-[#171717] dark:border-white/15 dark:bg-[#1E1C1A] dark:text-[#F5F1EB]"
                  />
                </div>

                {/* Branding Symbol */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    ব্র্যান্ড চিহ্ন
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[
                      { id: 'none', label: 'নেই' },
                      { id: 'heart', label: '♡' },
                      { id: 'feather', label: '❦' },
                      { id: 'star', label: '✦' },
                      { id: 'rose', label: '✿' },
                    ].map((sym) => (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() =>
                          updateBranding({ symbol: sym.id as BrandingSymbol })
                        }
                        className={`min-h-[42px] rounded-xl border text-sm font-semibold ${
                          state.branding.symbol === sym.id
                            ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                            : 'border-black/15 bg-[#FAF8F5] dark:border-white/15 dark:bg-[#262320]'
                        }`}
                      >
                        {sym.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Footer Position */}
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    ফুটারের অবস্থান
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'bottom-center', label: 'নিচে মাঝে' },
                      { id: 'bottom-left', label: 'নিচে বামে' },
                      { id: 'bottom-right', label: 'নিচে ডানে' },
                      { id: 'top-center', label: 'উপরে মাঝে' },
                    ].map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() =>
                          updateBranding({ position: pos.id as BrandingPosition })
                        }
                        className={`min-h-[42px] rounded-xl border text-xs font-semibold ${
                          state.branding.position === pos.id
                            ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                            : 'border-black/15 bg-[#FAF8F5] dark:border-white/15 dark:bg-[#262320]'
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color & Size */}
                <div className="space-y-3 rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">ব্র্যান্ডের রঙ</span>
                    <input
                      type="color"
                      value={state.branding.color}
                      onChange={(e) => updateBranding({ color: e.target.value })}
                      className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                      <span>ফুটার সাইজ</span>
                      <span>{state.branding.fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={42}
                      value={state.branding.fontSize}
                      onChange={(e) => updateBranding({ fontSize: Number(e.target.value) })}
                      className="h-2 w-full accent-[#8B1E24]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSaveDefaultBranding(state.branding.brandName, state.branding.tagline)
                  }
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#8B1E24]/35 bg-white px-4 text-xs font-semibold text-[#8B1E24] hover:bg-[#8B1E24]/5 dark:bg-[#262320] dark:text-[#E5989B]"
                >
                  <Check className="h-4 w-4" />
                  ডিফল্ট ব্র্যান্ড হিসেবে সেটিংসে সংরক্ষণ করুন
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save As Reusable Template Modal */}
      {showTemplateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-[#1E1C1A]">
            <h3 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
              নিজস্ব টেমপ্লেট হিসেবে সংরক্ষণ
            </h3>
            <p className="mt-1 text-xs text-[#6D635A] dark:text-[#ACA298]">
              এই লেআউট, ফন্ট ও রঙ ভবিষ্যতে যেকোনো পোস্টে পুনরায় ব্যবহার করতে পারবেন।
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
                  await onSaveAsTemplate(tplName.trim() || 'আমার টেমপ্লেট', tplCategory);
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
