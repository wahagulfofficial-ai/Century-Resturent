"use client";

import { motion } from "framer-motion";
import { Flame, Leaf, Minus, Plus, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { getCategory, type Locale, type MenuItem } from "@/data/sample-menu";
import { unitPrice, useCart } from "@/lib/cart";
import { formatPrice, getDict, t } from "@/lib/i18n";
import { Photo } from "./Photo";

const NOTE_MAX = 200;

/** Bottom sheet (mobile) / dialog (desktop) for choosing a variation, extras, quantity and notes. */
export function ItemSheet({ item, locale, onClose }: { item: MenuItem; locale: Locale; onClose: () => void }) {
  const d = getDict(locale);
  const { add, setOpen } = useCart();
  const cat = getCategory(item.categoryId)!;
  const [variationId, setVariationId] = useState(item.variations?.[0]?.id);
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const total = unitPrice(item, variationId, extraIds) * qty;
  const toggleExtra = (id: string) =>
    setExtraIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const submit = () => {
    add({ itemId: item.id, variationId, extraIds, qty, note: note.trim() || undefined });
    onClose();
    setOpen(true);
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button aria-label={d.sheet.close} className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 320 }}
        className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-lift sm:max-w-lg sm:rounded-3xl"
      >
        <div className="relative">
          <Photo icon={cat.icon} tone={cat.tone} label={d.preview.photo} image={item.image} locale={locale} sizes="(max-width: 640px) 100vw, 512px" className="h-48 sm:h-56" size="lg" />
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label={d.sheet.close}
            className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-century-charcoal shadow"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4 pt-5">
          <div className="flex items-start justify-between gap-3">
            <h2 id={titleId} className="font-display text-2xl font-semibold text-century-charcoal">
              {t(item.name, locale)}
            </h2>
            <span className="mt-1 shrink-0 rounded-full bg-century-sand px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-century-gold-dark">
              {d.preview.unconfirmed}
            </span>
          </div>
          {item.description && <p className="mt-2 text-[15px] text-century-ink/75">{t(item.description, locale)}</p>}
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {item.veg && <Tag icon={<Leaf size={13} />} label={d.menu.veg} className="bg-green-50 text-century-leaf" />}
            {item.spicy && <Tag icon={<Flame size={13} />} label={d.menu.spicy} className="bg-century-red-soft text-century-red" />}
          </div>

          {item.variations && (
            <fieldset className="mt-6">
              <legend className="flex w-full items-center justify-between text-sm font-semibold text-century-charcoal">
                {t(cat.name, locale)}
                <span className="rounded-full bg-century-charcoal px-2 py-0.5 text-[11px] font-medium text-white">{d.sheet.choose}</span>
              </legend>
              <div className="mt-3 space-y-2">
                {item.variations.map((v) => (
                  <label
                    key={v.id}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 transition ${
                      variationId === v.id ? "border-century-red bg-century-red-soft/50" : "border-century-charcoal/10 hover:border-century-charcoal/30"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input type="radio" name="variation" className="accent-century-red" checked={variationId === v.id} onChange={() => setVariationId(v.id)} />
                      {t(v.name, locale)}
                    </span>
                    <span className="text-sm font-semibold">{formatPrice(v.price, locale)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {item.extras && (
            <fieldset className="mt-6">
              <legend className="flex w-full items-center justify-between text-sm font-semibold text-century-charcoal">
                {d.sheet.extras}
                <span className="text-xs font-normal text-century-ink/60">{d.sheet.optional}</span>
              </legend>
              <div className="mt-3 space-y-2">
                {item.extras.map((x) => (
                  <label
                    key={x.id}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 transition ${
                      extraIds.includes(x.id) ? "border-century-red bg-century-red-soft/50" : "border-century-charcoal/10 hover:border-century-charcoal/30"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input type="checkbox" className="accent-century-red" checked={extraIds.includes(x.id)} onChange={() => toggleExtra(x.id)} />
                      {t(x.name, locale)}
                    </span>
                    <span className="text-sm font-semibold">+{formatPrice(x.price, locale)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <label className="mt-6 block">
            <span className="text-sm font-semibold text-century-charcoal">{d.sheet.notes}</span>
            <textarea
              value={note}
              maxLength={NOTE_MAX}
              onChange={(e) => setNote(e.target.value)}
              placeholder={d.sheet.notesPh}
              rows={2}
              className="mt-2 w-full resize-none rounded-2xl border border-century-charcoal/15 bg-century-cream/50 px-4 py-3 text-[15px] outline-none transition focus:border-century-red focus:ring-2 focus:ring-century-red/15"
            />
          </label>
        </div>

        <div className="flex items-center gap-3 border-t border-century-charcoal/10 bg-white px-5 py-4">
          <div className="flex items-center rounded-full border border-century-charcoal/15">
            <button aria-label="−" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-century-sand disabled:opacity-40" disabled={qty <= 1}>
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
            <button aria-label="+" onClick={() => setQty((q) => Math.min(99, q + 1))} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-century-sand">
              <Plus size={16} />
            </button>
          </div>
          <button onClick={submit} className="flex h-12 flex-1 items-center justify-between rounded-full bg-century-red px-5 font-semibold text-white shadow-card transition hover:bg-century-red-dark">
            <span>{d.sheet.addToCart}</span>
            <span>{formatPrice(total, locale)}</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Tag({ icon, label, className }: { icon: React.ReactNode; label: string; className: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium ${className}`}>
      {icon}
      {label}
    </span>
  );
}
