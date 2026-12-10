'use client';

import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  FolderHeart,
  ImagePlus,
  Layers,
  PenLine,
  Plus,
  Sparkles,
} from 'lucide-react';
import { PostCanvasPreview } from '@/components/PostCanvasPreview';
import {
  BUILT_IN_TEMPLATES,
  ILLUSTRATED_LITERARY_TEMPLATES,
} from '@/templates/builtInTemplates';
import {
  PostDesignState,
  PostTemplate,
  SavedProject,
  StoredAsset,
  TEMPLATE_CATEGORIES,
  TemplateCategory,
} from '@/types/studio';
import { formatShortDateBn } from '@/utils/dateFormat';

interface HomeViewProps {
  projects: SavedProject[];
  assetsMap: Map<string, StoredAsset>;
  hasDraft: boolean;
  onCreateBlank: (canvasSize?: 'square' | 'portrait' | 'story') => void;
  onResumeDraft: () => void;
  onPreviewTemplate: (template: PostTemplate) => void;
  onQuickUseTemplate: (template: PostTemplate, canvasSize?: 'square' | 'portrait' | 'story') => void;
  onOpenCategory: (category: TemplateCategory) => void;
  onEditProject: (project: SavedProject) => void;
  onOpenTab: (tab: 'templates' | 'my-templates' | 'designs') => void;
}

