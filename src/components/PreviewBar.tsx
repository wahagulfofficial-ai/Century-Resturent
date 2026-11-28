import { Info } from "lucide-react";
import type { Locale } from "@/data/sample-menu";
import { getDict } from "@/lib/i18n";

/** Shown on every page of the preview so nobody mistakes draft data for confirmed data. */
export function PreviewBar({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <div className="bg-century-charcoal text-white/90">
      <p className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-xs leading-snug sm:items-center sm:text-[13px]">
        <Info size={15} className="mt-px shrink-0 text-century-gold sm:mt-0" aria-hidden />
        <span>
          <strong className="font-semibold text-century-gold">{d.preview.badge}: </strong>
          {d.preview.bar}
        </span>
      </p>
    </div>
  );
}
