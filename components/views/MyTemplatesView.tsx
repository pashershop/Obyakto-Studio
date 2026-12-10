'use client';

import React, { useRef, useState } from 'react';
import {
  Check,
  Edit3,
  ImagePlus,
  Layers,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PostCanvasPreview } from '@/components/PostCanvasPreview';
import { CustomTemplate, StoredAsset } from '@/types/studio';
import { formatBytesBn, optimizeUploadedImage } from '@/utils/imageHelpers';

interface MyTemplatesViewProps {
  templateAssets: StoredAsset[];
  reusableImageTemplates: CustomTemplate[];
  assetsMap: Map<string, StoredAsset>;
  onUploadTemplateAsset: (asset: StoredAsset) => Promise<void>;
  onEditTemplateAsset: (asset: StoredAsset) => void;
  onDeleteTemplateAsset: (id: string) => Promise<void>;
  onUseReusableTemplate: (tpl: CustomTemplate) => void;
  onDeleteReusableTemplate: (id: string) => void;
  onShowToast: (msg: string, isError?: boolean) => void;
}

export const MyTemplatesView: React.FC<MyTemplatesViewProps> = ({
  templateAssets,
  reusableImageTemplates,
  assetsMap,
  onUploadTemplateAsset,
  onEditTemplateAsset,
  onDeleteTemplateAsset,
  onUseReusableTemplate,
  onDeleteReusableTemplate,
  onShowToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [deleteAssetTarget, setDeleteAssetTarget] = useState<StoredAsset | null>(null);
  const [deleteTplTarget, setDeleteTplTarget] = useState<CustomTemplate | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsUploading(true);
    let successCount = 0;
    let firstUploaded: StoredAsset | null = null;

    try {
      for (const file of Array.from(fileList)) {
        try {
          const optimized = await optimizeUploadedImage(file, 2160);
          const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || 'আপলোড করা টেমপ্লেট';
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
          await onUploadTemplateAsset(asset);
          if (!firstUploaded) firstUploaded = asset;
          successCount += 1;
        } catch (err) {
          onShowToast(err instanceof Error ? err.message : `"${file.name}" আপলোড করা যায়নি।`, true);
        }
      }

      if (successCount > 0) {
        onShowToast(
          successCount === 1
            ? 'টেমপ্লেট ছবি সফলভাবে সংরক্ষিত হয়েছে'
            : `${successCount}টি টেমপ্লেট ছবি সফলভাবে সংরক্ষিত হয়েছে`
        );
        if (fileList.length === 1 && firstUploaded) {
          onEditTemplateAsset(firstUploaded);
        }
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-24 pt-4 sm:px-6 lg:pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#171717] dark:text-[#F5F1EB]">
            আমার টেমপ্লেট
          </h1>
          <p className="text-xs text-[#6D635A] dark:text-[#ACA298]">
            নিজের ডিজাইন করা ছবি (JPG, PNG, WebP) আপলোড করে তার ওপর বাংলা লেখা ও স্তর সাজান — সব ছবি ডিভাইসে অফলাইনে সংরক্ষিত থাকবে
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/jpg,image/webp"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />

        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#8B1E24] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#73161B] disabled:opacity-60 whitespace-nowrap"
        >
          <ImagePlus className="h-4 w-4" />
          {isUploading ? 'আপলোড হচ্ছে...' : 'নতুন ছবি আপলোড করুন'}
        </button>
      </div>

      {/* Multi-file Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
          isDraggingOver
            ? 'border-[#8B1E24] bg-[#8B1E24]/8 dark:border-[#E5989B]'
            : 'border-[#8B735E]/35 bg-white/80 hover:border-[#8B1E24]/60 dark:border-white/15 dark:bg-[#1E1C1A]/80'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#8B1E24] dark:bg-[#2A2623] dark:text-[#E5989B]">
          <Upload className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
          একাধিক টেমপ্লেট ছবি একসাথে আপলোড করতে ট্যাপ করুন
        </p>
        <p className="mt-1 text-xs text-[#6D635A] dark:text-[#ACA298]">
          JPG · JPEG · PNG · WebP সাপোর্টেড — আসল অনুপাত অক্ষুণ্ণ রেখে IndexedDB-তে সংরক্ষিত হয়
        </p>
      </div>

      {/* Uploaded Template Images Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
            আপলোড করা টেমপ্লেট ছবি ({templateAssets.length})
          </h2>
        </div>

        {templateAssets.length === 0 ? (
          <div className="rounded-xl border border-black/10 bg-white/70 p-6 text-center dark:border-white/10 dark:bg-[#1E1C1A]/70">
            <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F1EB]">
              এখনো কোনো টেমপ্লেট ছবি আপলোড করা হয়নি
            </p>
            <p className="mt-1 text-xs text-[#6D635A] dark:text-[#ACA298]">
              ওপরের বোতাম থেকে আপনার তৈরি করা ব্যাকগ্রাউন্ড বা পোস্টার ছবি নির্বাচন করুন।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {templateAssets.map((asset) => (
              <div
                key={asset.id}
                className="flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white shadow-2xs dark:border-white/10 dark:bg-[#1E1C1A]"
              >
                <button
                  type="button"
                  onClick={() => onEditTemplateAsset(asset)}
                  className="relative aspect-[4/5] w-full overflow-hidden border-b border-black/5 bg-[#F5F1EB] dark:border-white/5 dark:bg-[#141312]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.dataUrl}
                    alt={asset.name}
                    className="h-full w-full object-contain"
                  />
                </button>

                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <h3 className="truncate text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      {asset.name}
                    </h3>
                    <p className="mt-1 truncate text-[11px] text-[#8B735E] dark:text-[#A99F95] tabular-nums">
                      {asset.width && asset.height ? `${asset.width}×${asset.height} px` : 'ছবি'} ·{' '}
                      {formatBytesBn(asset.fileSize)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditTemplateAsset(asset)}
                      className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#8B1E24] px-2.5 text-xs font-semibold text-white hover:bg-[#73161B]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      সম্পাদনা
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteAssetTarget(asset)}
                      aria-label="মুছে ফেলুন"
                      title="মুছে ফেলুন"
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 text-[#8B1E24] hover:bg-[#8B1E24]/10 dark:border-white/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reusable Image-Overlay Custom Templates (saved from Image Overlay Editor) */}
      {reusableImageTemplates.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
            <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
              পুনর্ব্যবহারযোগ্য ছবি-টেমপ্লেট লেআউট ({reusableImageTemplates.length})
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {reusableImageTemplates.map((ct) => (
              <div
                key={ct.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#8B1E24]/20 bg-white dark:border-[#E5989B]/20 dark:bg-[#1E1C1A]"
              >
                <div className="w-full overflow-hidden border-b border-black/5 bg-[#F5F1EB] dark:border-white/5">
                  {ct.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ct.thumbnail}
                      alt={ct.name}
                      className="aspect-[4/5] w-full object-cover"
                    />
                  ) : (
                    <PostCanvasPreview state={ct.state} assetsMap={assetsMap} renderWidth={280} />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <h3 className="truncate text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      {ct.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#8B735E] dark:text-[#A99F95]">
                      <Sparkles className="mr-1 inline h-3 w-3" />
                      সেভ করা লেআউট · {ct.category}
                    </p>
                  </div>
                  <div className="mt-2.5 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUseReusableTemplate(ct)}
                      className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-lg bg-[#8B1E24] px-2 text-xs font-semibold text-white hover:bg-[#73161B]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      ব্যবহার করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTplTarget(ct)}
                      aria-label="মুছে ফেলুন"
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 text-[#8B1E24] dark:border-white/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Confirm Delete Uploaded Template Asset */}
      <ConfirmDialog
        open={!!deleteAssetTarget}
        title="টেমপ্লেট ছবিটি মুছে ফেলবেন?"
        description={`"${deleteAssetTarget?.name || ''}" ছবিটি ডিভাইস থেকে স্থায়ীভাবে মুছে যাবে।`}
        confirmLabel="হ্যাঁ, মুছে ফেলুন"
        onConfirm={() => {
          if (deleteAssetTarget) {
            void onDeleteTemplateAsset(deleteAssetTarget.id);
          }
          setDeleteAssetTarget(null);
        }}
        onCancel={() => setDeleteAssetTarget(null)}
      />

      {/* Confirm Delete Reusable Image Template */}
      <ConfirmDialog
        open={!!deleteTplTarget}
        title="সেভ করা টেমপ্লেট মুছে ফেলবেন?"
        description={`"${deleteTplTarget?.name || ''}" টেমপ্লেট লেআউটটি মুছে ফেলা হবে।`}
        confirmLabel="হ্যাঁ, মুছে ফেলুন"
        onConfirm={() => {
          if (deleteTplTarget) onDeleteReusableTemplate(deleteTplTarget.id);
          setDeleteTplTarget(null);
        }}
        onCancel={() => setDeleteTplTarget(null)}
      />
    </div>
  );
};
