import { getImageProps } from "next/image";

/**
 * Plain responsive <img> for catalog photos in long lists (menu, carousels): the same optimized
 * files as next/image, without a client component per picture (the menu renders ~100 of them).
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
  const { props } = getImageProps({
    src,
    alt,
    width,
    height,
    sizes,
    className,
    loading: priority ? "eager" : "lazy",
    fetchPriority: priority ? "high" : undefined,
  });
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- getImageProps output, alt included
  return <img {...props} decoding="async" />;
}
