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

export function estimateDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(',');
  if (comma === -1) return dataUrl.length;
  const base64 = dataUrl.slice(comma + 1);
  return Math.round((base64.length * 3) / 4);
}

export function formatBytesBn(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

/**
 * Downscales huge camera photos (e.g. 4000x3000) cleanly while strictly preserving
 * the original aspect ratio so Samsung Galaxy A06 & IndexedDB stay fast.
 */
export async function optimizeUploadedImage(
  file: File,
  maxDimension = 1800
): Promise<{
  dataUrl: string;
  width: number;
  height: number;
  mimeType: string;
  fileSize: number;
}> {
  const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
  const lowerName = file.name.toLowerCase();
  const hasValidExt =
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.webp');
  if (!validTypes.includes(file.type) && !hasValidExt) {
    throw new Error('অনুগ্রহ করে শুধুমাত্র PNG, JPG, JPEG বা WebP ছবি নির্বাচন করুন।');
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
    return {
      dataUrl: rawDataUrl,
      width: targetW,
      height: targetH,
      mimeType: file.type || 'image/jpeg',
      fileSize: file.size || estimateDataUrlBytes(rawDataUrl),
    };
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Preserve PNG alpha or WebP, otherwise export optimized high-quality JPEG
  const outMime =
    file.type === 'image/png' || lowerName.endsWith('.png')
      ? 'image/png'
      : file.type === 'image/webp' || lowerName.endsWith('.webp')
        ? 'image/webp'
        : 'image/jpeg';
  const outUrl =
    outMime === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL(outMime, 0.9);

  return {
    dataUrl: outUrl,
    width: targetW,
    height: targetH,
    mimeType: outMime,
    fileSize: estimateDataUrlBytes(outUrl),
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
