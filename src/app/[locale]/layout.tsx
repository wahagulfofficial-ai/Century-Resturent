import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, Inter, Playfair_Display } from "next/font/google";
import { dirOf, isLocale, locales } from "@/lib/i18n";
import "../globals.css";

const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-arabic", display: "swap" });

const metadataBase = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");

export const viewport: Viewport = { themeColor: "#1A1716", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const ar = locale === "ar";
  return {
    metadataBase,
    title: {
      default: ar ? "مطعم سنشري | بن محمود، الدوحة" : "Century Restaurant | Kerala & Indian food in Bin Mahmoud, Doha",
      template: ar ? "%s | مطعم سنشري" : "%s | Century Restaurant Doha",
    },
    description: ar
      ? "مطعم سنشري في بن محمود، الدوحة: أطباق كيرالا وجنوب الهند، برياني، براتا ومشاوي."
      : "Century Restaurant in Bin Mahmoud, Doha: Kerala and South Indian food, biriyani, porotta, BBQ and shawarma.",
    alternates: { languages: { en: "/en", ar: "/ar" } },
    openGraph: { type: "website", siteName: "Century Restaurant", locale: ar ? "ar_QA" : "en_QA" },
    // Design preview: keep it out of search engines until the content is verified.
    robots: { index: false, follow: false },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={dirOf(locale)} className={`${display.variable} ${body.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
