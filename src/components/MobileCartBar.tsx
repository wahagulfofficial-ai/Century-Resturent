"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import type { Locale } from "@/data/sample-menu";
import { useCart } from "@/lib/cart";
import { formatPrice, getDict } from "@/lib/i18n";

/** "View cart · N items · QAR total" bar, always within thumb reach on phones. */
export function MobileCartBar({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const { count, subtotal, setOpen, open } = useCart();
  return (
    <AnimatePresence>
      {count > 0 && !open && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          exit={{ y: 100 }}
          className="fixed inset-x-0 bottom-0 z-30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <button
            onClick={() => setOpen(true)}
            className="flex h-14 w-full items-center justify-between rounded-2xl bg-century-red px-5 text-white shadow-lift"
          >
            <span className="flex items-center gap-2 font-semibold">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/20 px-1.5 text-sm">{count}</span>
              {d.cart.view}
            </span>
            <span className="flex items-center gap-2 font-semibold">
              {formatPrice(subtotal, locale)}
              <ShoppingBag size={18} />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
