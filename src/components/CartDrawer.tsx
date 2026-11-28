"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Info, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { getCategory, getItem, type Locale } from "@/data/sample-menu";
import { linePrice, unitPrice, useCart } from "@/lib/cart";
import { formatPrice, getDict, t } from "@/lib/i18n";
import { Photo } from "./Photo";

export function CartDrawer({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const { lines, open, setOpen, setQty, remove, subtotal } = useCart();
  const rtl = locale === "ar";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label={d.sheet.close} className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={d.cart.title}
            initial={{ x: rtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: rtl ? "-100%" : "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-century-cream shadow-lift"
          >
            <div className="flex items-center justify-between border-b border-century-charcoal/10 px-5 py-4">
              <h2 className="font-display text-2xl font-semibold">{d.cart.title}</h2>
              <button onClick={() => setOpen(false)} aria-label={d.sheet.close} className="rounded-full p-2 hover:bg-century-sand">
                <X size={22} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-century-sand text-century-red">
                  <ShoppingBag size={34} strokeWidth={1.5} />
                </span>
                <p className="text-century-ink/70">{d.cart.empty}</p>
                <Link href={`/${locale}/menu`} onClick={() => setOpen(false)} className="rounded-full bg-century-red px-6 py-3 font-semibold text-white">
                  {d.cart.emptyCta}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-3 overflow-y-auto p-5">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => {
                      const item = getItem(line.itemId);
                      if (!item) return null;
                      const cat = getCategory(item.categoryId)!;
                      const variation = item.variations?.find((v) => v.id === line.variationId);
                      const extras = (item.extras ?? []).filter((x) => line.extraIds.includes(x.id));
                      return (
                        <motion.li
                          key={line.key}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: rtl ? -40 : 40 }}
                          className="flex gap-3 rounded-2xl bg-white p-3 shadow-card"
                        >
                          <Photo icon={cat.icon} tone={cat.tone} label={d.preview.photo} image={item.image} locale={locale} sizes="64px" className="h-16 w-16 shrink-0 rounded-xl" size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold leading-snug">{t(item.name, locale)}</p>
                              <p className="shrink-0 text-sm font-semibold">{formatPrice(linePrice(line), locale)}</p>
                            </div>
                            {/* Line total above, unit price here, so "2 × QAR 5 = QAR 10" is clear. */}
                            <p className="text-xs text-century-ink/60">
                              {line.qty} × {formatPrice(unitPrice(item, line.variationId, line.extraIds), locale)} {d.cart.each}
                            </p>
                            {(variation || extras.length > 0) && (
                              <p className="mt-0.5 text-xs text-century-ink/60">
                                {[variation && t(variation.name, locale), ...extras.map((x) => t(x.name, locale))].filter(Boolean).join(" · ")}
                              </p>
                            )}
                            {line.note && (
                              <p className="mt-0.5 truncate text-xs italic text-century-ink/60">
                                {d.cart.note}: {line.note}
                              </p>
                            )}
                            <div className="mt-2 flex items-center justify-between">
                              <div className="flex items-center rounded-full border border-century-charcoal/15">
                                <button aria-label="−" onClick={() => setQty(line.key, line.qty - 1)} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-century-sand">
                                  <Minus size={14} />
                                </button>
                                <span className="w-6 text-center text-sm font-semibold">{line.qty}</span>
                                <button aria-label="+" onClick={() => setQty(line.key, line.qty + 1)} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-century-sand">
                                  <Plus size={14} />
                                </button>
                              </div>
                              <button onClick={() => remove(line.key)} className="inline-flex items-center gap-1 text-xs font-medium text-century-red hover:underline">
                                <Trash2 size={14} />
                                {d.cart.remove}
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="space-y-2 border-t border-century-charcoal/10 bg-white p-5">
                  <Row label={d.cart.subtotal} value={formatPrice(subtotal, locale)} />
                  <Row label={d.cart.delivery} value={d.cart.deliveryTbc} muted />
                  <Row label={d.cart.total} value={formatPrice(subtotal, locale)} bold />
                  <Link
                    href={`/${locale}/checkout`}
                    onClick={() => setOpen(false)}
                    className="mt-3 flex h-12 w-full items-center justify-center rounded-full bg-century-red font-semibold text-white hover:bg-century-red/90"
                  >
                    {d.cart.checkout}
                  </Link>
                  <p className="flex items-start gap-1.5 pt-1 text-xs text-century-ink/60">
                    <Info size={14} className="mt-px shrink-0" />
                    {d.cart.checkoutHint}
                  </p>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Row({ label, value, bold, muted }: { label: string; value: string; bold?: boolean; muted?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "pt-1 text-lg font-bold" : "text-sm"} ${muted ? "text-century-ink/60" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
