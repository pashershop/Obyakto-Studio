export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('ফাইলটি পড়া যায়নি।'));
      }
    };
    reader.onerror = () => reject(new Error('ফাইলটি লোড করতে সমস্যা হয়েছে।'));
    reader.readAsDataURL(file);
  });
}

/**
 * Downscales huge camera photos (e.g. 4000x3000) cleanly to max 1600px
 * so Samsung Galaxy A06 (4GB RAM) & IndexedDB stay fast and lightweight.
 */
export async function optimizeUploadedImage(
  file: File,
  maxDimension = 1600
): Promise<{ dataUrl: string; width: number; height: number; mimeType: string }> {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    throw new Error('অনুগ্রহ করে শুধুমাত্র PNG, JPG বা WebP ছবি নির্বাচন করুন।');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;

  if (targetW > maxDimension || targetH > maxDimension) {
    const ratio = Math.min(maxDimension / targetW, maxDimension / targetH);
    targetW = Math.round(targetW * ratio);
    targetH = Math.round(targetH * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: rawDataUrl, width: targetW, height: targetH, mimeType: file.type };
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Preserve PNG alpha channel if PNG, otherwise export optimized JPEG
  const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  const outUrl =
    outMime === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL('image/jpeg', 0.88);

  return {
    dataUrl: outUrl,
    width: targetW,
    height: targetH,
    mimeType: outMime,
  };
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('ছবিটি ডিকোড করা যায়নি।'));
    img.src = src;
  });
}
