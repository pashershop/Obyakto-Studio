import { FontFamilyId } from '@/types/studio';

let fontsLoadedPromise: Promise<boolean> | null = null;

export async function ensureBengaliFontsLoaded(preferredFont?: FontFamilyId): Promise<boolean> {
  if (typeof document === 'undefined' || !('fonts' in document)) return true;

  try {
    if (!fontsLoadedPromise) {
      fontsLoadedPromise = (async () => {
        const loads: Promise<unknown>[] = [
          document.fonts.load('400 32px "Noto Sans Bengali"'),
          document.fonts.load('700 32px "Noto Sans Bengali"'),
          document.fonts.load('400 32px "Noto Serif Bengali"'),
          document.fonts.load('700 32px "Noto Serif Bengali"'),
          document.fonts.load('400 32px "Hind Siliguri"'),
          document.fonts.load('700 32px "Hind Siliguri"'),
          document.fonts.load('400 32px "Tiro Bangla"'),
          document.fonts.load('italic 400 32px "Tiro Bangla"'),
        ];
        await Promise.allSettled(loads);
        await document.fonts.ready;
        return true;
      })();
    }

    await fontsLoadedPromise;

    if (preferredFont) {
      await Promise.allSettled([
        document.fonts.load(`400 40px "${preferredFont}"`),
        document.fonts.load(`700 40px "${preferredFont}"`),
      ]);
    }
    return true;
  } catch {
    return false;
  }
}
