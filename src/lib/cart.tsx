"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getItem, type MenuItem } from "@/data/sample-menu";

/**
 * Client-side cart for the preview.
 *
 * Lines hold only ids and quantities, never prices: the price shown is looked
 * up from the menu data. In the real build the server re-prices the cart
 * (POST /api/cart/quote) and client totals are never trusted.
 */
export interface CartLine {
  key: string;
  itemId: string;
  variationId?: string;
  extraIds: string[];
  qty: number;
  note?: string;
}

const STORAGE_KEY = "century.cart.v1";
const MAX_QTY = 99;

export function unitPrice(item: MenuItem, variationId?: string, extraIds: string[] = []) {
  const base = item.variations?.find((v) => v.id === variationId)?.price ?? item.price ?? 0;
  const extras = (item.extras ?? [])
    .filter((x) => extraIds.includes(x.id))
    .reduce((sum, x) => sum + x.price, 0);
  return base + extras;
}

export function linePrice(line: CartLine) {
  const item = getItem(line.itemId);
  return item ? unitPrice(item, line.variationId, line.extraIds) * line.qty : 0;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (line: Omit<CartLine, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** Increments whenever something is added, to animate the cart badge. */
  bump: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const lineKey = (l: Omit<CartLine, "key" | "qty">) =>
  [l.itemId, l.variationId ?? "", [...l.extraIds].sort().join("+"), (l.note ?? "").trim()].join("|");

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        // Drop anything that no longer exists or is not orderable.
        // Restoring from localStorage must happen after hydration, so an effect is the right place.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLines(parsed.filter((l) => {
          const item = getItem(l.itemId);
          return item && item.price !== null && item.availability === "available";
        }));
      }
    } catch {
      /* storage blocked or corrupt: start empty */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, loaded]);

  const add = useCallback((line: Omit<CartLine, "key">) => {
    const item = getItem(line.itemId);
    if (!item || item.price === null || item.availability !== "available") return;
    const key = lineKey(line);
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l));
      }
      return [...prev, { ...line, key, qty: Math.min(MAX_QTY, Math.max(1, line.qty)) }];
    });
    setBump((b) => b + 1);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
    );
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + linePrice(l), 0);
    return { lines, count, subtotal, open, setOpen, add, setQty, remove, clear, bump };
  }, [lines, open, add, setQty, remove, clear, bump]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
