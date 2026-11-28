import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MenuBrowser } from "@/components/MenuBrowser";
import { Shell } from "@/components/Shell";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "ar" ? "القائمة" : "Menu",
    alternates: { languages: { en: "/en/menu", ar: "/ar/menu" } },
  };
}

export default async function MenuPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <Shell locale={locale} path="/menu">
      <MenuBrowser locale={locale} />
    </Shell>
  );
}
