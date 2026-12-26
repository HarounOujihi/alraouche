import type { CommonMessages } from "@/i18n/messages/common";
import type { OpeningDay } from "@/lib/data/types";
import { groupHours } from "@/lib/hours";

/** Weekly hours, consecutive identical days collapsed (Lundi – Jeudi · 11:00 – 00:00). */
export function HoursTable({ hours, t }: { hours: OpeningDay[]; t: Pick<CommonMessages, "days" | "hours"> }) {
  const groups = groupHours(hours);
  const everyDay = groups.length === 1 && hours.length === 7;

  return (
    <dl className="divide-y divide-sand">
      {groups.map((g) => (
        <div key={g.from} className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0">
          <dt className="font-semibold text-ink">
            {everyDay ? t.hours.everyDay : g.from === g.to ? t.days[g.from] : `${t.days[g.from]} – ${t.days[g.to]}`}
          </dt>
          <dd className={`text-end font-bold tabular-nums ${g.isClosed ? "text-sumac" : "text-ink-soft"}`}>
            {g.isClosed ? t.hours.closed : <span dir="ltr">{`${g.openTime} – ${g.closeTime}`}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
