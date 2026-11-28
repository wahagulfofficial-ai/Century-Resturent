"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Globe, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Locale } from "@/data/sample-menu";
import { useCart } from "@/lib/cart";
import { getDict } from "@/lib/i18n";
import { Logo } from "./Logo";

/** `path` is the current page without the locale, e.g. "" or "/menu". */
export function Header({ locale, path }: { locale: Locale; path: string }) {
  const d = getDict(locale);
  const { count, setOpen, bump } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const other: Locale = locale === "en" ? "ar" : "en";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: `/${locale}`, label: d.nav.home },
    { href: `/${locale}/menu`, label: d.nav.menu },
    { href: `/${locale}#offers`, label: d.nav.offers },
    { href: `/${locale}#about`, label: d.nav.about },
    { href: `/${locale}#location`, label: d.nav.location },
  ];

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled ? "border-century-charcoal/10 bg-century-cream/90 shadow-sm backdrop-blur-md" : "border-transparent bg-century-cream"
      }`}
    >
      <div className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-300 ${scrolled ? "h-16" : "h-20"}`}>
        <Link href={`/${locale}`} aria-label="Century Restaurant">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-[15px] font-medium text-century-ink transition hover:bg-century-sand hover:text-century-red"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={`/${other}${path}`}
            hrefLang={other}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-century-charcoal/15 px-3 text-sm font-semibold text-century-ink transition hover:border-century-red hover:text-century-red"
          >
            <Globe size={16} aria-hidden />
            <span className={other === "ar" ? "font-arabic" : ""}>{d.lang}</span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-century-red text-white shadow-card transition hover:bg-century-red-dark"
            aria-label={`${d.cart.view} (${d.cart.items(count)})`}
          >
            <ShoppingBag size={18} />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={bump}
                  initial={{ scale: 0.4 }}
                  animate={{ scale: [1.35, 1] }}
                  transition={{ duration: 0.35 }}
                  className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-century-gold px-1 text-[11px] font-bold text-century-charcoal"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-century-ink lg:hidden"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            aria-expanded={drawer}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button aria-label={d.sheet.close} className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
            <motion.nav
              aria-label="Mobile"
              initial={{ x: locale === "ar" ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: locale === "ar" ? "-100%" : "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 end-0 flex w-[82%] max-w-sm flex-col bg-century-cream p-6 shadow-lift"
            >
              <div className="mb-8 flex items-center justify-between">
                <Logo />
                <button onClick={() => setDrawer(false)} aria-label={d.sheet.close} className="rounded-full p-2 hover:bg-century-sand">
                  <X size={22} />
                </button>
              </div>
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setDrawer(false)}
                  className="border-b border-century-charcoal/10 py-4 font-display text-2xl text-century-charcoal hover:text-century-red"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href={`/${locale}/menu`}
                onClick={() => setDrawer(false)}
                className="mt-auto rounded-full bg-century-red py-3.5 text-center font-semibold text-white"
              >
                {d.hero.order}
              </Link>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
