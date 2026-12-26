"use client";

import Link from "next/link";
import { Emblem } from "@/components/brand/Emblem";
import { useI18n } from "@/i18n/I18nProvider";
import { lp } from "@/lib/paths";

export default function NotFound() {
  const { locale, dict } = useI18n();
  const t = dict.common.notFound;
  return (
    <div className="container-page flex flex-col items-center py-24 text-center pb-tabbar">
      <Emblem className="h-32 text-sand-deep animate-float" />
      <p className="mt-6 font-display text-7xl font-semibold text-gold">404</p>
      <h1 className="heading-md mt-2">{t.title}</h1>
      <p className="mt-3 max-w-md text-ink-soft">{t.text}</p>
      <Link href={lp(locale)} className="btn btn-primary mt-8">
        {t.cta}
      </Link>
    </div>
  );
}
