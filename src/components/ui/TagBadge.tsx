import { Flame, Leaf, Star, TrendingUp, Users } from "lucide-react";
import type { TagSlug } from "@/lib/data/types";

const style: Record<TagSlug, { icon: typeof Flame; className: string }> = {
  signature: { icon: Star, className: "bg-ink text-gold-light" },
  "best-seller": { icon: TrendingUp, className: "bg-gold/15 text-gold-deep" },
  spicy: { icon: Flame, className: "bg-sumac-soft text-sumac" },
  vegetarian: { icon: Leaf, className: "bg-cedar-soft text-cedar" },
  sharing: { icon: Users, className: "bg-sand text-ink-soft" },
};

export function TagBadge({ tag, label, compact = false }: { tag: TagSlug; label: string; compact?: boolean }) {
  const { icon: Icon, className } = style[tag];
  return (
    <span
      title={label}
      className={`inline-flex items-center gap-1 rounded-full font-bold ${className} ${
        compact ? "size-6 justify-center" : "px-2.5 py-1 text-[0.6875rem]"
      }`}
    >
      <Icon className="size-3" aria-hidden />
      {compact ? <span className="sr-only">{label}</span> : label}
    </span>
  );
}
