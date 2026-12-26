import { Clock, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Emblem } from "@/components/brand/Emblem";
import { Wordmark } from "@/components/brand/Wordmark";
import type { Locale } from "@/i18n/config";
import type { CommonMessages } from "@/i18n/messages/common";
import type { RestaurantInfo } from "@/lib/data/types";
import { groupHours } from "@/lib/hours";
import { lp } from "@/lib/paths";

export function SiteFooter({ locale, t, info }: { locale: Locale; t: CommonMessages; info: RestaurantInfo }) {
  const hourGroups = groupHours(info.hours);
  const explore = [
    { href: lp(locale, "/menu"), label: t.nav.menu },
    { href: lp(locale, "/promotions"), label: t.nav.promotions },
    { href: lp(locale, "/story"), label: t.nav.story },
    { href: lp(locale, "/blog"), label: t.nav.blog },
    { href: lp(locale, "/contact"), label: t.nav.contact },
  ];

  return (
    <footer className="relative overflow-hidden bg-night text-cream/80">
      <Emblem className="pointer-events-none absolute -end-24 -bottom-24 h-[28rem] text-white/[0.035]" />
      <div className="container-page relative grid gap-10 py-14 pb-tabbar md:grid-cols-2 lg:grid-cols-4 lg:pb-14">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3 text-cream">
            <Emblem className="h-16 text-cream" />
            <Wordmark locale={locale} tagline={t.brand.tagline} />
          </div>
          <p className="mt-5 max-w-sm leading-relaxed">{t.footer.about}</p>
          <p className="mt-4 inline-flex rounded-full border border-cream/15 px-3 py-1.5 text-xs font-semibold text-gold-light">
            {t.footer.delivery}
          </p>
        </div>

        <div>
          <h2 className="eyebrow mb-4">{t.footer.visit}</h2>
          <ul className="space-y-3 text-[0.9375rem]">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <span>
                {info.zipCode} {t.address.street}, {t.address.city}
                <br />
                {t.address.country}
              </span>
            </li>
            <li>
              <a href={`tel:${info.phone}`} className="flex gap-3 font-semibold text-cream hover:text-gold-light">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <span dir="ltr">{info.phoneDisplay}</span>
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <ul className="space-y-1">
                {hourGroups.map((g) => (
                  <li key={g.from}>
                    {g.from === g.to ? t.days[g.from] : `${t.days[g.from]} – ${t.days[g.to]}`}
                    {" · "}
                    <span dir="ltr" className="tabular-nums">
                      {g.isClosed ? t.hours.closed : `${g.openTime} – ${g.closeTime}`}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-4">{t.footer.explore}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[0.9375rem] lg:grid-cols-1">
            {explore.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-gold-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col gap-2 py-5 pb-tabbar text-xs text-cream/50 sm:flex-row sm:justify-between lg:pb-5">
          <span>
            © {new Date().getFullYear()} Al Raouche · الروشة. {t.footer.rights}
          </span>
          <span>{t.footer.madeWith}</span>
        </div>
      </div>
    </footer>
  );
}
