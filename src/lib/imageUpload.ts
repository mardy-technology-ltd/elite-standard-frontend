export const SUPPORTED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".svg",
] as const;

export const SUPPORTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
] as const;

export const SUPPORTED_IMAGE_LABELS = "JPG, JPEG, PNG, WEBP, AVIF, GIF, SVG";
export const MAX_IMAGE_SIZE_MB = 10;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
export const IMAGE_INPUT_ACCEPT = `${SUPPORTED_IMAGE_EXTENSIONS.join(",")},${SUPPORTED_IMAGE_MIME_TYPES.join(",")}`;

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

/**
 * Extracts a normalized lowercase file extension (or infers one from MIME type).
 */
export function resolveImageExtension(fileName: string, mimeType?: string): string {
  const dotIdx = fileName.lastIndexOf(".");
  if (dotIdx >= 0) {
    return fileName.slice(dotIdx).toLowerCase();
  }
  return mimeType ? MIME_TO_EXT[mimeType.toLowerCase()] || "" : "";
}

/**
 * Resolves a safe HTTP Content-Type from filename extension or MIME type.
 */
export function resolveImageMimeType(fileName: string, mimeType?: string): string {
  const ext = resolveImageExtension(fileName, mimeType);
  if (ext && EXT_TO_MIME[ext]) {
    return EXT_TO_MIME[ext];
  }
  if (mimeType && mimeType.startsWith("image/")) {
    return mimeType.toLowerCase();
  }
  return "application/octet-stream";
}

/**
 * Compresses large raster images (> 1.2 MB or > 1920px) on the client via canvas
 * into crisp WebP so uploads stay well under Vercel's 4.5 MB serverless limit.
 */
async function compressImageIfNeeded(file: File): Promise<File> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return file;
  }

  const ext = resolveImageExtension(file.name, file.type);
  if (ext === ".svg" || ext === ".gif" || file.size <= 1.2 * 1024 * 1024) {
    return file;
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Image decode failed"));
        el.src = objectUrl;
      });

      const maxDim = 1920;
      let targetW = img.naturalWidth || img.width;
      let targetH = img.naturalHeight || img.height;
      if (targetW > maxDim || targetH > maxDim) {
        const scale = Math.min(maxDim / targetW, maxDim / targetH);
        targetW = Math.round(targetW * scale);
        targetH = Math.round(targetH * scale);
      }

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, targetW);
      canvas.height = Math.max(1, targetH);
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/webp", 0.86)
      );

      if (blob && blob.size > 0 && blob.size < file.size) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
      }
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    // Fall back to original file if browser canvas decoding isn't supported (e.g. AVIF edge case)
  }

  return file;
}

/**
 * Validates file extension, MIME type, and max size before upload or disk write.
 * Returns a human-readable error message or null when valid.
 */
export function validateImageFile(file: {
  name: string;
  type?: string;
  size: number;
}): string | null {
  const ext = resolveImageExtension(file.name, file.type);
  const mime = (file.type || "").toLowerCase();

  const extAllowed = (SUPPORTED_IMAGE_EXTENSIONS as readonly string[]).includes(ext);
  const mimeAllowed = !mime || (SUPPORTED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);

  if (!extAllowed || (!mimeAllowed && !mime.startsWith("image/"))) {
    return `"${file.name}" format is not supported. Supported formats: ${SUPPORTED_IMAGE_LABELS}.`;
  }

  if (file.size <= 0) {
    return `"${file.name}" is empty and cannot be uploaded.`;
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the ${MAX_IMAGE_SIZE_MB} MB size limit.`;
  }

  return null;
}

export interface BatchUploadResult {
  urls: string[];
  errors: string[];
}

/**
 * Uploads one or more image files to `/api/admin/upload` with upfront client
 * validation, bounded concurrency for smooth UX, and incremental progress callbacks.
 */
export async function uploadImageFiles(
  files: FileList | File[],
  onProgress?: (completed: number, total: number) => void
): Promise<BatchUploadResult> {
  const fileArray = Array.from(files);
  const total = fileArray.length;
  const urls: string[] = [];
  const errors: string[] = [];

  if (total === 0) {
    return { urls, errors };
  }

  const validFiles: File[] = [];
  for (const file of fileArray) {
    const validationErr = validateImageFile(file);
    if (validationErr) {
      errors.push(validationErr);
    } else {
      validFiles.push(file);
    }
  }

  let completed = fileArray.length - validFiles.length;
  onProgress?.(completed, total);

  // Upload up to 3 files concurrently so multiple images finish smoothly without saturating connections
  const concurrency = 3;
  for (let i = 0; i < validFiles.length; i += concurrency) {
    const batch = validFiles.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map(async (file) => {
        try {
          const uploadReady = await compressImageIfNeeded(file);
          if (uploadReady.size > 4.2 * 1024 * 1024) {
            return {
              error: `"${file.name}" is too large (${(uploadReady.size / (1024 * 1024)).toFixed(1)} MB) for serverless upload. Please resize below 4 MB.`,
            };
          }
          const body = new FormData();
          body.append("file", uploadReady);
          const res = await fetch("/api/admin/upload", { method: "POST", body });
          if (res.status === 413) {
            return { error: `"${file.name}" exceeds the 4.5 MB server upload limit.` };
          }
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.url) {
            return { error: data.error || `Failed to upload "${file.name}".` };
          }
          return { url: String(data.url) };
        } catch (err: any) {
          return { error: err?.message || `Network error uploading "${file.name}".` };
        } finally {
          completed += 1;
          onProgress?.(completed, total);
        }
      })
    );

    for (const item of batchResults) {
      if (item.url) urls.push(item.url);
      if (item.error) errors.push(item.error);
    }
  }

  return { urls, errors };
}
