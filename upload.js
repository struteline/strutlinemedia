import { supabase } from "./supabase.js";

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // raw size accepted before client-side optimization

export class UserError extends Error {
  constructor(message) { super(message); this.userMessage = message; }
}

/** Resize (max 1600px) and re-encode to WebP in the browser to keep pages fast. */
export async function optimizeImage(file, max = 1600) {
  if (!TYPES[file.type]) throw new UserError("Please upload a JPG, PNG or WebP image.");
  if (file.size > MAX_UPLOAD_BYTES) throw new UserError("Image is too large (max 8 MB).");
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
    const blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.82));
    if (blob && (blob.size < file.size || scale < 1)) return new File([blob], "image.webp", { type: "image/webp" });
  } catch { /* fall back to the original file */ }
  return file;
}

/** Uploads to a Supabase Storage bucket and returns the public URL. */
export async function uploadImage(bucket, file) {
  const optimized = await optimizeImage(file);
  const ext = TYPES[optimized.type];
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, optimized, { contentType: optimized.type, upsert: false });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

const VIDEO_TYPES = { "video/mp4": "mp4", "video/webm": "webm" };
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // Supabase free plan per-file limit

/** Uploads an MP4/WebM video to a Supabase Storage bucket and returns the public URL. */
export async function uploadVideo(bucket, file) {
  const ext = VIDEO_TYPES[file.type];
  if (!ext) throw new UserError("Please upload an MP4 or WebM video.");
  if (file.size > MAX_VIDEO_BYTES) throw new UserError("Video is too large (max 50 MB on the free plan). Upload it to YouTube and paste the link instead.");
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
