import { AppSettings } from '@/types/studio';

const SETTINGS_KEY = 'obyakto_studio_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  appName: 'অব্যক্ত স্টুডিও',
  brandName: 'অব্যক্ত উপাখ্যান',
  brandTagline: 'মনের কথা, জীবনের গল্প',
  defaultBgColor: '#F5F1EB',
  defaultCanvasSize: 'square',
  defaultExportFormat: 'png',
  defaultJpgQuality: 0.92,
  theme: 'light',
  exportCounter: 1,
};

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function resetSettings(): AppSettings {
  saveSettings(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export function getNextExportFilename(format: 'png' | 'jpg'): string {
  const settings = loadSettings();
  const num = String(settings.exportCounter || 1).padStart(3, '0');
  saveSettings({
    ...settings,
    exportCounter: (settings.exportCounter || 1) + 1,
  });
  return `obyakto-studio-post-${num}.${format}`;
}
