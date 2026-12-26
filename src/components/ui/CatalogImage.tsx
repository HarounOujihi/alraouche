import imageLoader from "@/lib/image-loader";

const WIDTHS = [160, 320, 480, 640];

/**
 * Plain responsive <img> for catalog photos in long lists (menu, carousels).
 * Same files as next/image with our loader, but no client component per
 * picture: the menu renders ~100 of them and each next/image hydrates.
 */
export function CatalogImage({
  src,
  alt,
  width,
  height,
  sizes,
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized variants, see image-loader.ts
    <img
      src={imageLoader({ src, width })}
      srcSet={WIDTHS.map((w) => `${imageLoader({ src, width: w })} ${w}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}
