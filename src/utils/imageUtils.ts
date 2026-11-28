const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|bmp|avif|svg)$/i;

/**
 * Resolves stored media URLs (/api/media/..., /uploads/..., external URLs, or data URIs)
 * while ignoring legacy deleted asset paths.
 */
export function resolveMediaUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/') || trimmed.includes('elieza_official_portrait')) {
    return '';
  }
  if (trimmed.startsWith('data:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const apiOrigin = import.meta.env.VITE_API_URL
    ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '')
    : '';
  if (apiOrigin && (trimmed.startsWith('/api/media/') || trimmed.startsWith('/uploads/'))) {
    return `${apiOrigin}${trimmed}`;
  }
  return trimmed;
}

/**
 * Utility to process, scale, and compress images selected from the device gallery / file picker.
 * Returns a high-quality, web-optimized Data URL (base64 string).
 */
export async function processGalleryImage(
  file: File,
  maxDimension = 1200,
  quality = 0.88
): Promise<{ dataUrl: string; sizeKb: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const isImageMime = Boolean(file.type && file.type.startsWith('image/'));
    const isImageExt = Boolean(file.name && IMAGE_EXT_REGEX.test(file.name));
    if (!isImageMime && !isImageExt) {
      return reject(new Error('Selected file is not a supported image (JPG, PNG, WEBP, GIF).'));
    }

    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Failed to read image file.'));
    };

    reader.onload = () => {
      const rawUrl = reader.result as string;
      if (!rawUrl || !rawUrl.startsWith('data:')) {
        return reject(new Error('Failed to read image data.'));
      }

      const img = new Image();
      img.onerror = () => {
        reject(new Error('Selected image format could not be decoded by the browser. Please use JPG, PNG, or WEBP.'));
      };

      img.onload = () => {
        let width = img.naturalWidth || img.width || 0;
        let height = img.naturalHeight || img.height || 0;

        if (width <= 0 || height <= 0) {
          const sizeKb = Math.round((rawUrl.length * 0.75) / 1024);
          return resolve({ dataUrl: rawUrl, sizeKb, width: 512, height: 512 });
        }

        // Calculate aspect ratio scaling
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.max(1, Math.round((height * maxDimension) / width));
            width = maxDimension;
          } else {
            width = Math.max(1, Math.round((width * maxDimension) / height));
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          const sizeKb = Math.round((rawUrl.length * 0.75) / 1024);
          return resolve({ dataUrl: rawUrl, sizeKb, width, height });
        }

        // Better image smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Keep PNG if transparent or small, else convert to JPEG for optimal size
        const mimeType = file.type === 'image/png' && file.size < 500 * 1024 ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        if (!dataUrl || dataUrl === 'data:,' || !dataUrl.startsWith('data:image/')) {
          const sizeKb = Math.round((rawUrl.length * 0.75) / 1024);
          return resolve({ dataUrl: rawUrl, sizeKb, width, height });
        }
        const sizeKb = Math.round((dataUrl.length * 0.75) / 1024);

        resolve({ dataUrl, sizeKb, width, height });
      };

      img.src = rawUrl;
    };

    reader.readAsDataURL(file);
  });
}
