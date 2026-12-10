'use client';

import React, { useMemo, useState } from 'react';
import { Check, Eye, Layers, Sparkles, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PostCanvasPreview } from '@/components/PostCanvasPreview';
import { BUILT_IN_TEMPLATES } from '@/templates/builtInTemplates';
import {
  CustomTemplate,
  PostTemplate,
  StoredAsset,
  TEMPLATE_CATEGORIES,
  TemplateCategory,
} from '@/types/studio';

interface TemplatesViewProps {
  selectedCategory: TemplateCategory;
  onSelectCategory: (cat: TemplateCategory) => void;
  customTemplates: CustomTemplate[];
  assetsMap: Map<string, StoredAsset>;
  onUseTemplate: (template: PostTemplate) => void;
  onUseCustomTemplate: (template: CustomTemplate) => void;
  onDeleteCustomTemplate: (id: string) => void;
  onRenameCustomTemplate: (id: string, name: string) => void;
  previewTemplate: PostTemplate | null;
  onSetPreviewTemplate: (template: PostTemplate | null) => void;
}

type CollectionFilter = 'all' | 'illustrated' | 'classic' | 'color' | 'custom';

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  selectedCategory,
  onSelectCategory,
  customTemplates,
  assetsMap,
  onUseTemplate,
  onUseCustomTemplate,
  onDeleteCustomTemplate,
  onRenameCustomTemplate,
  previewTemplate,
  onSetPreviewTemplate,
}) => {
  const [collection, setCollection] = useState<CollectionFilter>('all');
  const [previewCustom, setPreviewCustom] = useState<CustomTemplate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomTemplate | null>(null);
  const [renameTarget, setRenameTarget] = useState<CustomTemplate | null>(null);
  const [renameInput, setRenameInput] = useState('');

  const filteredBuiltIn = useMemo(() => {
    if (collection === 'custom') return [];
    return BUILT_IN_TEMPLATES.filter((t) => {
      const matchCol = collection === 'all' || t.collection === collection;
      const matchCat =
        selectedCategory === 'সব' ||
        (selectedCategory === 'চিত্রিত প্রিমিয়াম'
          ? t.collection === 'illustrated' || t.category === 'চিত্রিত প্রিমিয়াম'
          : t.category === selectedCategory);
      return matchCol && matchCat;
    });
  }, [collection, selectedCategory]);

  const filteredCustom = useMemo(() => {
    if (collection !== 'all' && collection !== 'custom') return [];
    return customTemplates.filter(
      (t) => selectedCategory === 'সব' || t.category === selectedCategory
    );
  }, [collection, customTemplates, selectedCategory]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 pb-24 pt-4 sm:px-6 lg:pb-12">
      {/* Header & Collection Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#171717] dark:text-[#F5F1EB]">
            টেমপ্লেট গ্যালারি
          </h1>
          <p className="text-xs text-[#6D635A] dark:text-[#ACA298]">
            চিত্রিত প্রিমিয়াম, ক্লাসিক ও কালার কালেকশনের ৩৩টি বাংলা পোস্ট ডিজাইন
          </p>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-black/5 p-1 dark:bg-white/10 no-scrollbar">
          {[
            { id: 'all', label: 'সব (৩৩)' },
            { id: 'illustrated', label: 'চিত্রিত প্রিমিয়াম (১৫)' },
            { id: 'classic', label: 'ক্লাসিক' },
            { id: 'color', label: 'কালার' },
            { id: 'custom', label: `আমার (${customTemplates.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCollection(tab.id as CollectionFilter)}
              className={`min-h-[38px] shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                collection === tab.id
                  ? 'bg-white text-[#8B1E24] shadow-xs dark:bg-[#2A2623] dark:text-[#E5989B]'
                  : 'text-[#5C534A] hover:text-[#171717] dark:text-[#BDB4AA] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TEMPLATE_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`min-h-[40px] shrink-0 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                  : 'border-black/10 bg-white text-[#171717] hover:border-[#8B735E] dark:border-white/10 dark:bg-[#1E1C1A] dark:text-[#F5F1EB]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Custom Templates Section if any */}
      {filteredCustom.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
            আমার সংরক্ষিত টেমপ্লেট
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredCustom.map((ct) => (
              <div
                key={ct.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#8B1E24]/25 bg-white dark:border-[#E5989B]/25 dark:bg-[#1E1C1A]"
              >
                <button
                  type="button"
                  onClick={() => setPreviewCustom(ct)}
                  className="relative w-full overflow-hidden border-b border-black/5 text-left dark:border-white/5"
                >
                  {ct.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ct.thumbnail}
                      alt={ct.name}
                      className="aspect-square w-full object-cover"
                    />
                  ) : (
                    <PostCanvasPreview state={ct.state} assetsMap={assetsMap} renderWidth={280} />
                  )}
                </button>
                <div className="flex flex-1 flex-col justify-between p-2.5">
                  <div>
                    <p className="truncate text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      {ct.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8B735E] dark:text-[#A99F95]">
                      ব্যক্তিগত · {ct.category}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUseCustomTemplate(ct)}
                      className="min-h-[38px] flex-1 rounded-lg bg-[#8B1E24] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#73161B]"
                    >
                      ব্যবহার
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRenameTarget(ct);
                        setRenameInput(ct.name);
                      }}
                      className="min-h-[38px] rounded-lg border border-black/10 px-2.5 text-xs text-[#5C534A] hover:bg-black/5 dark:border-white/10 dark:text-[#CFC6BC]"
                    >
                      নাম
                    </button>
                    <button
                      type="button"
                      aria-label="মুছুন"
                      onClick={() => setDeleteTarget(ct)}
                      className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-black/10 text-[#8B1E24] hover:bg-[#8B1E24]/10 dark:border-white/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Built-in Templates Grid */}
      {filteredBuiltIn.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filteredBuiltIn.map((tpl) => (
            <div
              key={tpl.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white transition-shadow hover:shadow-md dark:border-white/10 dark:bg-[#1E1C1A]"
            >
              <button
                type="button"
                onClick={() => onSetPreviewTemplate(tpl)}
                className="relative w-full overflow-hidden border-b border-black/5 text-left dark:border-white/5"
              >
                <PostCanvasPreview state={tpl.state} assetsMap={assetsMap} renderWidth={300} />
                <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Eye className="h-4 w-4" />
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between p-3">
                <div>
                  <h3 className="truncate text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
                    {tpl.nameBn}
                  </h3>
                  <p className="mt-0.5 truncate text-[11px] text-[#8B735E] dark:text-[#A99F95]">
                    {tpl.collection === 'illustrated'
                      ? 'চিত্রিত প্রিমিয়াম'
                      : tpl.collection === 'classic'
                        ? 'ক্লাসিক কালেকশন'
                        : 'কালার কালেকশন'}{' '}
                    · {tpl.category}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSetPreviewTemplate(tpl)}
                    className="min-h-[40px] flex-1 rounded-lg border border-black/15 px-2.5 py-1.5 text-xs font-semibold text-[#171717] hover:bg-black/5 dark:border-white/15 dark:text-[#F5F1EB] dark:hover:bg-white/10"
                  >
                    প্রিভিউ
                  </button>
                  <button
                    type="button"
                    onClick={() => onUseTemplate(tpl)}
                    className="min-h-[40px] flex-1 rounded-lg bg-[#8B1E24] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#73161B]"
                  >
                    লিখুন
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        filteredCustom.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#8B735E]/30 bg-white/60 px-6 py-12 text-center dark:border-white/10 dark:bg-[#1E1C1A]/60">
            <Layers className="h-8 w-8 text-[#8B735E]" />
            <p className="mt-3 text-sm font-semibold text-[#171717] dark:text-[#F5F1EB]">
              এই বিভাগে এখনো কোনো টেমপ্লেট নেই
            </p>
            <p className="mt-1 text-xs text-[#6D635A] dark:text-[#ACA298]">
              {collection === 'custom'
                ? 'এডিটর থেকে আপনার যেকোনো ডিজাইন "টেমপ্লেট হিসেবে সংরক্ষণ" করতে পারবেন।'
                : 'অন্য ক্যাটাগরি বা "সব" নির্বাচন করে দেখুন।'}
            </p>
          </div>
        )
      )}

      {/* Built-in Template Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl dark:bg-[#1E1C1A] sm:rounded-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#171717] dark:text-[#F5F1EB]">
                  {previewTemplate.nameBn}
                </h2>
                <p className="text-xs text-[#8B735E] dark:text-[#A99F95]">
                  {previewTemplate.collection === 'illustrated'
                    ? 'চিত্রিত প্রিমিয়াম'
                    : previewTemplate.collection === 'classic'
                      ? 'ক্লাসিক কালেকশন'
                      : 'কালার কালেকশন'}{' '}
                  · {previewTemplate.category} · {previewTemplate.nameEn}
                </p>
              </div>
              <button
                type="button"
                aria-label="বন্ধ করুন"
                onClick={() => onSetPreviewTemplate(null)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-[#171717] dark:bg-white/10 dark:text-[#F5F1EB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-black/10 shadow-sm dark:border-white/10">
              <PostCanvasPreview
                state={previewTemplate.state}
                assetsMap={assetsMap}
                renderWidth={540}
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#5C534A] dark:text-[#CFC6BC]">
              {previewTemplate.descriptionBn}
            </p>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => onSetPreviewTemplate(null)}
                className="min-h-[48px] flex-1 rounded-xl border border-black/15 px-4 text-sm font-medium text-[#171717] dark:border-white/15 dark:text-[#F5F1EB]"
              >
                ফিরে যান
              </button>
              <button
                type="button"
                onClick={() => {
                  onUseTemplate(previewTemplate);
                  onSetPreviewTemplate(null);
                }}
                className="flex min-h-[48px] flex-[2] items-center justify-center gap-2 rounded-xl bg-[#8B1E24] px-4 text-sm font-semibold text-white hover:bg-[#73161B]"
              >
                <Sparkles className="h-4 w-4" />
                এই টেমপ্লেট দিয়ে শুরু করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Template Preview Modal */}
      {previewCustom && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl dark:bg-[#1E1C1A] sm:rounded-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#171717] dark:text-[#F5F1EB]">
                  {previewCustom.name}
                </h2>
                <p className="text-xs text-[#8B735E]">ব্যক্তিগত টেমপ্লেট · {previewCustom.category}</p>
              </div>
              <button
                type="button"
                aria-label="বন্ধ করুন"
                onClick={() => setPreviewCustom(null)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 dark:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
              <PostCanvasPreview state={previewCustom.state} assetsMap={assetsMap} renderWidth={540} />
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewCustom(null)}
                className="min-h-[48px] flex-1 rounded-xl border border-black/15 px-4 text-sm font-medium dark:border-white/15"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                onClick={() => {
                  onUseCustomTemplate(previewCustom);
                  setPreviewCustom(null);
                }}
                className="flex min-h-[48px] flex-[2] items-center justify-center gap-2 rounded-xl bg-[#8B1E24] px-4 text-sm font-semibold text-white"
              >
                <Check className="h-4 w-4" />
                ব্যবহার করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Custom Template Modal */}
      {renameTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-[#1E1C1A]">
            <h3 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
              টেমপ্লেটের নাম পরিবর্তন
            </h3>
            <input
              type="text"
              value={renameInput}
              onChange={(e) => setRenameInput(e.target.value)}
              placeholder="নতুন নাম লিখুন"
              className="mt-3 min-h-[44px] w-full rounded-xl border border-black/15 bg-transparent px-3 text-sm text-[#171717] focus:border-[#8B1E24] focus:outline-hidden dark:border-white/15 dark:text-[#F5F1EB]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="min-h-[44px] rounded-xl border border-black/15 px-4 text-sm dark:border-white/15"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => {
                  if (renameInput.trim()) {
                    onRenameCustomTemplate(renameTarget.id, renameInput.trim());
                  }
                  setRenameTarget(null);
                }}
                className="min-h-[44px] rounded-xl bg-[#8B1E24] px-4 text-sm font-semibold text-white"
              >
                সংরক্ষণ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Custom Template Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="টেমপ্লেট মুছে ফেলুন?"
        description={`"${deleteTarget?.name || ''}" ব্যক্তিগত টেমপ্লেটটি স্থায়ীভাবে মুছে ফেলা হবে।`}
        confirmLabel="হ্যাঁ, মুছে ফেলুন"
        onConfirm={() => {
          if (deleteTarget) onDeleteCustomTemplate(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
