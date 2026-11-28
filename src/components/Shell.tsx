"use client";

import type { Locale } from "@/data/sample-menu";
import { CartProvider } from "@/lib/cart";
import { CafeBot } from "./CafeBot";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileCartBar } from "./MobileCartBar";
import { PreviewBar } from "./PreviewBar";

/** Page chrome shared by every public page: preview notice, header, footer, cart. */
export function Shell({ locale, path, children }: { locale: Locale; path: string; children: React.ReactNode }) {
  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <PreviewBar locale={locale} />
      <Header locale={locale} path={path} />
      <main id="main">{children}</main>
      <Footer locale={locale} />
      <CartDrawer locale={locale} />
      {path !== "/checkout" && <MobileCartBar locale={locale} />}
      <CafeBot locale={locale} cartBar={path !== "/checkout"} />
    </CartProvider>
  );
}
