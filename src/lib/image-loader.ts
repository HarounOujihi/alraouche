/**
 * next/image loader for the static export: catalog photos have pre-sized
 * copies (scripts/image-variants.py); other images are served as-is.
 */
const WIDTHS = [160, 320, 480]; // keep in sync with scripts/image-variants.py

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const m = /^\/images\/(products|categories)\/([^/]+\.webp)$/.exec(src);
  if (!m) return src;
  const w = WIDTHS.find((x) => x >= width);
  return w ? `/images/w/${w}/${m[1]}/${m[2]}` : src;
}