const QUICK_CREATE_OPTIONS: Array<{
  id: string;
  labelBn: string;
  subBn: string;
  templateId: string;
  canvasSize?: 'square' | 'portrait' | 'story';
  bgHex: string;
  textHex: string;
}> = [
  {
    id: 'qc-cream',
    labelBn: 'ক্রিম কাগজের চিঠি',
    subBn: 'স্কয়ার ১:১',
    templateId: 'classic-cream-paper',
    canvasSize: 'square',
    bgHex: '#F5F1EB',
    textHex: '#171717',
  },
  {
    id: 'qc-red',
    labelBn: 'রক্তিম ভালোবাসা',
    subBn: 'স্কয়ার ১:১',
    templateId: 'deep-red-romantic',
    canvasSize: 'square',
    bgHex: '#8B1E24',
    textHex: '#FAF6F0',
  },
  {
    id: 'qc-long',
    labelBn: 'দীর্ঘ লেখা / গল্প',
    subBn: 'পোর্ট্রেট ৪:৫',
    templateId: 'long-text-editorial',
    canvasSize: 'portrait',
    bgHex: '#F5F1EB',
    textHex: '#171717',
  },
  {
    id: 'qc-dark',
    labelBn: 'রাতের ডায়েরি',
    subBn: 'স্কয়ার ১:১',
    templateId: 'dark-mode-quote',
    canvasSize: 'square',
    bgHex: '#141518',
    textHex: '#F5F1EB',
  },
  {
    id: 'qc-story',
    labelBn: 'স্টোরি / রিল কার্ড',
    subBn: '৯:১৬ ভার্টিক্যাল',
    templateId: 'minimal-bengali-typography',
    canvasSize: 'story',
    bgHex: '#FAF8F5',
    textHex: '#171717',
  },
  {
    id: 'qc-green',
    labelBn: 'সবুজের কবিতা',
    subBn: 'স্কয়ার ১:১',
    templateId: 'nature-and-poetry',
    canvasSize: 'square',
    bgHex: '#1B3B2B',
    textHex: '#F5F1EB',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  projects,
  assetsMap,
  hasDraft,
  onCreateBlank,
  onResumeDraft,
  onPreviewTemplate,
  onQuickUseTemplate,
  onOpenCategory,
  onEditProject,
  onOpenTab,
}) => {
  const popularTemplates = BUILT_IN_TEMPLATES.filter((t) => t.isPopular).slice(0, 6);
  const featuredIllustrated = ILLUSTRATED_LITERARY_TEMPLATES.slice(0, 6);
  const recentProjects = projects.slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 pb-24 pt-4 sm:px-6 lg:pb-12">
      {/* Main Welcome Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-[#8B735E]/20 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#1E1C1A] sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-2.5">
            <p className="text-xs font-semibold tracking-wide text-[#8B1E24] dark:text-[#E5989B]">
              অব্যক্ত উপাখ্যান · মনের কথা, জীবনের গল্প
            </p>
            <h1 className="text-2xl font-bold leading-snug text-[#171717] text-balance dark:text-[#F5F1EB] sm:text-3xl">
              আপনার অনুভূতিকে দিন নিজের ভাষা
            </h1>
            <p className="text-sm leading-relaxed text-[#5C534A] dark:text-[#BDB4AA]">
              কবিতা, ভালোবাসা, অভিমান কিংবা দীর্ঘ জীবনের গল্প—সহজেই তৈরি করুন বাংলা সোশ্যাল মিডিয়া পোস্টার সম্পূর্ণ অফলাইনে।
            </p>
          </div>

          <div className="flex flex-col gap-2.5 shrink-0 sm:items-end">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onCreateBlank('square')}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#8B1E24] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:bg-[#74181D] active:scale-[0.98] whitespace-nowrap"
              >
                <Plus className="h-5 w-5" />
                নতুন পোস্ট তৈরি করুন
              </button>

              {hasDraft && (
                <button
                  type="button"
                  onClick={onResumeDraft}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#8B735E]/35 bg-[#F5F1EB] px-4 py-3 text-sm font-medium text-[#171717] transition-colors hover:bg-[#EDE6DA] dark:border-white/15 dark:bg-[#2A2623] dark:text-[#F5F1EB] whitespace-nowrap"
                >
                  <PenLine className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
                  খসড়া চালিয়ে যান
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenTab('my-templates')}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#8B1E24]/35 bg-[#FAF6F0] px-4 py-2.5 text-xs font-semibold text-[#8B1E24] transition-colors hover:bg-[#8B1E24]/8 dark:border-[#E5989B]/35 dark:bg-[#262220] dark:text-[#E5989B] whitespace-nowrap"
            >
              <ImagePlus className="h-4 w-4" />
              ছবি আপলোড করে পোস্ট তৈরি করুন
            </button>
          </div>
        </div>
      </section>

      {/* Quick Create */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB] sm:text-lg">
            দ্রুত তৈরি করুন
          </h2>
          <span className="text-xs text-[#8B735E] dark:text-[#B8AAA0]">এক ট্যাপে শুরু</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_CREATE_OPTIONS.map((item) => {
            const tpl = BUILT_IN_TEMPLATES.find((t) => t.id === item.templateId);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (tpl) onQuickUseTemplate(tpl, item.canvasSize);
                  else onCreateBlank(item.canvasSize);
                }}
                className="group flex min-h-[82px] flex-col justify-between rounded-xl border border-black/10 p-3.5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98] dark:border-white/10"
                style={{ backgroundColor: item.bgHex, color: item.textHex }}
              >
                <span className="flex w-full items-center justify-between">
                  <Sparkles className="h-4 w-4 opacity-70" />
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-80" />
                </span>
                <span className="mt-2 block">
                  <span className="block text-xs font-bold leading-snug">{item.labelBn}</span>
                  <span className="mt-0.5 block text-[11px] opacity-75">{item.subBn}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Illustrated Literary Collection Showcase */}
      <section className="space-y-3 rounded-2xl border border-[#8B1E24]/20 bg-[#FAF6F0] p-4 dark:border-[#E5989B]/20 dark:bg-[#1C1917] sm:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
              <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB] sm:text-lg">
                চিত্রিত প্রিমিয়াম কালেকশন (সাহিত্যিক পোস্টার)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[#6D635A] dark:text-[#ACA298]">
              ভিন্টেজ কাগজ, জলরঙের প্রাকৃতিক দৃশ্য ও দীর্ঘ বাংলা লেখার জন্য ১৫টি বিশেষ ডিজাইন
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCategory('চিত্রিত প্রিমিয়াম')}
            className="min-h-[40px] self-start px-1 text-xs font-semibold text-[#8B1E24] hover:underline dark:text-[#E5989B] sm:self-center whitespace-nowrap"
          >
            সব ১৫টি দেখুন →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {featuredIllustrated.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onPreviewTemplate(tpl)}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#8B735E]/25 bg-white text-left transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#24201E]"
            >
              <span className="block w-full overflow-hidden border-b border-black/5 dark:border-white/5">
                <PostCanvasPreview
                  state={tpl.state}
                  assetsMap={assetsMap}
                  renderWidth={280}
                />
              </span>
              <span className="block w-full p-2.5">
                <span className="block truncate text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                  {tpl.nameBn}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-[#8B1E24] dark:text-[#E5989B]">
                  চিত্রিত · {tpl.category}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Designs */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
            <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB] sm:text-lg">
              সাম্প্রতিক ডিজাইন
            </h2>
          </div>
          {projects.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenTab('designs')}
              className="min-h-[40px] px-2 text-xs font-semibold text-[#8B1E24] hover:underline dark:text-[#E5989B]"
            >
              সব দেখুন ({projects.length})
            </button>
          )}
        </div>

        {recentProjects.length === 0 ? (
          <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-[#8B735E]/35 bg-white/60 p-5 dark:border-white/15 dark:bg-[#1E1C1A]/60 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F1EB]">
                এখনো কোনো ডিজাইন সংরক্ষিত নেই
              </p>
              <p className="mt-0.5 text-xs text-[#6D635A] dark:text-[#ACA298]">
                পছন্দের টেমপ্লেট বেছে নিয়ে প্রথম বাংলা পোস্ট তৈরি করুন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenTab('templates')}
              className="min-h-[44px] rounded-xl border border-[#8B1E24]/30 px-4 py-2 text-xs font-semibold text-[#8B1E24] hover:bg-[#8B1E24]/5 dark:border-[#E5989B]/30 dark:text-[#E5989B] whitespace-nowrap"
            >
              টেমপ্লেট দেখুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {recentProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => onEditProject(proj)}
                className="group flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white text-left transition-shadow hover:shadow-md dark:border-white/10 dark:bg-[#1E1C1A]"
              >
                <span className="relative block aspect-square w-full overflow-hidden bg-[#F5F1EB]">
                  {proj.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={proj.thumbnail}
                      alt={proj.name}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <PostCanvasPreview
                      state={proj.state as PostDesignState}
                      assetsMap={assetsMap}
                      renderWidth={300}
                    />
                  )}
                </span>
                <span className="block w-full p-2.5">
                  <span className="block truncate text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                    {proj.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#8B735E] dark:text-[#A99F95] tabular-nums">
                    {formatShortDateBn(proj.updatedAt)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Template Categories */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
            <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB] sm:text-lg">
              টেমপ্লেট ক্যাটাগরি
            </h2>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onOpenCategory(cat)}
              className="min-h-[42px] shrink-0 rounded-xl border border-[#8B735E]/25 bg-white px-3.5 py-2 text-xs font-medium text-[#171717] transition-colors hover:border-[#8B1E24] hover:text-[#8B1E24] dark:border-white/10 dark:bg-[#1E1C1A] dark:text-[#F5F1EB] dark:hover:border-[#E5989B] whitespace-nowrap"
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Popular Templates */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
            <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB] sm:text-lg">
              জনপ্রিয় টেমপ্লেট
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('templates')}
            className="min-h-[40px] px-2 text-xs font-semibold text-[#8B1E24] hover:underline dark:text-[#E5989B]"
          >
            সব ৩৩টি দেখুন
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {popularTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onPreviewTemplate(tpl)}
              className="group flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white text-left transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-[#1E1C1A]"
            >
              <span className="block w-full overflow-hidden border-b border-black/5 dark:border-white/5">
                <PostCanvasPreview
                  state={tpl.state}
                  assetsMap={assetsMap}
                  renderWidth={280}
                />
              </span>
              <span className="block w-full p-2.5">
                <span className="block truncate text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                  {tpl.nameBn}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-[#8B735E] dark:text-[#A99F95]">
                  {tpl.collection === 'illustrated'
                    ? 'চিত্রিত'
                    : tpl.collection === 'classic'
                      ? 'ক্লাসিক'
                      : 'কালার'}{' '}
                  · {tpl.category}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* My Saved Designs summary banner */}
      <section className="rounded-xl border border-[#8B735E]/20 bg-white p-4 dark:border-white/10 dark:bg-[#1E1C1A] sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#8B1E24] dark:bg-[#2A2623] dark:text-[#E5989B]">
              <FolderHeart className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
                আমার সংরক্ষিত ডিজাইন
              </h3>
              <p className="text-xs text-[#6D635A] dark:text-[#ACA298] tabular-nums">
                ডিভাইসে মোট {projects.length}টি ডিজাইন সংরক্ষিত আছে — ইন্টারনেট ছাড়াই যেকোনো সময় সম্পাদনা ও এক্সপোর্ট করা যাবে।
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('designs')}
            className="min-h-[44px] rounded-xl bg-[#171717] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B2B2B] dark:bg-[#F5F1EB] dark:text-[#171717] whitespace-nowrap"
          >
            আমার ডিজাইন খুলুন
          </button>
        </div>
      </section>
    </div>
  );
};
