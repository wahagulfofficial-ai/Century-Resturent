"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Flame, Leaf, Plus } from "lucide-react";
import { useState } from "react";
import { getCategory, type Locale, type MenuItem } from "@/data/sample-menu";
import { formatPrice, getDict, t } from "@/lib/i18n";
import { ItemSheet } from "./ItemSheet";
import { Photo } from "./Photo";

export function DishCard({ item, locale, layout = "grid" }: { item: MenuItem; locale: Locale; layout?: "grid" | "row" }) {
  const d = getDict(locale);
  const [open, setOpen] = useState(false);
  const cat = getCategory(item.categoryId)!;
  const soldOut = item.availability === "sold_out";
  const orderable = !soldOut && item.price !== null;
  const minPrice = item.variations ? Math.min(...item.variations.map((v) => v.price)) : item.price;

  const price =
    minPrice === null ? (
      <span className="text-sm font-medium text-century-ink/60">{d.menu.priceTbc}</span>
    ) : (
      <span className="font-semibold text-century-charcoal">
        {item.variations && <span className="me-1 text-xs font-normal text-century-ink/60">{d.menu.from}</span>}
        {formatPrice(minPrice, locale)}
      </span>
    );

  const badges = (
    <span className="flex gap-1.5">
      {item.veg && (
        <span title={d.menu.veg} className="flex h-6 w-6 items-center justify-center rounded-full bg-green-50 text-century-leaf">
          <Leaf size={13} aria-label={d.menu.veg} />
        </span>
      )}
      {item.spicy && (
        <span title={d.menu.spicy} className="flex h-6 w-6 items-center justify-center rounded-full bg-century-red-soft text-century-red">
          <Flame size={13} aria-label={d.menu.spicy} />
        </span>
      )}
    </span>
  );

  const addButton = (
    <button
      type="button"
      disabled={!orderable}
      onClick={() => setOpen(true)}
      aria-label={`${d.menu.add} ${t(item.name, locale)}`}
      className="inline-flex h-10 items-center gap-1 rounded-full bg-century-red px-4 text-sm font-semibold text-white shadow-card transition hover:bg-century-red-dark active:scale-95 disabled:cursor-not-allowed disabled:bg-century-charcoal/15 disabled:text-century-ink/50 disabled:shadow-none"
    >
      <Plus size={16} />
      {d.menu.add}
    </button>
  );

  return (
    <>
      {layout === "grid" ? (
        <motion.article
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className={`group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-card transition-shadow hover:shadow-lift ${soldOut ? "opacity-60" : ""}`}
        >
          <button type="button" onClick={() => orderable && setOpen(true)} className="relative block text-start" tabIndex={-1} aria-hidden>
            <Photo icon={cat.icon} tone={cat.tone} label={d.preview.photo} image={item.image} locale={locale} className="aspect-[4/3] transition duration-500 group-hover:scale-[1.03]" />
            {soldOut && <span className="absolute end-3 top-3 rounded-full bg-century-charcoal px-3 py-1 text-xs font-semibold text-white">{d.menu.soldOut}</span>}
          </button>
          <div className="flex flex-1 flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-lg font-semibold leading-snug text-century-charcoal">{t(item.name, locale)}</h3>
              {badges}
            </div>
            <p className="mt-1 text-xs text-century-ink/55">{t(cat.name, locale)}</p>
            <div className="mt-auto flex items-center justify-between gap-2 pt-4">
              {price}
              {addButton}
            </div>
          </div>
        </motion.article>
      ) : (
        <article className={`flex gap-4 rounded-3xl bg-white p-3 shadow-card transition hover:shadow-lift ${soldOut ? "opacity-60" : ""}`}>
          <button type="button" onClick={() => orderable && setOpen(true)} className="relative shrink-0" tabIndex={-1} aria-hidden>
            <Photo icon={cat.icon} tone={cat.tone} label={d.preview.photo} image={item.image} locale={locale} sizes="128px" className="h-28 w-28 rounded-2xl sm:h-32 sm:w-32" size="sm" />
          </button>
          <div className="flex min-w-0 flex-1 flex-col py-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-[17px] font-semibold leading-snug text-century-charcoal">{t(item.name, locale)}</h3>
              {badges}
            </div>
            {item.description && <p className="mt-1 line-clamp-2 text-sm text-century-ink/65">{t(item.description, locale)}</p>}
            {soldOut && <p className="mt-1 text-xs font-semibold text-century-red">{d.menu.soldOut}</p>}
            <div className="mt-auto flex items-center justify-between gap-2 pt-2">
              {price}
              {addButton}
            </div>
          </div>
        </article>
      )}
      <AnimatePresence>{open && <ItemSheet item={item} locale={locale} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}
