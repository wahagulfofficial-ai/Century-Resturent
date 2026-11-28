import { Beef, CookingPot, Drumstick, Fish, Flame, Ham, Leaf, Soup, Sunrise, Wheat, type LucideIcon } from "lucide-react";
import type { CategoryIcon, CategoryTone } from "@/data/sample-menu";

const icons: Record<CategoryIcon, LucideIcon> = {
  breakfast: Sunrise,
  bread: Wheat,
  chicken: Drumstick,
  beef: Beef,
  mutton: Ham,
  biryani: CookingPot,
  fish: Fish,
  grill: Flame,
  veg: Leaf,
  chinese: Soup,
};

const tones: Record<CategoryTone, string> = {
  red: "from-[#C0392B] via-century-red to-century-red-dark text-century-gold",
  gold: "from-[#E9BE63] via-century-gold to-[#B37E1E] text-century-charcoal/80",
  leaf: "from-[#3E8A4C] via-century-leaf to-[#1F4A27] text-century-gold",
  charcoal: "from-[#3A3331] via-century-ink to-century-charcoal text-century-gold",
};

/**
 * Clearly marked photo placeholder. Used until the restaurant supplies its own
 * food photography. We never use another restaurant's or a customer's photos.
 */
export function Photo({
  icon,
  tone,
  label,
  className = "",
  size = "md",
}: {
  icon: CategoryIcon;
  tone: CategoryTone;
  label: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const Icon = icons[icon];
  const iconSize = size === "lg" ? 88 : size === "sm" ? 30 : 48;
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative isolate overflow-hidden bg-gradient-to-br ${tones[tone]} ${className}`}
    >
      {/* Plate: concentric rings */}
      <div aria-hidden className="absolute inset-0 flex items-center justify-center">
        <div className="aspect-square w-[78%] max-w-[320px] rounded-full border border-white/15 bg-white/[0.06] p-[9%]">
          <div className="flex h-full w-full items-center justify-center rounded-full border border-white/20 bg-black/[0.06] shadow-[inset_0_6px_24px_rgba(0,0,0,.18)]">
            <Icon size={iconSize} strokeWidth={1.25} className="opacity-90" />
          </div>
        </div>
      </div>
      {/* Spice dots */}
      <div aria-hidden className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,.55)_1px,transparent_1.5px)] [background-size:18px_18px]" />
      {size !== "sm" && (
        <span className="absolute bottom-2 start-2 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/90 backdrop-blur">
          {label}
        </span>
      )}
    </div>
  );
}
