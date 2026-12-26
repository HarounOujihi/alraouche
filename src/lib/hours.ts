import type { OpeningDay } from "@/lib/data/types";
import type { DayOfWeek } from "@/types/schema";

const DAYS: DayOfWeek[] = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Current weekday and minutes in the restaurant's timezone. */
function tunisNow(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Tunis",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const day = DAYS.indexOf(get("weekday").toUpperCase() as DayOfWeek);
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export interface HoursGroup {
  from: DayOfWeek;
  to: DayOfWeek;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

/** Collapse consecutive days with identical hours: Mon–Thu 11:00–00:00, Fri–Sat 11:00–01:00 … */
export function groupHours(hours: OpeningDay[]): HoursGroup[] {
  const groups: HoursGroup[] = [];
  for (const h of hours) {
    const last = groups.at(-1);
    if (last && last.openTime === h.openTime && last.closeTime === h.closeTime && last.isClosed === h.isClosed) {
      last.to = h.dayOfWeek;
    } else {
      groups.push({ from: h.dayOfWeek, to: h.dayOfWeek, openTime: h.openTime, closeTime: h.closeTime, isClosed: h.isClosed });
    }
  }
  return groups;
}

export type OpenStatus = { open: true; closesAt: string } | { open: false; opensAt: string | null };

/** Handles service that ends after midnight (closeTime ≤ openTime belongs to the previous day). */
export function openStatus(hours: OpeningDay[], now = new Date()): OpenStatus {
  const { day, minutes } = tunisNow(now);
  const byDay = new Map(hours.map((h) => [h.dayOfWeek, h]));
  const today = byDay.get(DAYS[day]);
  const yesterday = byDay.get(DAYS[(day + 6) % 7]);

  if (yesterday && !yesterday.isClosed && toMin(yesterday.closeTime) <= toMin(yesterday.openTime)) {
    if (minutes < toMin(yesterday.closeTime)) return { open: true, closesAt: yesterday.closeTime };
  }
  if (today && !today.isClosed) {
    const o = toMin(today.openTime);
    const c = toMin(today.closeTime);
    const overnight = c <= o;
    if (minutes >= o && (overnight || minutes < c)) return { open: true, closesAt: today.closeTime };
    if (minutes < o) return { open: false, opensAt: today.openTime };
  }
  for (let i = 1; i <= 7; i++) {
    const next = byDay.get(DAYS[(day + i) % 7]);
    if (next && !next.isClosed) return { open: false, opensAt: next.openTime };
  }
  return { open: false, opensAt: null };
}
