'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DownloadCloud,
  FolderHeart,
  Home,
  ImagePlus,
  LayoutGrid,
  Plus,
  Settings as SettingsIcon,
  WifiOff,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ServiceWorkerRegistrar } from '@/components/ServiceWorkerRegistrar';
import { DesignsView } from '@/components/views/DesignsView';
import { EditorView } from '@/components/views/EditorView';
import { ExportView } from '@/components/views/ExportView';
import { HomeView } from '@/components/views/HomeView';
import { ImageOverlayEditorView } from '@/components/views/ImageOverlayEditorView';
import { MyTemplatesView } from '@/components/views/MyTemplatesView';
import { SettingsView } from '@/components/views/SettingsView';
import { TemplatesView } from '@/components/views/TemplatesView';
import { generateThumbnailDataUrl } from '@/editor/canvasRenderer';
import { createDefaultImageOverlayState } from '@/editor/imageOverlayHelpers';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import {
  clearAllStudioData,
  clearDraft,
  deleteAsset,
  deleteCustomTemplate,
  deleteProject,
  getAllAssets,
  getAllCustomTemplates,
  getAllProjects,
  loadDraft,
  saveAsset,
  saveCustomTemplate,
  saveDraft,
  saveProject,
  StorageError,
} from '@/storage/indexedDb';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  resetSettings,
  saveSettings,
} from '@/storage/settingsStorage';
import { BUILT_IN_TEMPLATES } from '@/templates/builtInTemplates';
import {
  AppSettings,
  AppTab,
  AppView,
  CanvasSizeId,
  CustomTemplate,
  PostDesignState,
  PostTemplate,
  SavedProject,
  StoredAsset,
  TemplateCategory,
} from '@/types/studio';

function cloneDesignState(s: PostDesignState): PostDesignState {
  return JSON.parse(JSON.stringify(s)) as PostDesignState;
}

function createBlankState(settings: AppSettings, canvasSize?: CanvasSizeId): PostDesignState {
  const base = cloneDesignState(BUILT_IN_TEMPLATES[1].state); // Classic Cream Paper foundation
  return {
    ...base,
    templateId: 'blank-custom',
    decorationType: 'cream-quill-border',
    canvasSize: canvasSize || settings.defaultCanvasSize,
    text: {
      heading: '',
      body: '',
      subtitle: '',
      signature: '',
      footerNote: '',
    },
    background: {
      ...base.background,
      mode: 'solid',
      color: settings.defaultBgColor || '#F5F1EB',
      texture: settings.defaultBgColor === '#F5F1EB' ? 'cream-paper' : 'none',
    },
    branding: {
      ...base.branding,
      brandName: settings.brandName || 'অব্যক্ত উপাখ্যান',
      tagline: settings.brandTagline || 'মনের কথা, জীবনের গল্প',
    },
    stickers: [],
  };
}

