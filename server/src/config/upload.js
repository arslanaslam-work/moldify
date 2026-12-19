// Image uploads.
//
// UPLOAD_PROVIDER=local       -> saved in /server/uploads and served at /uploads (development)
// UPLOAD_PROVIDER=cloudinary  -> stored on Cloudinary's free plan (use this when deployed:
//                                free hosts like Render wipe their disk on every restart)
//
// Files are kept in memory (max 2 MB), checked by their real content (not just the
// name or the type the browser claims), then saved with a random name.
import fs from 'fs/promises';
import { mkdirSync } from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import multer from 'multer';
import config from './env.js';
import ApiError from '../utils/ApiError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
export const uploadProvider = config.upload.provider;
export const MAX_IMAGE_SIZE_MB = 2;
export const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

if (uploadProvider === 'local') mkdirSync(UPLOAD_DIR, { recursive: true });

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_TYPES[file.mimetype]) cb(null, true);
    else cb(new ApiError(400, 'Only JPG, PNG or WEBP images are allowed'));
  },
});

// What the first bytes say the file really is
export function sniffImageType(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  return null;
}

// Cloudinary signed upload over HTTPS (no extra package needed)
async function uploadToCloudinary(buffer, mimetype) {
  const { cloudName, apiKey, apiSecret } = config.upload.cloudinary;
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'moldify';
  const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest('hex');

  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mimetype }), `image${ALLOWED_IMAGE_TYPES[mimetype]}`);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  let res;
  try {
    res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new ApiError(502, 'The image service could not be reached. Please try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    console.error('Cloudinary upload failed:', res.status, data?.error?.message);
    throw new ApiError(502, 'The image could not be saved. Please try again.');
  }
  return data.secure_url;
}

/** Checks and stores one uploaded image; returns its public URL. */
export async function saveImage(file) {
  const realType = sniffImageType(file.buffer);
  if (!realType || realType !== file.mimetype) {
    throw new ApiError(400, 'That file isn’t a real JPG, PNG or WEBP image');
  }
  if (uploadProvider === 'cloudinary') return uploadToCloudinary(file.buffer, realType);

  const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ALLOWED_IMAGE_TYPES[realType]}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return `/uploads/${name}`;
}
