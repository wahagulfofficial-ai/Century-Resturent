"use client";

import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { categories, menuItems, type Locale } from "@/data/sample-menu";
import { getDict, t } from "@/lib/i18n";
import { DishCard } from "./DishCard";
import { PrintedMenus } from "./PrintedMenus";

/** Menu page: search, sticky category tabs with scroll-spy, and dish lists per category. */
export function MenuBrowser({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(categories[0].slug);
  const tabsRef = useRef<HTMLDivElement>(null);

  const q = query.trim().toLowerCase();
  const groups = useMemo(
    () =>
      categories
        .map((c) => ({
          cat: c,
          items: menuItems.filter(
            (i) => i.categoryId === c.id && (!q || i.name.en.toLowerCase().includes(q) || i.name.ar.includes(query.trim())),
          ),
        }))
        .filter((g) => g.items.length > 0),
    [q, query],
  );

  // Scroll-spy: highlight the tab of the section in view.
  useEffect(() => {
    const els = groups.map((g) => document.getElementById(g.cat.slug)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groups]);

  // Keep the active tab visible in the horizontal tab strip.
  useEffect(() => {
    const tab = tabsRef.current?.querySelector<HTMLElement>(`[data-slug="${active}"]`);
    tab?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  const jump = (slug: string) => {
    const el = document.getElementById(slug);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 150;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <>
      <section className="relative overflow-hidden bg-century-charcoal text-white">
        <div aria-hidden className="absolute -end-32 -top-32 h-96 w-96 rounded-full bg-century-red/40 blur-[110px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:py-16">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">{d.menu.title}</h1>
          <p className="mt-3 max-w-xl text-white/70">{d.menu.sub}</p>
          <label className="relative mt-8 block max-w-xl">
            <span className="sr-only">{d.menu.search}</span>
            <Search size={20} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-century-ink/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value.slice(0, 60))}
              placeholder={d.menu.search}
              className="h-14 w-full rounded-2xl bg-white pe-12 ps-12 text-[16px] text-century-charcoal shadow-lift outline-none ring-century-gold/60 placeholder:text-century-ink/45 focus:ring-4"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label={d.sheet.close} className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-century-ink/60 hover:bg-century-sand">
                <X size={18} />
              </button>
            )}
          </label>
        </div>
      </section>

      <div className="sticky top-16 z-30 border-b border-century-charcoal/10 bg-century-cream/95 backdrop-blur">
        <div ref={tabsRef} className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3" role="tablist" aria-label={d.nav.menu}>
          {groups.map(({ cat }) => (
            <button
              key={cat.id}
              data-slug={cat.slug}
              role="tab"
              aria-selected={active === cat.slug}
              onClick={() => jump(cat.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                active === cat.slug ? "bg-century-red text-white shadow-card" : "bg-white text-century-ink hover:bg-century-sand"
              }`}
            >
              {t(cat.name, locale)}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-32 pt-8">
        {groups.length === 0 && <p className="py-20 text-center text-century-ink/60">{d.menu.empty}</p>}
        {groups.map(({ cat, items }) => (
          <section key={cat.id} id={cat.slug} className="scroll-mt-40 py-6">
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-century-charcoal sm:text-3xl">{t(cat.name, locale)}</h2>
              <span className="text-sm text-century-ink/55">{d.menu.dishes(items.length)}</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <DishCard key={item.id} item={item} locale={locale} layout="row" />
              ))}
            </div>
          </section>
        ))}
        <PrintedMenus locale={locale} />
      </div>
    </>
  );
}
