"use client";

import { Phone, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Emblem } from "@/components/brand/Emblem";
import { Wordmark } from "@/components/brand/Wordmark";
import { useI18n } from "@/i18n/I18nProvider";
import { useCartCount } from "@/lib/cart-store";
import { isActivePath, lp } from "@/lib/paths";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function SiteHeader({ phone, phoneDisplay }: { phone: string; phoneDisplay: string }) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const count = useCartCount();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: lp(locale, "/menu"), label: dict.common.nav.menu },
    { href: lp(locale, "/promotions"), label: dict.common.nav.promotions },
    { href: lp(locale, "/story"), label: dict.common.nav.story },
    { href: lp(locale, "/blog"), label: dict.common.nav.blog },
    { href: lp(locale, "/contact"), label: dict.common.nav.contact },
  ];

  return (
    <header
      className={`pt-safe sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled ? "bg-paper/85 shadow-[0_1px_0_rgb(58_36_38/0.08)] backdrop-blur-xl" : "bg-paper/0"
      }`}
    >
      <div className="container-page flex h-[var(--header-h)] items-center gap-3">
        <Link href={lp(locale)} className="flex min-w-0 items-center gap-2.5" aria-label={dict.common.brand.name}>
          <Emblem className="h-10 shrink-0 text-ink lg:h-12" />
          <Wordmark
            locale={locale}
            tagline={dict.common.brand.tagline}
            className="min-w-0 max-sm:[&>span:last-child]:hidden lg:max-2xl:[&>span:last-child]:hidden"
          />
        </Link>

        <nav className="ms-auto hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => {
            const active = isActivePath(pathname, l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-3 py-2 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors xl:px-3.5 ${
                  active ? "text-ink" : "text-ink-soft hover:text-ink"
                }`}
              >
                {l.label}
                {active && <span className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-gold" />}
              </Link>
            );
          })}
        </nav>

        <div className="ms-auto flex items-center gap-1.5 lg:ms-4">
          <a href={`tel:${phone}`} className="btn btn-ghost btn-sm hidden 2xl:inline-flex" dir="ltr">
            <Phone className="size-4" aria-hidden />
            {phoneDisplay}
          </a>
          <LanguageSwitcher />
          <Link
            href={lp(locale, "/cart")}
            className="btn btn-primary btn-icon relative max-lg:hidden"
            aria-label={`${dict.common.nav.cart} (${count})`}
          >
            <ShoppingBag className="size-5" aria-hidden />
            {count > 0 && (
              <span
                key={count}
                className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.6875rem] font-extrabold text-white animate-pop"
              >
                {count}
              </span>
            )}
          </Link>
          <Link href={lp(locale, "/menu")} className="btn btn-gold hidden lg:inline-flex">
            <span className="xl:hidden">{dict.common.actions.order}</span>
            <span className="max-xl:hidden">{dict.common.actions.orderNow}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
