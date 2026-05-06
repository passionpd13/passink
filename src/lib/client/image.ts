"use client";

/** Downscale + re-encode an image so the resulting data URL stays below the
 * server action body size limit. Works in any browser via canvas. */
export async function compressImage(
  file: File,
  opts?: { maxDim?: number; quality?: number; mime?: "image/jpeg" | "image/webp" }
): Promise<string> {
  const maxDim = opts?.maxDim ?? 1280;
  const quality = opts?.quality ?? 0.85;
  const mime = opts?.mime ?? "image/jpeg";

  // Load the image. createImageBitmap is widely supported and handles EXIF orientation.
  const bitmap = await createImageBitmap(file).catch(() => null);

  if (!bitmap) {
    // Fallback: keep raw data URL as-is. Caller should still size-check.
    return await readAsDataUrl(file);
  }

  const ratio = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * ratio));
  const h = Math.max(1, Math.round(bitmap.height * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return await readAsDataUrl(file);
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL(mime, quality);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/** Copy a data URL'd image to the system clipboard (PNG, best compat with paste-targets). */
export async function copyImageToClipboard(dataUrl: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!navigator.clipboard || typeof window.ClipboardItem !== "function") return false;
  try {
    const blob = await reencodeToPng(dataUrl);
    await navigator.clipboard.write([
      new ClipboardItem({ "image/png": blob })
    ]);
    return true;
  } catch {
    return false;
  }
}

async function reencodeToPng(dataUrl: string): Promise<Blob> {
  const r = await fetch(dataUrl);
  const srcBlob = await r.blob();
  const bitmap = await createImageBitmap(srcBlob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("NO_CTX");
  ctx.drawImage(bitmap, 0, 0);
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("ENCODE"))), "image/png");
  });
}