export const StudioApp: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const [view, setView] = useState<AppView>('home');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>([]);
  const [assets, setAssets] = useState<StoredAsset[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>('সব');
  const [previewTemplate, setPreviewTemplate] = useState<PostTemplate | null>(null);

  // Active editor session state
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeProjectName, setActiveProjectName] = useState<string>('নতুন বাংলা পোস্ট');
  const [editorState, setEditorState] = useState<PostDesignState>(() =>
    createBlankState(DEFAULT_SETTINGS)
  );
  const [hasDraft, setHasDraft] = useState(false);

  // Undo/Redo history
  const historyRef = useRef<PostDesignState[]>([]);
  const historyIdxRef = useRef<number>(-1);
  const [historyMeta, setHistoryMeta] = useState({ canUndo: false, canRedo: false });

  // Toast feedback
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const assetsMap = useMemo(() => {
    const map = new Map<string, StoredAsset>();
    for (const a of assets) map.set(a.id, a);
    return map;
  }, [assets]);

  const templateAssets = useMemo(
    () => assets.filter((a) => a.kind === 'template' || a.id.startsWith('imgtpl-')),
    [assets]
  );

  const reusableImageTemplates = useMemo(
    () => customTemplates.filter((ct) => !!ct.state.imageOverlay?.enabled),
    [customTemplates]
  );

  // Initial load from LocalStorage + IndexedDB
  useEffect(() => {
    Promise.all([getAllProjects(), getAllCustomTemplates(), getAllAssets(), loadDraft()])
      .then(([projs, tpls, assts, draft]) => {
        setSettings(loadSettings());
        setProjects(projs);
        setCustomTemplates(tpls);
        setAssets(assts);
        if (draft && draft.state) {
          setHasDraft(true);
        }
      })
      .catch(() => {
        setSettings(loadSettings());
        showToast('লোকাল ডেটা লোড করতে সামান্য সমস্যা হয়েছে।', true);
      });
  }, [showToast]);

  // Apply theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = (dark: boolean) => {
      root.classList.toggle('dark', dark);
    };
    if (settings.theme === 'dark') {
      apply(true);
    } else if (settings.theme === 'light') {
      apply(false);
    } else {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      apply(mq.matches);
      const listener = (e: MediaQueryListEvent) => apply(e.matches);
      mq.addEventListener('change', listener);
      return () => mq.removeEventListener('change', listener);
    }
  }, [settings.theme]);

  // Autosave draft while in editor, image-editor or export
  useEffect(() => {
    if (view !== 'editor' && view !== 'image-editor' && view !== 'export') return;
    const timer = window.setTimeout(() => {
      saveDraft({
        projectId: activeProjectId,
        projectName: activeProjectName,
        state: editorState,
        updatedAt: Date.now(),
      }).then(() => setHasDraft(true));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [view, activeProjectId, activeProjectName, editorState]);

  const initHistory = useCallback((initial: PostDesignState) => {
    const copy = cloneDesignState(initial);
    historyRef.current = [copy];
    historyIdxRef.current = 0;
    setHistoryMeta({ canUndo: false, canRedo: false });
  }, []);

  const handleEditorChange = useCallback((next: PostDesignState, pushHistory = true) => {
    setEditorState(next);
    if (pushHistory) {
      const sliced = historyRef.current.slice(0, historyIdxRef.current + 1);
      sliced.push(cloneDesignState(next));
      if (sliced.length > 35) sliced.shift();
      historyRef.current = sliced;
      historyIdxRef.current = sliced.length - 1;
      setHistoryMeta({
        canUndo: historyIdxRef.current > 0,
        canRedo: false,
      });
    }
  }, []);

  const handleUndo = useCallback(() => {
    if (historyIdxRef.current <= 0) return;
    historyIdxRef.current -= 1;
    const prev = cloneDesignState(historyRef.current[historyIdxRef.current]);
    setEditorState(prev);
    setHistoryMeta({
      canUndo: historyIdxRef.current > 0,
      canRedo: historyIdxRef.current < historyRef.current.length - 1,
    });
  }, []);

  const handleRedo = useCallback(() => {
    if (historyIdxRef.current >= historyRef.current.length - 1) return;
    historyIdxRef.current += 1;
    const next = cloneDesignState(historyRef.current[historyIdxRef.current]);
    setEditorState(next);
    setHistoryMeta({
      canUndo: historyIdxRef.current > 0,
      canRedo: historyIdxRef.current < historyRef.current.length - 1,
    });
  }, []);

  // Navigation Actions
  const openEditorWithState = useCallback(
    (name: string, state: PostDesignState, projectId: string | null = null) => {
      setActiveProjectId(projectId);
      setActiveProjectName(name);
      setEditorState(state);
      initHistory(state);
      setView(state.imageOverlay?.enabled ? 'image-editor' : 'editor');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [initHistory]
  );

  const handleCreateBlank = useCallback(
    (canvasSize?: CanvasSizeId) => {
      const blank = createBlankState(settings, canvasSize);
      openEditorWithState('নতুন বাংলা পোস্ট', blank, null);
    },
    [openEditorWithState, settings]
  );

  const handleResumeDraft = useCallback(async () => {
    const draft = await loadDraft();
    if (!draft) {
      showToast('কোনো সংরক্ষিত খসড়া পাওয়া যায়নি।', true);
      return;
    }
    openEditorWithState(draft.projectName || 'অসম্পূর্ণ পোস্ট', draft.state, draft.projectId);
  }, [openEditorWithState, showToast]);

  const handleUseTemplate = useCallback(
    (template: PostTemplate, overrideSize?: CanvasSizeId) => {
      const state = cloneDesignState(template.state);
      state.branding.brandName = settings.brandName || state.branding.brandName;
      state.branding.tagline = settings.brandTagline || state.branding.tagline;
      if (overrideSize) state.canvasSize = overrideSize;
      openEditorWithState(template.nameBn, state, null);
    },
    [openEditorWithState, settings.brandName, settings.brandTagline]
  );

  const handleUseCustomTemplate = useCallback(
    (ct: CustomTemplate) => {
      const state = cloneDesignState(ct.state);
      openEditorWithState(ct.name, state, null);
    },
    [openEditorWithState]
  );

  const handleEditProject = useCallback(
    (proj: SavedProject) => {
      openEditorWithState(proj.name, cloneDesignState(proj.state), proj.id);
    },
    [openEditorWithState]
  );

  const handleEditTemplateAsset = useCallback(
    (asset: StoredAsset) => {
      const overlayState = createDefaultImageOverlayState(
        asset,
        settings.brandName || 'অব্যক্ত উপাখ্যান'
      );
      openEditorWithState(asset.name || 'ছবির ওপর বাংলা পোস্ট', overlayState, null);
    },
    [openEditorWithState, settings.brandName]
  );

  const handleDeleteTemplateAsset = useCallback(
    async (id: string) => {
      try {
        await deleteAsset(id);
        setAssets((prev) => prev.filter((a) => a.id !== id));
        showToast('টেমপ্লেট ছবি মুছে ফেলা হয়েছে');
      } catch {
        showToast('ছবিটি মুছতে সমস্যা হয়েছে।', true);
      }
    },
    [showToast]
  );

  const handleUploadAsset = useCallback(
    async (asset: StoredAsset) => {
      try {
        await saveAsset(asset);
        setAssets((prev) => [asset, ...prev]);
      } catch (err) {
        if (err instanceof StorageError) showToast(err.message, true);
        else showToast('ছবি ডিভাইসে সংরক্ষণ করা যায়নি।', true);
        throw err;
      }
    },
    [showToast]
  );

  const handleSaveCurrentProject = useCallback(async () => {
    try {
      const id = activeProjectId || `proj-${Date.now()}`;
      const existing = projects.find((p) => p.id === id);
      const thumbnail = await generateThumbnailDataUrl(editorState, assetsMap);
      const now = Date.now();
      const record: SavedProject = {
        id,
        name: activeProjectName.trim() || 'শিরোনামহীন পোস্ট',
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        state: cloneDesignState(editorState),
        thumbnail,
      };
      await saveProject(record);
      setActiveProjectId(id);
      setProjects((prev) => [record, ...prev.filter((p) => p.id !== id)]);
      showToast('ডিজাইন সফলভাবে সংরক্ষিত হয়েছে');
    } catch (err) {
      if (err instanceof StorageError) showToast(err.message, true);
      else showToast('প্রজেক্ট সংরক্ষণে সমস্যা হয়েছে।', true);
    }
  }, [activeProjectId, activeProjectName, assetsMap, editorState, projects, showToast]);

  const handleSaveAsTemplate = useCallback(
    async (name: string, category: Exclude<TemplateCategory, 'সব'>) => {
      try {
        const thumbnail = await generateThumbnailDataUrl(editorState, assetsMap);
        const tpl: CustomTemplate = {
          id: `ct-${Date.now()}`,
          name,
          category,
          createdAt: Date.now(),
          state: cloneDesignState(editorState),
          thumbnail,
        };
        await saveCustomTemplate(tpl);
        setCustomTemplates((prev) => [tpl, ...prev]);
        showToast(`"${name}" নিজস্ব টেমপ্লেট হিসেবে সংরক্ষিত হয়েছে`);
      } catch (err) {
        if (err instanceof StorageError) showToast(err.message, true);
        else showToast('টেমপ্লেট সংরক্ষণ করা যায়নি।', true);
      }
    },
    [assetsMap, editorState, showToast]
  );

  const handleDuplicateProject = useCallback(
    async (proj: SavedProject) => {
      try {
        const now = Date.now();
        const copy: SavedProject = {
          ...proj,
          id: `proj-${now}`,
          name: `${proj.name} (কপি)`,
          createdAt: now,
          updatedAt: now,
          state: cloneDesignState(proj.state),
        };
        await saveProject(copy);
        setProjects((prev) => [copy, ...prev]);
        showToast('প্রজেক্ট ডুপ্লিকেট করা হয়েছে');
      } catch {
        showToast('ডুপ্লিকেট করতে সমস্যা হয়েছে।', true);
      }
    },
    [showToast]
  );

  const handleRenameProject = useCallback(
    async (id: string, newName: string) => {
      const target = projects.find((p) => p.id === id);
      if (!target) return;
      const updated: SavedProject = { ...target, name: newName, updatedAt: Date.now() };
      try {
        await saveProject(updated);
        setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
        showToast('প্রজেক্টের নাম পরিবর্তন হয়েছে');
      } catch {
        showToast('নাম পরিবর্তন করা যায়নি।', true);
      }
    },
    [projects, showToast]
  );

  const handleDeleteProject = useCallback(
    async (id: string) => {
      try {
        await deleteProject(id);
        setProjects((prev) => prev.filter((p) => p.id !== id));
        if (activeProjectId === id) setActiveProjectId(null);
        showToast('প্রজেক্ট মুছে ফেলা হয়েছে');
      } catch {
        showToast('প্রজেক্ট মুছতে সমস্যা হয়েছে।', true);
      }
    },
    [activeProjectId, showToast]
  );

  const handleExportProject = useCallback(
    (proj: SavedProject) => {
      setActiveProjectId(proj.id);
      setActiveProjectName(proj.name);
      setEditorState(cloneDesignState(proj.state));
      initHistory(proj.state);
      setView('export');
    },
    [initHistory]
  );

  const handleRenameCustomTemplate = useCallback(
    async (id: string, name: string) => {
      const target = customTemplates.find((c) => c.id === id);
      if (!target) return;
      const updated = { ...target, name };
      await saveCustomTemplate(updated);
      setCustomTemplates((prev) => prev.map((c) => (c.id === id ? updated : c)));
      showToast('টেমপ্লেটের নাম পরিবর্তন হয়েছে');
    },
    [customTemplates, showToast]
  );

  const handleDeleteCustomTemplate = useCallback(
    async (id: string) => {
      await deleteCustomTemplate(id);
      setCustomTemplates((prev) => prev.filter((c) => c.id !== id));
      showToast('টেমপ্লেট মুছে ফেলা হয়েছে');
    },
    [showToast]
  );

  const handleUpdateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleRestoreDefaults = useCallback(() => {
    const def = resetSettings();
    setSettings(def);
    showToast('ডিফল্ট সেটিংস ফিরিয়ে আনা হয়েছে');
  }, [showToast]);

  const handleClearAllData = useCallback(async () => {
    try {
      await clearAllStudioData();
      await clearDraft();
      setProjects([]);
      setCustomTemplates([]);
      setAssets([]);
      setHasDraft(false);
      setActiveProjectId(null);
      showToast('সব লোকাল ডেটা মুছে ফেলা হয়েছে');
    } catch {
      showToast('ডেটা মুছতে সমস্যা হয়েছে।', true);
    }
  }, [showToast]);

  const isMainShell =
    view === 'home' ||
    view === 'templates' ||
    view === 'my-templates' ||
    view === 'designs' ||
    view === 'settings';

  return (
    <div className="min-h-screen bg-[#F5F1EB] text-[#171717] dark:bg-[#141312] dark:text-[#F5F1EB]">
      <ServiceWorkerRegistrar />

      {/* Top Navigation Shell (shown on main tabs) */}
      {isMainShell && (
        <header className="sticky top-0 z-30 border-b border-black/10 bg-[#F5F1EB]/95 backdrop-blur-md dark:border-white/10 dark:bg-[#141312]/95">
          <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
            {/* Zone 1: App Icon + Title */}
            <button
              type="button"
              onClick={() => setView('home')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icons/icon-192.png"
                alt="অব্যক্ত স্টুডিও"
                className="h-8 w-8 rounded-lg shadow-2xs"
              />
              <span className="text-base font-bold tracking-tight text-[#171717] dark:text-[#F5F1EB]">
                {settings.appName || 'অব্যক্ত স্টুডিও'}
              </span>
            </button>

            {/* Zone 2: Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C534A] dark:text-[#BDB4AA]">
              {(
                [
                  { id: 'home', label: 'হোম' },
                  { id: 'templates', label: 'টেমপ্লেট' },
                  { id: 'my-templates', label: 'আমার টেমপ্লেট' },
                  { id: 'designs', label: 'আমার ডিজাইন' },
                  { id: 'settings', label: 'সেটিংস' },
                ] as Array<{ id: AppTab; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    view === item.id
                      ? 'border-[#8B1E24] font-bold text-[#8B1E24] dark:border-[#E5989B] dark:text-[#E5989B]'
                      : 'border-transparent hover:text-[#171717] dark:hover:text-[#F5F1EB]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: Single Primary Contextual Action */}
            <div className="flex items-center gap-1.5 shrink-0">
              {!isInstalled && isInstallable && (
                <button
                  type="button"
                  onClick={() => install()}
                  aria-label="অ্যাপ ইনস্টল করুন"
                  className="hidden sm:flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#8B1E24]/30 px-3 text-xs font-semibold text-[#8B1E24] hover:bg-[#8B1E24]/5 dark:text-[#E5989B] whitespace-nowrap"
                >
                  <DownloadCloud className="h-4 w-4" />
                  ইনস্টল
                </button>
              )}

              <button
                type="button"
                onClick={() => handleCreateBlank()}
                className="hidden md:flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#8B1E24] px-3.5 text-xs font-semibold text-white hover:bg-[#73161B] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                নতুন পোস্ট
              </button>

              <button
                type="button"
                onClick={() => setView('settings')}
                aria-label="সেটিংস"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[#171717] hover:bg-black/5 dark:text-[#F5F1EB] dark:hover:bg-white/10 md:hidden"
              >
                <SettingsIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Area */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={view}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {view === 'home' && (
            <HomeView
              projects={projects}
              assetsMap={assetsMap}
              hasDraft={hasDraft}
              onCreateBlank={handleCreateBlank}
              onResumeDraft={handleResumeDraft}
              onPreviewTemplate={(tpl) => {
                setPreviewTemplate(tpl);
                setView('templates');
              }}
              onQuickUseTemplate={handleUseTemplate}
              onOpenCategory={(cat) => {
                setSelectedCategory(cat);
                setView('templates');
              }}
              onEditProject={handleEditProject}
              onOpenTab={(t) => setView(t)}
            />
          )}

          {view === 'templates' && (
            <TemplatesView
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              customTemplates={customTemplates}
              assetsMap={assetsMap}
              onUseTemplate={(tpl) => handleUseTemplate(tpl)}
              onUseCustomTemplate={handleUseCustomTemplate}
              onDeleteCustomTemplate={handleDeleteCustomTemplate}
              onRenameCustomTemplate={handleRenameCustomTemplate}
              previewTemplate={previewTemplate}
              onSetPreviewTemplate={setPreviewTemplate}
            />
          )}

          {view === 'my-templates' && (
            <MyTemplatesView
              templateAssets={templateAssets}
              reusableImageTemplates={reusableImageTemplates}
              assetsMap={assetsMap}
              onUploadTemplateAsset={handleUploadAsset}
              onEditTemplateAsset={handleEditTemplateAsset}
              onDeleteTemplateAsset={handleDeleteTemplateAsset}
              onUseReusableTemplate={handleUseCustomTemplate}
              onDeleteReusableTemplate={handleDeleteCustomTemplate}
              onShowToast={showToast}
            />
          )}

          {view === 'designs' && (
            <DesignsView
              projects={projects}
              customTemplates={customTemplates}
              assetsMap={assetsMap}
              onCreateNew={() => handleCreateBlank()}
              onEditProject={handleEditProject}
              onDuplicateProject={handleDuplicateProject}
              onRenameProject={handleRenameProject}
              onDeleteProject={handleDeleteProject}
              onExportProject={handleExportProject}
              onUseCustomTemplate={handleUseCustomTemplate}
              onDeleteCustomTemplate={handleDeleteCustomTemplate}
            />
          )}

          {view === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onRestoreDefaults={handleRestoreDefaults}
              onClearAllData={handleClearAllData}
              onShowToast={showToast}
            />
          )}

          {view === 'editor' && (
            <EditorView
              projectName={activeProjectName}
              onChangeProjectName={setActiveProjectName}
              state={editorState}
              onChangeState={handleEditorChange}
              canUndo={historyMeta.canUndo}
              canRedo={historyMeta.canRedo}
              onUndo={handleUndo}
              onRedo={handleRedo}
              assetsMap={assetsMap}
              onUploadAsset={handleUploadAsset}
              onSaveProject={handleSaveCurrentProject}
              onSaveAsTemplate={handleSaveAsTemplate}
              onSaveDefaultBranding={(brandName, brandTagline) => {
                handleUpdateSettings({ ...settings, brandName, brandTagline });
                showToast('ডিফল্ট ব্র্যান্ডিং সেটিংসে সংরক্ষিত হয়েছে');
              }}
              onGoExport={() => setView('export')}
              onBack={() => setView('home')}
              onShowToast={showToast}
            />
          )}

          {view === 'image-editor' && (
            <ImageOverlayEditorView
              projectName={activeProjectName}
              onChangeProjectName={setActiveProjectName}
              state={editorState}
              onChangeState={handleEditorChange}
              canUndo={historyMeta.canUndo}
              canRedo={historyMeta.canRedo}
              onUndo={handleUndo}
              onRedo={handleRedo}
              assetsMap={assetsMap}
              templateAssets={templateAssets}
              onUploadAsset={handleUploadAsset}
              onSaveProject={handleSaveCurrentProject}
              onSaveAsTemplate={handleSaveAsTemplate}
              onGoExport={() => setView('export')}
              onBack={() => setView('my-templates')}
              onShowToast={showToast}
            />
          )}

          {view === 'export' && (
            <ExportView
              state={editorState}
              defaultFormat={settings.defaultExportFormat}
              defaultJpgQuality={settings.defaultJpgQuality}
              assetsMap={assetsMap}
              onChangeCanvasSize={(canvasSize) =>
                handleEditorChange({ ...editorState, canvasSize }, true)
              }
              onBackToEditor={() =>
                setView(editorState.imageOverlay?.enabled ? 'image-editor' : 'editor')
              }
              onShowToast={showToast}
            />
          )}
        </motion.main>
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar */}
      {isMainShell && (
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-black/10 bg-white/95 backdrop-blur-md pb-safe dark:border-white/10 dark:bg-[#1E1C1A]/95 md:hidden"
        >
          <div className="grid h-[60px] grid-cols-5 items-center">
            {(
              [
                { id: 'home', label: 'হোম', icon: Home },
                { id: 'templates', label: 'টেমপ্লেট', icon: LayoutGrid },
                { id: 'my-templates', label: 'ছবি পোস্ট', icon: ImagePlus },
                { id: 'designs', label: 'ডিজাইন', icon: FolderHeart },
                { id: 'settings', label: 'সেটিংস', icon: SettingsIcon },
              ] as Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }>
            ).map((tab) => {
              const Icon = tab.icon;
              const active = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={`flex h-full flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                    active
                      ? 'text-[#8B1E24] dark:text-[#E5989B]'
                      : 'text-[#6D635A] dark:text-[#ACA298]'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                  <span className="truncate max-w-full text-[10px] font-semibold tracking-tight">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Offline Indicator Banner */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-[72px] left-4 z-40 flex items-center gap-2 rounded-xl bg-[#171717] px-3 py-2 text-xs font-medium text-[#F5F1EB] shadow-lg md:bottom-4"
        >
          <WifiOff className="h-3.5 w-3.5 text-[#E8C582]" />
          <span>অফলাইন মোড — সব কাজ ডিভাইসেই চলবে</span>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-[74px] right-4 z-50 max-w-xs rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-lg md:bottom-5 ${
            toast.isError ? 'bg-[#8B1E24]' : 'bg-[#171717] dark:bg-[#2F2B28]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
};
