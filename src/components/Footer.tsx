import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Locale } from "@/data/sample-menu";
import { restaurant } from "@/data/restaurant";
import { getDict } from "@/lib/i18n";
import { Logo } from "./Logo";

export function Footer({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <footer className="bg-century-charcoal pb-24 pt-14 text-white/70 md:pb-10">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm">{restaurant.cuisine[locale]}</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-2 text-sm">
          <Link className="hover:text-century-gold" href={`/${locale}`}>{d.nav.home}</Link>
          <Link className="hover:text-century-gold" href={`/${locale}/menu`}>{d.nav.menu}</Link>
          <Link className="hover:text-century-gold" href={`/${locale}#offers`}>{d.nav.offers}</Link>
          <Link className="hover:text-century-gold" href={`/${locale}#about`}>{d.nav.about}</Link>
          <Link className="hover:text-century-gold" href={`/${locale}#location`}>{d.nav.location}</Link>
        </nav>
        <div className="text-sm">
          <p className="flex items-start gap-2">
            <MapPin size={16} className="mt-0.5 shrink-0 text-century-gold" />
            {restaurant.address.value![locale]}
          </p>
          <p className="mt-3 text-xs text-white/45">{d.footer.social}</p>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-4 pt-6 text-xs text-white/40">
        © {new Date().getFullYear()} {d.footer.rights}
      </div>
    </footer>
  );
}
