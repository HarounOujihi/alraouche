import type { CSSProperties } from "react";

const mask: CSSProperties = {
  WebkitMask: "url(/brand/emblem.svg) center / contain no-repeat",
  mask: "url(/brand/emblem.svg) center / contain no-repeat",
};

/**
 * The Al Raouche emblem (cedar on the Raouché rock). Painted with
 * `currentColor` through a CSS mask, so `text-*` classes recolor it.
 */
export function Emblem({ className = "", label }: { className?: string; label?: string }) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block aspect-[1677/1909] bg-current ${className}`}
      style={mask}
    />
  );
}
