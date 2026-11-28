"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, ZoomIn } from "lucide-react";
import { useEffect, useState } from "react";
import { printedMenus } from "@/data/photos";
import type { Locale } from "@/data/sample-menu";
import { getDict } from "@/lib/i18n";
import { Photo } from "./Photo";

/** Thumbnails of the restaurant's printed menus, with a full-size viewer. */
export function PrintedMenus({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const current = open === null ? null : printedMenus[open];

  return (
    <section id="printed-menus" className="border-t border-century-charcoal/10 py-10">
      <h2 className="font-display text-2xl font-semibold text-century-charcoal sm:text-3xl">{d.menu.printedTitle}</h2>
      <p className="mt-2 max-w-2xl text-sm text-century-ink/65">{d.menu.printedSub}</p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {printedMenus.map((m, i) => (
          <button
            key={m.src}
            type="button"
            onClick={() => setOpen(i)}
            className="group overflow-hidden rounded-2xl bg-white text-start shadow-card transition hover:-translate-y-1 hover:shadow-lift"
            aria-label={`${d.menu.open}: ${m.alt[locale]}`}
          >
            <span className="relative block">
              <Photo icon="dinner" tone="charcoal" label="" image={m} locale={locale} sizes="(max-width: 640px) 50vw, 200px" className="aspect-[3/4]" />
              <span className="absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-century-charcoal opacity-0 shadow transition group-hover:opacity-100">
                <ZoomIn size={16} />
              </span>
            </span>
            <span className="block px-3 py-2 text-xs font-semibold text-century-ink/70">{m.date[locale]}</span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {current && (
          <motion.div className="fixed inset-0 z-[60] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button aria-label={d.sheet.close} className="absolute inset-0 bg-black/80" onClick={() => setOpen(null)} />
            <motion.figure
              role="dialog"
              aria-modal="true"
              aria-label={current.alt[locale]}
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              className="relative flex max-h-full flex-col items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- full-size viewer keeps the original pixels */}
              <img src={current.src} alt={current.alt[locale]} className="max-h-[82vh] w-auto rounded-xl object-contain shadow-lift" />
              <figcaption className="mt-3 text-center text-sm text-white/80">
                {current.alt[locale]} · {current.credit}
              </figcaption>
              <button onClick={() => setOpen(null)} aria-label={d.sheet.close} className="absolute -top-2 end-0 flex h-10 w-10 -translate-y-full items-center justify-center rounded-full bg-white text-century-charcoal">
                <X size={20} />
              </button>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
