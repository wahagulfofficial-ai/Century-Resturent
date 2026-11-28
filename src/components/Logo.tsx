import { ChefHat } from "lucide-react";

/** Text wordmark until the restaurant supplies a high-resolution logo. */
export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-century-red text-white ring-2 ring-century-gold/70">
        <ChefHat size={20} strokeWidth={1.75} />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className={`block font-display text-xl font-bold tracking-[0.12em] ${light ? "text-white" : "text-century-charcoal"}`}>
            CENTURY
          </span>
          <span className={`block text-[10px] font-semibold uppercase tracking-[0.42em] ${light ? "text-century-gold" : "text-century-red"}`}>
            Restaurant
          </span>
        </span>
      )}
    </span>
  );
}
