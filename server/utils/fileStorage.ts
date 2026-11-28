import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import Media from '../models/Media.js';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

// Ensure public/uploads directory exists
try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch (e) {
  console.warn('[Storage] Could not create uploads directory:', e);
}

function getMimeTypeFromExt(ext: string): string {
  switch (ext) {
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'svg':
      return 'image/svg+xml';
    case 'jpg':
    case 'jpeg':
    default:
      return 'image/jpeg';
  }
}

function prepareImageFile(dataUri: string, prefix = 'upload') {
  const matches = dataUri.match(/^data:image\/([a-zA-Z0-9+.-]+)(?:;[^,]*)?;base64,(.+)$/s);
  if (!matches || matches.length < 3) {
    return null;
  }

  let ext = matches[1].toLowerCase();
  if (ext === 'jpeg') ext = 'jpg';
  if (ext === 'svg+xml') ext = 'svg';

  const base64Data = matches[2];
  const buffer = Buffer.from(base64Data, 'base64');
  if (!buffer || buffer.length === 0) {
    return null;
  }
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${safePrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const mimeType = getMimeTypeFromExt(ext);

  return { filename, mimeType, buffer };
}

function writeBufferToDisk(filename: string, buffer: Buffer) {
  try {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const filePath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filePath, buffer);
  } catch (err) {
    console.warn('[Storage] Disk cache write warning:', err);
  }
}

/**
 * Saves a base64 Data URI to both disk cache (public/uploads/) and MongoDB Media collection.
 * Awaits MongoDB persistence so /api/media/:filename and /uploads/:filename are immediately resolvable across instances.
 */
export async function saveBase64ImageAsync(dataUri: string, prefix = 'upload'): Promise<string> {
  if (!dataUri || typeof dataUri !== 'string') return dataUri;
  if (!dataUri.startsWith('data:image/')) {
    return dataUri;
  }

  try {
    const parsed = prepareImageFile(dataUri, prefix);
    if (!parsed) return dataUri;

    const { filename, mimeType, buffer } = parsed;
    writeBufferToDisk(filename, buffer);

    if (mongoose.connection.readyState === 1) {
      await Media.findOneAndUpdate(
        { filename },
        { filename, mimeType, data: buffer, size: buffer.length, createdAt: new Date() },
        { upsert: true, new: true }
      );
    }

    console.log(`[Storage] Saved uploaded image (${filename}, ${Math.round(buffer.length / 1024)} KB)`);
    return `/api/media/${filename}`;
  } catch (err) {
    console.error('[Storage] Error saving base64 image:', err);
    return dataUri;
  }
}

/**
 * Synchronous helper for existing callers: writes to disk immediately and persists to MongoDB in background.
 */
export function saveBase64Image(dataUri: string, prefix = 'upload'): string {
  if (!dataUri || typeof dataUri !== 'string') return dataUri;

  if (!dataUri.startsWith('data:image/')) {
    return dataUri;
  }

  try {
    const parsed = prepareImageFile(dataUri, prefix);
    if (!parsed) return dataUri;

    const { filename, mimeType, buffer } = parsed;
    writeBufferToDisk(filename, buffer);

    if (mongoose.connection.readyState === 1) {
      Media.findOneAndUpdate(
        { filename },
        { filename, mimeType, data: buffer, size: buffer.length, createdAt: new Date() },
        { upsert: true }
      ).catch((err) => console.warn('[Storage] Async MongoDB media sync warning:', err));
    }

    console.log(`[Storage] Saved uploaded image to disk: ${filename} (${Math.round(buffer.length / 1024)} KB)`);
    return `/api/media/${filename}`;
  } catch (err) {
    console.error('[Storage] Error saving base64 image to disk:', err);
    return dataUri;
  }
}
