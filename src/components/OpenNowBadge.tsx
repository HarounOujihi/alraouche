"use client";

import { useEffect, useState } from "react";
import { fill } from "@/i18n/format";
import { useI18n } from "@/i18n/I18nProvider";
import type { OpeningDay } from "@/lib/data/types";
import { openStatus, type OpenStatus } from "@/lib/hours";

/** Live "open now" pill, computed on the client (the page itself is static). */
export function OpenNowBadge({ hours, className = "" }: { hours: OpeningDay[]; className?: string }) {
  const { dict } = useI18n();
  const [status, setStatus] = useState<OpenStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(openStatus(hours));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [hours]);

  if (!status) return <span className={`inline-block h-7 w-36 rounded-full bg-ink/5 ${className}`} aria-hidden />;

  const h = dict.common.hours;
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
        status.open ? "bg-cedar-soft text-cedar" : "bg-sumac-soft text-sumac"
      } ${className}`}
    >
      <span className="relative flex size-2">
        {status.open && <span className="absolute inset-0 animate-ping rounded-full bg-cedar/60" />}
        <span className={`relative size-2 rounded-full ${status.open ? "bg-cedar" : "bg-sumac"}`} />
      </span>
      {status.open ? h.openNow : h.closedNow}
      <span className="font-semibold opacity-80">
        ·{" "}
        {status.open
          ? fill(h.closesAt, { time: status.closesAt })
          : status.opensAt && fill(h.opensAt, { time: status.opensAt })}
      </span>
    </span>
  );
}
