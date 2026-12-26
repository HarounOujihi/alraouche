"use client";

import { BookOpen, Home, MapPin, Menu as MenuIcon, Phone, ScrollText, ShoppingBag, Sparkles, Tag, UtensilsCrossed, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useCartCount } from "@/lib/cart-store";
import { isActivePath, lp } from "@/lib/paths";
import { LanguageSwitcher } from "./LanguageSwitcher";

/** App-style tab bar for phones (hidden from `lg`). Respects the home-indicator safe area. */
export function BottomNav({ phone, phoneDisplay }: { phone: string; phoneDisplay: string }) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const count = useCartCount();
  // The sheet belongs to the page it was opened on: navigating closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const moreOpen = openedOn === pathname;
  const setMoreOpen = (open: boolean) => setOpenedOn(open ? pathname : null);
  const nav = dict.common.nav;

  useEffect(() => {
    document.body.style.overflow = moreOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [moreOpen]);

  const home = lp(locale);
  const tabs = [
    { href: home, label: nav.home, icon: Home, active: isActivePath(pathname, home, true) },
    { href: lp(locale, "/menu"), label: nav.menu, icon: UtensilsCrossed },
    { href: lp(locale, "/promotions"), label: nav.promotions, icon: Tag },
    { href: lp(locale, "/cart"), label: nav.cart, icon: ShoppingBag, badge: count },
  ];

  const more = [
    { href: lp(locale, "/story"), label: nav.story, icon: ScrollText },
    { href: lp(locale, "/blog"), label: nav.blog, icon: BookOpen },
    { href: lp(locale, "/contact"), label: nav.contact, icon: MapPin },
  ];
  const moreActive = more.some((m) => isActivePath(pathname, m.href));

  return (
    <>
      <nav
        aria-label="Tabs"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/8 bg-paper/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
          {tabs.map((t) => {
            const active = t.active ?? isActivePath(pathname, t.href);
            const Icon = t.icon;
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-full flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold transition-colors ${
                    active ? "text-ink" : "text-ink-muted"
                  }`}
                >
                  <span
                    className={`relative grid h-8 w-14 place-items-center rounded-full transition-colors ${
                      active ? "bg-sand" : ""
                    }`}
                  >
                    <Icon className="size-[1.375rem]" strokeWidth={active ? 2.4 : 1.9} aria-hidden />
                    {!!t.badge && (
                      <span
                        key={t.badge}
                        className="absolute end-1.5 -top-1 grid min-w-[1.125rem] place-items-center rounded-full bg-sumac px-1 text-[0.625rem] font-extrabold leading-[1.125rem] text-white animate-pop"
                      >
                        {t.badge}
                      </span>
                    )}
                  </span>
                  {t.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-expanded={moreOpen}
              className={`flex h-full w-full flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold ${
                moreActive ? "text-ink" : "text-ink-muted"
              }`}
            >
              <span className={`grid h-8 w-14 place-items-center rounded-full ${moreActive ? "bg-sand" : ""}`}>
                <MenuIcon className="size-[1.375rem]" aria-hidden />
              </span>
              {nav.more}
            </button>
          </li>
        </ul>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={nav.more}>
          <button
            type="button"
            aria-label={dict.common.actions.close}
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-night/50 backdrop-blur-[2px]"
          />
          <div className="absolute inset-x-0 bottom-0 rounded-t-[2rem] bg-paper px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-lift animate-rise">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-sand-deep" />
            <div className="mb-3 flex items-center justify-between">
              <span className="eyebrow flex items-center gap-1.5">
                <Sparkles className="size-3.5" aria-hidden /> Al Raouche
              </span>
              <button type="button" onClick={() => setMoreOpen(false)} className="btn btn-ghost btn-icon" aria-label={dict.common.actions.close}>
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <ul className="grid gap-2">
              {more.map((m) => {
                const Icon = m.icon;
                return (
                  <li key={m.href}>
                    <Link href={m.href} className="flex items-center gap-4 rounded-2xl bg-white px-4 py-3.5 font-semibold shadow-soft">
                      <span className="grid size-10 place-items-center rounded-xl bg-cream text-gold">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      {m.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <a href={`tel:${phone}`} className="flex items-center gap-4 rounded-2xl bg-ink px-4 py-3.5 font-semibold text-cream">
                  <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-gold-light">
                    <Phone className="size-5" aria-hidden />
                  </span>
                  {dict.common.actions.call}
                  <span className="ms-auto font-bold tabular-nums" dir="ltr">
                    {phoneDisplay}
                  </span>
                </a>
              </li>
            </ul>
            <div className="mt-5">
              <LanguageSwitcher variant="list" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
