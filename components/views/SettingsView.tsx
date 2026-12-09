'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  DownloadCloud,
  Info,
  Moon,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import {
  checkOfflineReadiness,
  ensureRuntimeAssetsCached,
  OfflineAuditStatus,
} from '@/utils/offlineCache';
import {
  AppSettings,
  CANVAS_SIZES,
  CanvasSizeId,
  ExportFormat,
  ThemePreference,
} from '@/types/studio';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onRestoreDefaults: () => void;
  onClearAllData: () => Promise<void>;
  onShowToast: (msg: string, isError?: boolean) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onRestoreDefaults,
  onClearAllData,
  onShowToast,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState<OfflineAuditStatus | null>(null);
  const [checkingOffline, setCheckingOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;
    checkOfflineReadiness().then((status) => {
      if (!cancelled) setOfflineStatus(status);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefreshOfflineCache = async () => {
    setCheckingOffline(true);
    try {
      await ensureRuntimeAssetsCached();
      const status = await checkOfflineReadiness();
      setOfflineStatus(status);
      onShowToast(
        status.cacheReady
          ? 'সব ফন্ট, স্টিকার ও অ্যাপ ফাইল অফলাইনের জন্য প্রস্তুত'
          : 'অফলাইন ক্যাশ আপডেট করা হয়েছে'
      );
    } finally {
      setCheckingOffline(false);
    }
  };

  const update = (patch: Partial<AppSettings>) => {
    onUpdateSettings({ ...settings, ...patch });
  };

  const handleInstallApp = async () => {
    const ok = await install();
    if (ok) {
      onShowToast('অ্যাপটি আপনার ডিভাইসে ইনস্টল হয়েছে');
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 pb-24 pt-4 sm:px-6 lg:pb-12">
      <div>
        <h1 className="text-xl font-bold text-[#171717] dark:text-[#F5F1EB]">সেটিংস</h1>
        <p className="text-xs text-[#6D635A] dark:text-[#ACA298]">
          অ্যাপের ব্র্যান্ডিং, ডিফল্ট ক্যানভাস ও অফলাইন ডেটা পরিচালনা করুন
        </p>
      </div>

      {/* PWA Install Card */}
      {!isInstalled && (isInstallable || isIOS) && (
        <section className="rounded-2xl border border-[#8B1E24]/25 bg-white p-4 shadow-xs dark:border-[#E5989B]/25 dark:bg-[#1E1C1A]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#8B1E24] text-white">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
                  ফোনে অ্যাপ হিসেবে ইনস্টল করুন
                </h2>
                <p className="mt-0.5 text-xs text-[#6D635A] dark:text-[#ACA298]">
                  হোম স্ক্রিনে যুক্ত করলে সম্পূর্ণ অফলাইনে দ্রুত ব্যবহার করতে পারবেন।
                </p>
              </div>
            </div>
            {isInstallable ? (
              <button
                type="button"
                onClick={handleInstallApp}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#8B1E24] px-4 text-xs font-semibold text-white hover:bg-[#73161B] whitespace-nowrap"
              >
                <DownloadCloud className="h-4 w-4" />
                ইনস্টল করুন
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#8B1E24] px-4 text-xs font-semibold text-[#8B1E24] whitespace-nowrap"
              >
                iPhone নির্দেশনা দেখুন
              </button>
            )}
          </div>
        </section>
      )}

      {/* Brand & App Identity */}
      <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#1E1C1A] sm:p-5">
        <h2 className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
          অ্যাপ ও ব্র্যান্ড পরিচিতি
        </h2>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5C534A] dark:text-[#CFC6BC]">
              অ্যাপের নাম
            </label>
            <input
              type="text"
              value={settings.appName}
              onChange={(e) => update({ appName: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAF8F5] px-3 text-sm dark:border-white/15 dark:bg-[#262320]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5C534A] dark:text-[#CFC6BC]">
              প্রাথমিক ব্র্যান্ড নাম (ফুটারে ব্যবহৃত হবে)
            </label>
            <input
              type="text"
              value={settings.brandName}
              onChange={(e) => update({ brandName: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAF8F5] px-3 text-sm dark:border-white/15 dark:bg-[#262320]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#5C534A] dark:text-[#CFC6BC]">
              ব্র্যান্ড ট্যাগলাইন
            </label>
            <input
              type="text"
              value={settings.brandTagline}
              onChange={(e) => update({ brandTagline: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAF8F5] px-3 text-sm dark:border-white/15 dark:bg-[#262320]"
            />
          </div>
        </div>
      </section>

      {/* Defaults */}
      <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#1E1C1A] sm:p-5">
        <h2 className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
          ডিফল্ট ডিজাইন ও এক্সপোর্ট সেটিংস
        </h2>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#5C534A] dark:text-[#CFC6BC]">
            ডিফল্ট পটভূমির রঙ
          </label>
          <div className="flex items-center gap-2.5">
            {['#F5F1EB', '#FFFFFF', '#EDE4D6', '#8B1E24', '#171717'].map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => update({ defaultBgColor: hex })}
                style={{ backgroundColor: hex }}
                className={`h-9 w-9 rounded-full border-2 ${
                  settings.defaultBgColor.toLowerCase() === hex.toLowerCase()
                    ? 'border-[#8B1E24] ring-2 ring-[#8B1E24]/30'
                    : 'border-black/15'
                }`}
              />
            ))}
            <input
              type="color"
              value={settings.defaultBgColor}
              onChange={(e) => update({ defaultBgColor: e.target.value })}
              className="h-9 w-11 cursor-pointer rounded border-0 bg-transparent"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#5C534A] dark:text-[#CFC6BC]">
            ডিফল্ট ক্যানভাস সাইজ
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(CANVAS_SIZES) as CanvasSizeId[]).map((sid) => {
              const spec = CANVAS_SIZES[sid];
              const active = settings.defaultCanvasSize === sid;
              return (
                <button
                  key={sid}
                  type="button"
                  onClick={() => update({ defaultCanvasSize: sid })}
                  className={`min-h-[48px] rounded-xl border px-2 text-xs font-semibold ${
                    active
                      ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                      : 'border-black/15 bg-[#FAF8F5] dark:border-white/15 dark:bg-[#262320]'
                  }`}
                >
                  {spec.labelBn} ({spec.ratioLabel})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#5C534A] dark:text-[#CFC6BC]">
              ডিফল্ট এক্সপোর্ট ফরম্যাট
            </label>
            <div className="flex gap-2">
              {(['png', 'jpg'] as ExportFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => update({ defaultExportFormat: fmt })}
                  className={`min-h-[42px] flex-1 rounded-xl border text-xs font-bold uppercase ${
                    settings.defaultExportFormat === fmt
                      ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                      : 'border-black/15 bg-[#FAF8F5] dark:border-white/15 dark:bg-[#262320]'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#5C534A] dark:text-[#CFC6BC]">
              অ্যাপ থিম
            </label>
            <div className="flex gap-1.5">
              {[
                { id: 'light', label: 'লাইট', icon: Sun },
                { id: 'dark', label: 'ডার্ক', icon: Moon },
                { id: 'system', label: 'অটো', icon: Check },
              ].map((t) => {
                const Icon = t.icon;
                const active = settings.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => update({ theme: t.id as ThemePreference })}
                    className={`flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-xl border text-xs font-semibold ${
                      active
                        ? 'border-[#8B1E24] bg-[#8B1E24] text-white'
                        : 'border-black/15 bg-[#FAF8F5] dark:border-white/15 dark:bg-[#262320]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#1E1C1A] sm:p-5">
        <h2 className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
          ডেটা ও রিসেট
        </h2>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-black/15 bg-[#FAF8F5] px-4 text-xs font-semibold text-[#171717] hover:bg-black/5 dark:border-white/15 dark:bg-[#262320] dark:text-[#F5F1EB]"
          >
            <RotateCcw className="h-4 w-4" />
            ডিফল্ট সেটিংস ফিরিয়ে আনুন
          </button>

          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#8B1E24]/30 bg-[#8B1E24]/5 px-4 text-xs font-semibold text-[#8B1E24] hover:bg-[#8B1E24]/10 dark:text-[#E5989B]"
          >
            <Trash2 className="h-4 w-4" />
            সব লোকাল ডেটা মুছুন
          </button>
        </div>
      </section>

      {/* Offline Cache Verification */}
      <section className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#1E1C1A] sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className={`h-4 w-4 ${
                offlineStatus?.cacheReady ? 'text-emerald-600' : 'text-[#8B735E]'
              }`}
            />
            <h2 className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
              অফলাইন ও এয়ারপ্লেন মোড প্রস্তুতি
            </h2>
          </div>
          <button
            type="button"
            disabled={checkingOffline}
            onClick={handleRefreshOfflineCache}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-black/15 px-3 text-xs font-semibold text-[#171717] hover:bg-black/5 disabled:opacity-50 dark:border-white/15 dark:text-[#F5F1EB]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checkingOffline ? 'animate-spin' : ''}`} />
            {checkingOffline ? 'যাচাই হচ্ছে...' : 'ক্যাশ আপডেট'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#FAF8F5] p-3 text-center dark:bg-[#262320] tabular-nums">
          <div>
            <p className="text-[11px] text-[#6D635A] dark:text-[#ACA298]">সার্ভিস ওয়ার্কার</p>
            <p className="mt-0.5 text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
              {offlineStatus?.swActive ? 'সক্রিয়' : 'প্রস্তুত হচ্ছে'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#6D635A] dark:text-[#ACA298]">বাংলা ফন্ট</p>
            <p className="mt-0.5 text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
              {offlineStatus
                ? `${offlineStatus.fontsCachedCount}/${offlineStatus.totalFontsCount}`
                : '0/6'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#6D635A] dark:text-[#ACA298]">ক্যাশড ফাইল</p>
            <p className="mt-0.5 text-xs font-bold text-[#171717] dark:text-[#F5F1EB]">
              {offlineStatus?.cachedCount ?? 0}টি
            </p>
          </div>
        </div>
      </section>

      {/* About Application */}
      <section className="space-y-2.5 rounded-2xl border border-black/10 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#1E1C1A] sm:p-5">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-[#8B1E24] dark:text-[#E5989B]" />
          <h2 className="text-sm font-bold text-[#171717] dark:text-[#F5F1EB]">
            অ্যাপ সম্পর্কে
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-[#5C534A] dark:text-[#CFC6BC]">
          <strong>অব্যক্ত স্টুডিও (Obyakto Studio)</strong> একটি ব্যক্তিগত, অফলাইন-ফার্স্ট বাংলা সোশ্যাল মিডিয়া পোস্ট ডিজাইনার। এটি বিশেষভাবে <strong>অব্যক্ত উপাখ্যান</strong> ব্র্যান্ডের জন্য তৈরি—যাতে কোনো লগইন, সার্ভার বা ইন্টারনেট ছাড়াই আপনার নিজের ডিভাইসে নিরাপদে বাংলা কবিতা, ভালোবাসার কথা এবং জীবনের গল্প ডিজাইন ও এক্সপোর্ট করা যায়।
        </p>
        <div className="flex items-center gap-2 pt-1 text-xs font-medium text-[#8B735E] dark:text-[#A99F95]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>১০০% অফলাইন · সব প্রজেক্ট ও ছবি শুধুমাত্র আপনার ফোনেই সংরক্ষিত থাকে।</span>
        </div>
      </section>

      {/* iOS Guide Modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-[#1E1C1A]">
            <h3 className="text-base font-bold">iPhone / iPad-এ ইনস্টল করুন</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5C534A] dark:text-[#CFC6BC]">
              ১. Safari-র নিচে <strong>Share</strong> বোতামে ট্যাপ করুন।
              <br />
              ২. নিচে স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 min-h-[44px] w-full rounded-xl bg-[#8B1E24] text-sm font-semibold text-white"
            >
              বুঝেছি
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        open={confirmReset}
        title="ডিফল্ট সেটিংস ফিরিয়ে আনবেন?"
        description="আপনার ব্র্যান্ড নাম, ট্যাগলাইন ও থিম সেটিংস প্রাথমিক অবস্থায় ফিরে যাবে। সংরক্ষিত প্রজেক্টগুলো অক্ষত থাকবে।"
        confirmLabel="রিসেট করুন"
        destructive={false}
        onConfirm={() => {
          onRestoreDefaults();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="সব লোকাল ডেটা মুছে ফেলবেন?"
        description="আপনার সংরক্ষিত সব প্রজেক্ট, নিজস্ব টেমপ্লেট, আপলোড করা ছবি ও খসড়া স্থায়ীভাবে মুছে যাবে। এই কাজটি আর ফিরিয়ে আনা যাবে না।"
        confirmLabel="সব মুছে ফেলুন"
        destructive={true}
        onConfirm={async () => {
          await onClearAllData();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};
