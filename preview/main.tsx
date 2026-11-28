// Entry for the single-file, clickable design preview (no server needed).
// It reuses the real app components and routes between them with the URL hash.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Checkout } from "@/components/Checkout";
import { Home } from "@/components/Home";
import { MenuBrowser } from "@/components/MenuBrowser";
import { Shell } from "@/components/Shell";
import type { Locale } from "@/data/sample-menu";
import { dirOf } from "@/lib/i18n";

function parse() {
  // "#/ar/menu#biryani" → { locale: "ar", page: "/menu", anchor: "biryani" }
  const raw = window.location.hash.replace(/^#/, "") || "/en";
  const [path, anchor] = raw.split("#");
  const parts = path.split("/").filter(Boolean);
  const locale: Locale = parts[0] === "ar" ? "ar" : "en";
  const page = parts[1] === "menu" ? "/menu" : parts[1] === "checkout" ? "/checkout" : "";
  return { locale, page, anchor };
}

function App() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onHash = () => setRoute(parse());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    document.documentElement.lang = route.locale;
    document.documentElement.dir = dirOf(route.locale);
    document.title = route.locale === "ar" ? "مطعم سنشري" : "Century Restaurant";
    const id = route.anchor;
    requestAnimationFrame(() => {
      const el = id ? document.getElementById(id) : null;
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 140, behavior: "smooth" });
      else window.scrollTo({ top: 0 });
    });
  }, [route]);

  return (
    <Shell key={route.locale + route.page} locale={route.locale} path={route.page}>
      {route.page === "/menu" ? <MenuBrowser locale={route.locale} /> : route.page === "/checkout" ? <Checkout locale={route.locale} /> : <Home locale={route.locale} />}
    </Shell>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
