"use client";

import { useEffect } from "react";
import { defaultLocale, isLocale, LOCALE_STORAGE_KEY } from "@/i18n/config";

export function LocaleRedirect() {
  useEffect(() => {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    const browser = navigator.languages
      .map((l) => l.slice(0, 2).toLowerCase())
      .find((l) => isLocale(l));
    const locale = saved && isLocale(saved) ? saved : (browser ?? defaultLocale);
    window.location.replace(`/${locale}/`);
  }, []);
  return null;
}
