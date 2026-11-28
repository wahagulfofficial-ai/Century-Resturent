import Link from "next/link";
import { ArrowRight, CalendarDays, ChefHat, Clock, Flame, Images, MapPin, Navigation, Phone, Sparkles, UtensilsCrossed } from "lucide-react";
import { categories, featuredItems, getCategory, getItem, menuItems, offers, type Locale } from "@/data/sample-menu";
import { photos } from "@/data/photos";
import { restaurant } from "@/data/restaurant";
import { formatPrice, getDict, t } from "@/lib/i18n";
import { DishCard } from "./DishCard";
import { Photo } from "./Photo";
import { Reveal } from "./Reveal";

export function Home({ locale }: { locale: Locale }) {
  return (
    <>
      <Hero locale={locale} />
      <Categories locale={locale} />
      <Featured locale={locale} />
      <Offers locale={locale} />
      <Why locale={locale} />
      <About locale={locale} />
      <Location locale={locale} />
    </>
  );
}

function SectionHead({ title, sub, eyebrow, light }: { title: string; sub?: string; eyebrow?: string; light?: boolean }) {
  return (
    <Reveal className="mb-8 max-w-2xl sm:mb-10">
      {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-century-red">{eyebrow}</p>}
      <h2 className={`font-display text-3xl font-semibold sm:text-4xl ${light ? "text-white" : "text-century-charcoal"}`}>{title}</h2>
      {sub && <p className={`mt-3 text-[15px] ${light ? "text-white/70" : "text-century-ink/65"}`}>{sub}</p>}
    </Reveal>
  );
}

function Hero({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const pp = getItem("i-masala-dosa")!;
  const bbq = getItem("i-bbq-chicken")!;
  return (
    <section className="relative overflow-hidden bg-century-charcoal text-white">
      <div aria-hidden className="absolute -start-40 -top-40 h-[520px] w-[520px] rounded-full bg-century-red/35 blur-[120px]" />
      <div aria-hidden className="absolute -bottom-48 end-0 h-[480px] w-[480px] rounded-full bg-century-gold/20 blur-[120px]" />
      <div aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:22px_22px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-28">
        <div>
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium tracking-wide text-century-gold">
              <MapPin size={14} />
              {d.hero.eyebrow}
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-6 font-display text-[44px] font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
              {d.hero.title1}
              <span className="block italic text-century-gold">{d.hero.title2}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75">{d.hero.body}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/menu`}
                className="group inline-flex h-13 items-center gap-2 rounded-full bg-century-red px-7 py-3.5 font-semibold text-white shadow-[0_10px_30px_-10px_rgba(179,18,30,.9)] transition hover:bg-[#c8141f]"
              >
                {d.hero.order}
                <ArrowRight size={18} className="transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </Link>
              <Link href={`/${locale}/menu`} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 font-semibold transition hover:border-century-gold hover:text-century-gold">
                <UtensilsCrossed size={18} />
                {d.hero.menu}
              </Link>
              <span aria-disabled className="inline-flex cursor-not-allowed items-center gap-2 rounded-full px-4 py-3.5 font-medium text-white/50">
                <CalendarDays size={18} />
                {d.hero.book}
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider">{d.hero.soon}</span>
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative mx-auto w-full max-w-[520px]">
          <div className="relative aspect-square">
            <div className="absolute inset-[6%] rounded-full border border-century-gold/25" />
            <div className="absolute inset-[12%] overflow-hidden rounded-full shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)]">
              <Photo icon="breakfast" tone="red" label={d.preview.photo} image={photos.dosa} locale={locale} sizes="(max-width: 1024px) 80vw, 420px" className="h-full w-full" size="lg" />
            </div>
            <FloatCard className="start-0 top-[14%]" title={t(pp.name, locale)} price={formatPrice(pp.price!, locale)} icon={<ChefHat size={18} />} unconfirmed={d.preview.unconfirmed} />
            <FloatCard className="bottom-[10%] end-0" title={t(bbq.name, locale)} price={formatPrice(bbq.price!, locale)} icon={<Flame size={18} />} unconfirmed={d.preview.unconfirmed} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function FloatCard({ className, title, price, icon, unconfirmed }: { className: string; title: string; price: string; icon: React.ReactNode; unconfirmed: string }) {
  return (
    <div className={`absolute flex items-center gap-3 rounded-2xl bg-white/95 p-3 pe-4 text-century-charcoal shadow-lift backdrop-blur ${className}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-century-red-soft text-century-red">{icon}</span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-century-ink/60">
          {price} · <span className="text-century-gold-dark">{unconfirmed}</span>
        </span>
      </span>
    </div>
  );
}

function Categories({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHead title={d.sections.categories} sub={d.sections.categoriesSub} />
        <Reveal className="mb-8 sm:mb-10">
          <SeeAll locale={locale} />
        </Reveal>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
        {categories.map((c, i) => {
          const n = menuItems.filter((m) => m.categoryId === c.id).length;
          return (
            <Reveal key={c.id} delay={(i % 6) * 0.05}>
              <Link href={`/${locale}/menu#${c.slug}`} className="group block overflow-hidden rounded-3xl bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift">
                <Photo icon={c.icon} tone={c.tone} label={d.preview.photo} image={c.image} locale={locale} sizes="(max-width: 640px) 50vw, 240px" className="aspect-[5/4]" size="sm" />
                <div className="p-4">
                  <h3 className="font-display text-[17px] font-semibold leading-tight text-century-charcoal group-hover:text-century-red">{t(c.name, locale)}</h3>
                  <p className="mt-1 text-xs text-century-ink/55">{t(c.blurb, locale)}</p>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-century-gold-dark">{d.menu.dishes(n)}</p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function SeeAll({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <Link href={`/${locale}/menu`} className="group inline-flex items-center gap-2 font-semibold text-century-red">
      {d.sections.seeAll}
      <ArrowRight size={18} className="transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
    </Link>
  );
}

function Featured({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <section className="bg-century-sand/60 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHead title={d.sections.featured} sub={d.sections.featuredSub} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredItems().slice(0, 8).map((item, i) => (
            <Reveal key={item.id} delay={(i % 4) * 0.06}>
              <DishCard item={item} locale={locale} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Offers({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const bg = { red: "bg-century-red", gold: "bg-century-gold text-century-charcoal", charcoal: "bg-century-charcoal", leaf: "bg-century-leaf" } as const;
  return (
    <section id="offers" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:py-24">
      <SectionHead eyebrow={d.nav.offers} title={d.sections.offers} sub={d.sections.offersSub} />
      <div className="grid gap-5 md:grid-cols-3">
        {offers.map((o, i) => {
          const item = getItem(o.itemId)!;
          const cat = getCategory(item.categoryId)!;
          const dark = o.tone !== "gold";
          return (
            <Reveal key={o.id} delay={i * 0.08}>
              <article className={`relative flex h-full flex-col overflow-hidden rounded-3xl ${bg[o.tone]} ${dark ? "text-white" : ""} shadow-card`}>
                <div className="relative z-10 p-6 pb-0">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${dark ? "bg-white/15" : "bg-black/10"}`}>
                    <Sparkles size={13} />
                    {d.preview.unconfirmed}
                  </span>
                  <h3 className="mt-4 font-display text-3xl font-semibold">{t(o.title, locale)}</h3>
                  <p className={`mt-2 text-[15px] ${dark ? "text-white/75" : "text-century-charcoal/75"}`}>{t(o.subtitle, locale)}</p>
                </div>
                <div className="relative mt-6 flex flex-1 items-end justify-between gap-4 p-6 pt-0">
                  <div className="z-10">
                    <span className="text-xs opacity-70">{item.variations ? d.menu.from : ""}</span>
                    <p className="font-display text-4xl font-bold">{formatPrice(item.variations ? Math.min(...item.variations.map((v) => v.price)) : item.price!, locale)}</p>
                  </div>
                  <Photo icon={cat.icon} tone={o.tone === "gold" ? "red" : "gold"} label={d.preview.photo} image={o.poster} locale={locale} sizes="160px" className="h-44 w-32 shrink-0 rounded-2xl shadow-lift ring-4 ring-white/20" size="sm" />
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function Why({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const icons = [ChefHat, Flame, MapPin];
  return (
    <section className="bg-century-charcoal py-16 text-white sm:py-24">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHead title={d.sections.why} light />
        <div className="grid gap-5 md:grid-cols-3">
          {d.why.map((w, i) => {
            const Icon = icons[i];
            return (
              <Reveal key={w.title} delay={i * 0.08}>
                <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-century-red text-white">
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold">{w.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/65">{w.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function About({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <section id="about" className="mx-auto grid max-w-7xl scroll-mt-24 items-center gap-10 px-4 py-16 sm:py-24 lg:grid-cols-2">
      <Reveal>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-century-red">{d.nav.about}</p>
        <h2 className="font-display text-3xl font-semibold text-century-charcoal sm:text-4xl">{d.sections.about}</h2>
        <p className="mt-5 text-[17px] leading-relaxed text-century-ink/80">{d.about.body}</p>
        <p className="mt-4 rounded-2xl border border-dashed border-century-gold/60 bg-century-sand/50 p-4 text-sm text-century-ink/70">{d.about.pending}</p>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="grid grid-cols-3 gap-3" aria-label={d.sections.gallery}>
          {[photos.dosa, photos.posterPaalParotta, photos.idly, photos.posterGheeRice, photos.posterPriceList, photos.posterLoadedFries].map((img, i) => (
            <Photo
              key={img.src}
              icon="breakfast"
              tone="gold"
              label=""
              image={img}
              locale={locale}
              sizes="(max-width: 1024px) 33vw, 200px"
              className={`rounded-2xl ${i % 2 === 0 ? "aspect-[3/4]" : "aspect-[5/7]"}`}
            />
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-century-ink/55">
          <Images size={14} />
          {d.gallery.note}
        </p>
      </Reveal>
    </section>
  );
}

function Location({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const { geo } = restaurant;
  return (
    <section id="location" className="scroll-mt-24 bg-century-sand/60 py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <a
            href={restaurant.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-[16/10] overflow-hidden rounded-3xl bg-[#E8E2D6] shadow-card"
            aria-label={d.location.directions}
          >
            {/* Stylised map. The real build lazy-loads Google Maps here. */}
            <svg aria-hidden viewBox="0 0 400 250" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
              <rect width="400" height="250" fill="#EDE6D9" />
              <g stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round">
                <path d="M-10 160 L410 120" />
                <path d="M120 -10 L160 260" />
                <path d="M300 -10 L260 260" />
              </g>
              <g stroke="#fff" strokeWidth="4" fill="none" opacity=".9">
                <path d="M-10 60 L410 40" />
                <path d="M-10 220 L410 200" />
                <path d="M40 -10 L60 260" />
                <path d="M210 -10 L220 260" />
                <path d="M360 -10 L350 260" />
              </g>
              <g fill="#DCD3C2">
                <rect x="70" y="70" width="40" height="40" rx="4" />
                <rect x="170" y="60" width="30" height="45" rx="4" />
                <rect x="230" y="150" width="20" height="35" rx="4" />
                <rect x="310" y="60" width="35" height="40" rx="4" />
                <rect x="70" y="175" width="40" height="30" rx="4" />
              </g>
            </svg>
            <div className="absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-full rtl:translate-x-1/2">
              <span className="relative flex h-14 w-14 items-center justify-center rounded-full rounded-ee-none bg-century-red text-white shadow-lift [transform:rotate(45deg)]">
                <MapPin size={24} className="[transform:rotate(-45deg)]" />
              </span>
            </div>
            <span className="absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-century-charcoal shadow-card transition group-hover:bg-century-red group-hover:text-white">
              <Navigation size={16} />
              {d.location.directions}
            </span>
            <span className="absolute end-4 top-4 rounded-full bg-white/80 px-3 py-1 font-mono text-[11px] text-century-ink/70" dir="ltr">
              {geo.lat.toFixed(4)}, {geo.lng.toFixed(4)}
            </span>
          </a>
        </Reveal>
        <Reveal delay={0.1}>
          <SectionHead eyebrow={d.nav.location} title={d.sections.location} />
          <dl className="space-y-5">
            <Detail icon={<MapPin size={20} />} label={d.location.address} value={restaurant.address.value![locale]} note={d.location.note} />
            <Detail icon={<Clock size={20} />} label={d.location.hours} value={d.location.pending} muted />
            <Detail icon={<Phone size={20} />} label={d.location.phone} value={d.location.pending} muted />
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

function Detail({ icon, label, value, note, muted }: { icon: React.ReactNode; label: string; value: string; note?: string; muted?: boolean }) {
  return (
    <div className="flex gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-century-red shadow-card">{icon}</span>
      <div>
        <dt className="text-xs font-semibold uppercase tracking-wider text-century-ink/55">{label}</dt>
        <dd className={`mt-1 text-[16px] ${muted ? "italic text-century-ink/55" : "font-medium text-century-charcoal"}`}>{value}</dd>
        {note && <dd className="mt-1 text-xs text-century-ink/55">{note}</dd>}
      </div>
    </div>
  );
}
