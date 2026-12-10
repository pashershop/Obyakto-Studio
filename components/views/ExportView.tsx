'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileImage,
  Loader2,
  Share2,
} from 'lucide-react';
import { exportCanvasToBlob } from '@/editor/canvasRenderer';
import { getNextExportFilename } from '@/storage/settingsStorage';
import {
  CANVAS_SIZES,
  CanvasSizeId,
  ExportFormat,
  PostDesignState,
  StoredAsset,
} from '@/types/studio';

interface ExportViewProps {
  state: PostDesignState;
  defaultFormat: ExportFormat;
  defaultJpgQuality: number;
  assetsMap: Map<string, StoredAsset>;
  onChangeCanvasSize: (size: CanvasSizeId) => void;
  onBackToEditor: () => void;
  onShowToast: (msg: string, isError?: boolean) => void;
}

export const ExportView: React.FC<ExportViewProps> = ({
  state,
  defaultFormat,
  defaultJpgQuality,
  assetsMap,
  onChangeCanvasSize,
  onBackToEditor,
  onShowToast,
}) => {
  const [format, setFormat] = useState<ExportFormat>(defaultFormat);
  const [jpgQuality, setJpgQuality] = useState<number>(defaultJpgQuality);
  const [rendering, setRendering] = useState(true);
  const [exportError, setExportError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [blobData, setBlobData] = useState<Blob | null>(null);
  const [dims, setDims] = useState<{ width: number; height: number }>({
    width: 1080,
    height: 1080,
  });
  const [downloadedName, setDownloadedName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const runRender = async () => {
      await Promise.resolve();
      if (cancelled) return;
      setRendering(true);
      setExportError(null);
      setDownloadedName(null);
      try {
        const res = await exportCanvasToBlob(state, format, jpgQuality, assetsMap);
        if (cancelled) return;
        setPreviewUrl(res.dataUrl);
        setBlobData(res.blob);
        setDims({ width: res.width, height: res.height });
        setRendering(false);
      } catch {
        if (cancelled) return;
        setExportError('ছবি রেন্ডার করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
        setRendering(false);
      }
    };

    void runRender();

    return () => {
      cancelled = true;
    };
  }, [state, format, jpgQuality, assetsMap]);

  const handleDownload = () => {
    if (!blobData) {
      onShowToast('ছবি এখনো তৈরি হচ্ছে, একটু অপেক্ষা করুন।', true);
      return;
    }
    try {
      const filename = getNextExportFilename(format);
      const url = URL.createObjectURL(blobData);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setDownloadedName(filename);
      onShowToast(`ছবিটি ডাউনলোড হয়েছে: ${filename}`);
    } catch {
      onShowToast('ডাউনলোড ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।', true);
    }
  };

  const handleShare = async () => {
    if (!blobData) {
      onShowToast('ছবি এখনো তৈরি হচ্ছে, একটু অপেক্ষা করুন।', true);
      return;
    }

    const filename = downloadedName || getNextExportFilename(format);
    const file = new File([blobData], filename, {
      type: format === 'jpg' ? 'image/jpeg' : 'image/png',
    });

    if (
      typeof navigator !== 'undefined' &&
      'share' in navigator &&
      (!('canShare' in navigator) || navigator.canShare({ files: [file] }))
    ) {
      try {
        await navigator.share({
          files: [file],
          title:
            state.text.heading ||
            state.imageOverlay?.layers?.[0]?.text?.slice(0, 60) ||
            'অব্যক্ত উপাখ্যান',
          text: state.branding.brandName || 'অব্যক্ত উপাখ্যান',
        });
        onShowToast('শেয়ার সম্পন্ন হয়েছে');
        return;
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      }
    }

    // Fallback: download directly with helpful message
    onShowToast('আপনার ব্রাউজারে সরাসরি শেয়ার সাপোর্ট নেই—ছবিটি ডাউনলোড করা হচ্ছে।');
    handleDownload();
  };

  const fileSizeKB = blobData ? Math.round(blobData.size / 1024) : 0;

  return (
    <div className="min-h-screen bg-[#F5F1EB] pb-12 dark:bg-[#141312]">
      <header className="sticky top-0 z-30 border-b border-black/10 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-white/10 dark:bg-[#1E1C1A]/95">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <button
            type="button"
            onClick={onBackToEditor}
            className="flex min-h-[42px] items-center gap-2 rounded-xl px-2 text-sm font-semibold text-[#171717] hover:bg-black/5 dark:text-[#F5F1EB]"
          >
            <ArrowLeft className="h-5 w-5" />
            এডিটরে ফিরে যান
          </button>
          <span className="text-sm font-bold text-[#8B1E24] dark:text-[#E5989B]">
            উচ্চ-রেজুলেশন এক্সপোর্ট
          </span>
        </div>
      </header>

      <div className="mx-auto mt-5 grid max-w-4xl grid-cols-1 gap-6 px-4 md:grid-cols-2">
        {/* Rendered Image Preview */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-black/10 bg-[#EAE4DA] p-4 dark:border-white/10 dark:bg-[#1E1C1A]">
          {rendering ? (
            <div className="flex h-72 flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-[#8B1E24]" />
              <p className="text-xs font-medium text-[#5C534A] dark:text-[#CFC6BC]">
                {dims.width}×{dims.height} পিক্সেলে ছবি তৈরি হচ্ছে...
              </p>
            </div>
          ) : exportError ? (
            <div className="p-6 text-center text-sm text-[#8B1E24]">{exportError}</div>
          ) : (
            <div className="w-full max-w-[340px] overflow-hidden rounded-xl shadow-lg ring-1 ring-black/15">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="এক্সপোর্ট প্রিভিউ"
                className="block h-auto w-full object-contain"
              />
            </div>
          )}

          {!rendering && !exportError && (
            <div className="mt-3 flex items-center gap-3 text-xs text-[#5C534A] dark:text-[#CFC6BC] tabular-nums">
              <span className="flex items-center gap-1">
                <FileImage className="h-3.5 w-3.5" />
                {dims.width} × {dims.height} px
              </span>
              <span>·</span>
              <span>{fileSizeKB} KB</span>
              <span>·</span>
              <span className="uppercase">{format}</span>
            </div>
          )}
        </div>

        {/* Export Options & Actions */}
        <div className="space-y-5 rounded-2xl border border-black/10 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#1E1C1A]">
          <div>
            <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
              ছবির সাইজ ও ফরম্যাট
            </h2>
            <p className="mt-0.5 text-xs text-[#6D635A] dark:text-[#ACA298]">
              এক্সপোর্টের আগে প্রয়োজন হলে মাপ বা ফরম্যাট বদলাতে পারেন
            </p>
          </div>

          {/* Canvas Size Switcher */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
              পোস্টের মাপ
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(CANVAS_SIZES) as CanvasSizeId[]).map((sid) => {
                const spec = CANVAS_SIZES[sid];
                const active = state.canvasSize === sid;
                return (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => onChangeCanvasSize(sid)}
                    className={`min-h-[54px] rounded-xl border p-2 text-center transition-colors ${
                      active
                        ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                        : 'border-black/15 bg-[#FAF8F5] text-[#171717] dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]'
                    }`}
                  >
                    <span className="block text-xs font-bold">{spec.ratioLabel}</span>
                    <span className="mt-0.5 block text-[10px] opacity-80 tabular-nums">
                      {spec.width}×{spec.height}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Format Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
              ফাইল ফরম্যাট
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'png', label: 'PNG (সর্বোচ্চ স্বচ্ছ মান)' },
                { id: 'jpg', label: 'JPG (কম ফাইলের আকার)' },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setFormat(fmt.id as ExportFormat)}
                  className={`min-h-[46px] rounded-xl border px-3 text-xs font-semibold ${
                    format === fmt.id
                      ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                      : 'border-black/15 bg-[#FAF8F5] text-[#171717] dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          {/* JPG Quality */}
          {format === 'jpg' && (
            <div className="rounded-xl border border-black/10 bg-[#FAF8F5] p-3.5 dark:border-white/10 dark:bg-[#262320]">
              <div className="mb-1 flex justify-between text-xs font-semibold tabular-nums">
                <span>JPG কোয়ালিটি</span>
                <span>{Math.round(jpgQuality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1}
                step={0.02}
                value={jpgQuality}
                onChange={(e) => setJpgQuality(Number(e.target.value))}
                className="h-2 w-full accent-[#8B1E24]"
              />
            </div>
          )}

          {downloadedName && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>সংরক্ষিত হয়েছে: {downloadedName}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={rendering || !!exportError}
              onClick={handleDownload}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#8B1E24] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#73161B] disabled:opacity-50"
            >
              <Download className="h-5 w-5" />
              ছবি ডাউনলোড করুন
            </button>

            <button
              type="button"
              disabled={rendering || !!exportError}
              onClick={handleShare}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-black/15 bg-[#F5F1EB] px-5 text-sm font-semibold text-[#171717] hover:bg-[#EAE3D7] disabled:opacity-50 dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]"
            >
              <Share2 className="h-4 w-4" />
              শেয়ার করুন
            </button>

            <button
              type="button"
              onClick={onBackToEditor}
              className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-transparent px-4 text-xs font-semibold text-[#6D635A] hover:text-[#171717] dark:text-[#ACA298] dark:hover:text-[#F5F1EB]"
            >
              এডিটরে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
