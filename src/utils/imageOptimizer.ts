export interface GalleryRecord {
  id: string;
  title: string;
  category:
    | 'Hair Styling'
    | 'Makeup'
    | 'Skin Care'
    | 'Nail Art'
    | 'Bridal Looks'
    | 'Salon Interior';
  caption: string;
  imageUrl: string | null;
}

export interface TeamRecord {
  id: string;
  name: string;
  role: string;
  imageUrl: string | null;
}

export type MediaSlotKey =
  | 'hero'
  | 'bridalMakeup'
  | 'makeup'
  | 'hairStyling'
  | 'skinCare'
  | 'nailArt'
  | 'hairColour'
  | 'salonInterior'
  | 'aboutUs'
  | 'promotionalBanner';

export interface MediaManifest {
  slots: Record<MediaSlotKey, string | null>;
  gallery: GalleryRecord[];
  team: TeamRecord[];
  updatedAt: string;
}

export interface OptimizedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  mimeType: string;
}

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export function validateImageFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasValidExt =
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.webp');

  if (!ACCEPTED_MIME_TYPES.has(file.type.toLowerCase()) && !hasValidExt) {
    return 'Please select a valid JPG, JPEG, PNG, or WEBP image file.';
  }
  if (file.size > 20 * 1024 * 1024) {
    return 'Selected file is too large (maximum 20 MB before optimization).';
  }
  return null;
}

export function isSafeMediaUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/images/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function optimizeImageForCategory(
  file: File,
  targetAspectRatio: '16:9' | '4:3'
): Promise<OptimizedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () =>
        reject(new Error('Could not decode this image file. Please try another file.'));
      imageEl.src = objectUrl;
    });

    const ratio = targetAspectRatio === '16:9' ? 16 / 9 : 4 / 3;
    const maxTargetWidth = targetAspectRatio === '16:9' ? 1600 : 1200;

    // Center-crop source rectangle to lock the exact target aspect ratio
    const srcRatio = img.naturalWidth / img.naturalHeight;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (srcRatio > ratio) {
      sw = Math.round(img.naturalHeight * ratio);
      sx = Math.round((img.naturalWidth - sw) / 2);
    } else if (srcRatio < ratio) {
      sh = Math.round(img.naturalWidth / ratio);
      sy = Math.round((img.naturalHeight - sh) / 2);
    }

    const outWidth = Math.min(maxTargetWidth, Math.max(400, sw));
    const outHeight = Math.round(outWidth / ratio);

    const canvas = document.createElement('canvas');
    canvas.width = outWidth;
    canvas.height = outHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing canvas is unavailable in this browser.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outWidth, outHeight);

    let mimeType = 'image/webp';
    let dataUrl = canvas.toDataURL('image/webp', 0.86);
    if (!dataUrl.startsWith('data:image/webp')) {
      mimeType = 'image/jpeg';
      dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    }

    const base64Length = dataUrl.split(',')[1]?.length || 0;
    const sizeBytes = Math.round((base64Length * 3) / 4);

    return {
      dataUrl,
      width: outWidth,
      height: outHeight,
      sizeBytes,
      mimeType,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
