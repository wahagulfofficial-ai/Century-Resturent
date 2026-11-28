import { notFound } from "next/navigation";
import { Home } from "@/components/Home";
import { Shell } from "@/components/Shell";
import { isLocale } from "@/lib/i18n";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <Shell locale={locale} path="">
      <Home locale={locale} />
    </Shell>
  );
}
