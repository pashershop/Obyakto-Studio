'use client';

import React, { useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  FolderOpen,
  PenLine,
  Plus,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PostCanvasPreview } from '@/components/PostCanvasPreview';
import { CANVAS_SIZES, CustomTemplate, SavedProject, StoredAsset } from '@/types/studio';
import { formatFullDateBn } from '@/utils/dateFormat';

interface DesignsViewProps {
  projects: SavedProject[];
  customTemplates: CustomTemplate[];
  assetsMap: Map<string, StoredAsset>;
  onCreateNew: () => void;
  onEditProject: (project: SavedProject) => void;
  onDuplicateProject: (project: SavedProject) => void;
  onRenameProject: (id: string, newName: string) => void;
  onDeleteProject: (id: string) => void;
  onExportProject: (project: SavedProject) => void;
  onUseCustomTemplate: (tpl: CustomTemplate) => void;
  onDeleteCustomTemplate: (id: string) => void;
}

export const DesignsView: React.FC<DesignsViewProps> = ({
  projects,
  customTemplates,
  assetsMap,
  onCreateNew,
  onEditProject,
  onDuplicateProject,
  onRenameProject,
  onDeleteProject,
  onExportProject,
  onUseCustomTemplate,
  onDeleteCustomTemplate,
}) => {
  const [activeTab, setActiveTab] = useState<'projects' | 'templates'>('projects');
  const [deleteTarget, setDeleteTarget] = useState<SavedProject | null>(null);
  const [deleteTplTarget, setDeleteTplTarget] = useState<CustomTemplate | null>(null);
  const [renameTarget, setRenameTarget] = useState<SavedProject | null>(null);
  const [renameValue, setRenameValue] = useState('');

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 pb-24 pt-4 sm:px-6 lg:pb-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#171717] dark:text-[#F5F1EB]">
            আমার ডিজাইনসমূহ
          </h1>
          <p className="text-xs text-[#6D635A] dark:text-[#ACA298]">
            সংরক্ষিত প্রজেক্ট ও আপনার ব্যক্তিগত টেমপ্লেট (সম্পূর্ণ অফলাইনে সংরক্ষিত)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-black/5 p-1 dark:bg-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'projects'
                  ? 'bg-white text-[#8B1E24] shadow-xs dark:bg-[#2A2623] dark:text-[#E5989B]'
                  : 'text-[#5C534A] dark:text-[#BDB4AA]'
              }`}
            >
              প্রজেক্ট ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'templates'
                  ? 'bg-white text-[#8B1E24] shadow-xs dark:bg-[#2A2623] dark:text-[#E5989B]'
                  : 'text-[#5C534A] dark:text-[#BDB4AA]'
              }`}
            >
              নিজস্ব টেমপ্লেট ({customTemplates.length})
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'projects' && (
        <>
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#8B735E]/35 bg-white/70 px-6 py-14 text-center dark:border-white/15 dark:bg-[#1E1C1A]/70">
              <FolderOpen className="h-10 w-10 text-[#8B735E]" />
              <h2 className="mt-3 text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
                এখনো কোনো প্রজেক্ট সংরক্ষণ করা হয়নি
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#6D635A] dark:text-[#ACA298]">
                এডিটরে লেখা সাজিয়ে &ldquo;সংরক্ষণ&rdquo; বোতামে চাপলে ডিজাইনগুলো এখানে আজীবন অফলাইনে জমা থাকবে।
              </p>
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-5 flex min-h-[46px] items-center gap-2 rounded-xl bg-[#8B1E24] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#73161B]"
              >
                <Plus className="h-4 w-4" />
                নতুন পোস্ট তৈরি করুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((proj) => {
                const sizeSpec = CANVAS_SIZES[proj.state.canvasSize] || CANVAS_SIZES.square;
                return (
                  <div
                    key={proj.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xs dark:border-white/10 dark:bg-[#1E1C1A]"
                  >
                    <div className="flex gap-3.5 p-3.5">
                      <button
                        type="button"
                        onClick={() => onEditProject(proj)}
                        className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-[#F5F1EB] dark:border-white/10"
                      >
                        {proj.thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={proj.thumbnail}
                            alt={proj.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <PostCanvasPreview
                            state={proj.state}
                            assetsMap={assetsMap}
                            renderWidth={240}
                          />
                        )}
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <h3 className="truncate text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
                            {proj.name}
                          </h3>
                          <p className="mt-0.5 text-[11px] text-[#8B735E] dark:text-[#A99F95] tabular-nums">
                            {sizeSpec.labelBn} ({sizeSpec.ratioLabel}) · {formatFullDateBn(proj.updatedAt)}
                          </p>
                          <p className="mt-1.5 line-clamp-2 text-xs text-[#5C534A] dark:text-[#CFC6BC]">
                            {proj.state.imageOverlay?.enabled
                              ? proj.state.imageOverlay.layers
                                  .map((l) => l.text.trim())
                                  .filter(Boolean)
                                  .join(' · ') || 'ছবির ওপর লেখা'
                              : proj.state.text.body || proj.state.text.heading || 'খালি লেখা'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 border-t border-black/5 bg-black/[0.02] px-3 py-2 dark:border-white/10 dark:bg-white/[0.02]">
                      <button
                        type="button"
                        onClick={() => onEditProject(proj)}
                        className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#8B1E24] px-2.5 text-xs font-semibold text-white hover:bg-[#73161B]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        সম্পাদনা
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportProject(proj)}
                        aria-label="এক্সপোর্ট"
                        title="এক্সপোর্ট"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 bg-white text-[#171717] hover:bg-black/5 dark:border-white/10 dark:bg-[#2A2623] dark:text-[#F5F1EB]"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateProject(proj)}
                        aria-label="ডুপ্লিকেট"
                        title="ডুপ্লিকেট"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 bg-white text-[#171717] hover:bg-black/5 dark:border-white/10 dark:bg-[#2A2623] dark:text-[#F5F1EB]"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenameTarget(proj);
                          setRenameValue(proj.name);
                        }}
                        aria-label="নাম পরিবর্তন"
                        title="নাম পরিবর্তন"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 bg-white text-[#171717] hover:bg-black/5 dark:border-white/10 dark:bg-[#2A2623] dark:text-[#F5F1EB]"
                      >
                        <PenLine className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(proj)}
                        aria-label="মুছে ফেলুন"
                        title="মুছে ফেলুন"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 bg-white text-[#8B1E24] hover:bg-[#8B1E24]/10 dark:border-white/10 dark:bg-[#2A2623]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === 'templates' && (
        <>
          {customTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#8B735E]/35 bg-white/70 px-6 py-14 text-center dark:border-white/15 dark:bg-[#1E1C1A]/70">
              <FolderOpen className="h-10 w-10 text-[#8B735E]" />
              <h2 className="mt-3 text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
                কোনো নিজস্ব টেমপ্লেট সংরক্ষিত নেই
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#6D635A] dark:text-[#ACA298]">
                এডিটরে নিজের মতো ফন্ট, রঙ ও স্টিকার সাজিয়ে &ldquo;টেমপ্লেট হিসেবে সংরক্ষণ&rdquo; করুন।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {customTemplates.map((ct) => (
                <div
                  key={ct.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#1E1C1A]"
                >
                  <div className="aspect-square w-full overflow-hidden bg-[#F5F1EB]">
                    {ct.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={ct.thumbnail} alt={ct.name} className="h-full w-full object-cover" />
                    ) : (
                      <PostCanvasPreview state={ct.state} assetsMap={assetsMap} renderWidth={280} />
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
                      {ct.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8B735E]">{ct.category}</p>
                    <div className="mt-2.5 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUseCustomTemplate(ct)}
                        className="min-h-[38px] flex-1 rounded-lg bg-[#8B1E24] px-2 text-xs font-semibold text-white"
                      >
                        ব্যবহার করুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTplTarget(ct)}
                        aria-label="মুছে ফেলুন"
                        className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-black/10 text-[#8B1E24] dark:border-white/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Rename Project Modal */}
      {renameTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-[#1E1C1A]">
            <h3 className="text-base font-bold text-[#171717] dark:text-[#F5F1EB]">
              প্রজেক্টের নাম পরিবর্তন করুন
            </h3>
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder="প্রজেক্টের নাম"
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
                  if (renameValue.trim()) {
                    onRenameProject(renameTarget.id, renameValue.trim());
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

      {/* Delete Project Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="প্রজেক্টটি মুছে ফেলবেন?"
        description={`"${deleteTarget?.name || ''}" ডিজাইনটি স্থায়ীভাবে মুছে যাবে এবং আর ফিরে পাওয়া যাবে না।`}
        confirmLabel="হ্যাঁ, মুছে ফেলুন"
        onConfirm={() => {
          if (deleteTarget) onDeleteProject(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Delete Custom Template Confirmation */}
      <ConfirmDialog
        open={!!deleteTplTarget}
        title="টেমপ্লেটটি মুছে ফেলবেন?"
        description={`"${deleteTplTarget?.name || ''}" ব্যক্তিগত টেমপ্লেটটি মুছে যাবে।`}
        confirmLabel="হ্যাঁ, মুছে ফেলুন"
        onConfirm={() => {
          if (deleteTplTarget) onDeleteCustomTemplate(deleteTplTarget.id);
          setDeleteTplTarget(null);
        }}
        onCancel={() => setDeleteTplTarget(null)}
      />
    </div>
  );
};
