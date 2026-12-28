/** Public bucket holding every tenant's uploads; the gateway stores paths relative to it. */
export const MEDIA_HOST = "https://s3.soldx.tn/mahd/pub-sawi";

/** `org-al-raouche/hommos.webp` → absolute URL. Absolute URLs are kept as they are. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${MEDIA_HOST}/${path.replace(/^\/+/, "")}`;
}
