"use client";

import { Languages } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LOCALE_STORAGE_KEY, locales, localeLabel, switchLocalePath, type Locale } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Target path for a locale. Pages whose slug differs per language (blog posts)
 * publish `<link rel="alternate" hreflang>` through their metadata; use it when present.
 */
function targetPath(pathname: string, next: Locale) {
  const alt = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${next}"]`);
  if (alt?.href) return new URL(alt.href).pathname;
  return switchLocalePath(pathname, next);
}

export function LanguageSwitcher({ variant = "compact" }: { variant?: "compact" | "list" }) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (next: Locale) => {
    setOpen(false);
    localStorage.setItem(LOCALE_STORAGE_KEY, next);
    if (next !== locale) router.push(targetPath(pathname, next));
  };

  if (variant === "list") {
    return (
      <div className="flex gap-2" role="group" aria-label={dict.common.actions.language}>
        {locales.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            onClick={() => go(l)}
            aria-pressed={l === locale}
            className={`btn btn-sm flex-1 ${l === locale ? "btn-primary" : "btn-ghost"}`}
          >
            {localeLabel[l].native}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${dict.common.actions.language}: ${localeLabel[locale].short}`}
        className="btn btn-ghost btn-sm gap-1.5 px-3"
      >
        <Languages className="size-4" aria-hidden />
        <span className="text-xs font-extrabold">{localeLabel[locale].short}</span>
      </button>
      {open && (
        <div
          role="menu"
          className="absolute end-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl bg-white p-1.5 shadow-lift animate-rise"
        >
          {locales.map((l) => (
            <button
              key={l}
              role="menuitemradio"
              aria-checked={l === locale}
              type="button"
              lang={l}
              dir={l === "ar" ? "rtl" : "ltr"}
              onClick={() => go(l)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-start text-sm font-semibold transition-colors ${
                l === locale ? "bg-cream text-ink" : "text-ink-soft hover:bg-paper"
              }`}
            >
              {localeLabel[l].native}
              <span className="text-[0.6875rem] font-extrabold text-gold-deep">{localeLabel[l].short}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
