import Image from "next/image";
import { Beef, CookingPot, Drumstick, Egg, Fish, Flame, Ham, Leaf, Moon, Soup, Sunrise, Wheat, type LucideIcon } from "lucide-react";
import type { CategoryIcon, CategoryTone, Img, Locale } from "@/data/sample-menu";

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
  egg: Egg,
  dinner: Moon,
};

const tones: Record<CategoryTone, string> = {
  red: "from-[#C0392B] via-century-red to-century-red-dark text-century-gold",
  gold: "from-[#E9BE63] via-century-gold to-[#B37E1E] text-century-charcoal/80",
  leaf: "from-[#3E8A4C] via-century-leaf to-[#1F4A27] text-century-gold",
  charcoal: "from-[#3A3331] via-century-ink to-century-charcoal text-century-gold",
};

/**
 * A dish photo when the restaurant has one, otherwise a clearly marked placeholder.
 * Placeholder: Used until the restaurant supplies its own
 * food photography. We never use another restaurant's or a customer's photos.
 */
export function Photo({
  icon,
  tone,
  label,
  className = "",
  size = "md",
  image,
  locale = "en",
  sizes = "(max-width: 640px) 100vw, 400px",
}: {
  icon: CategoryIcon;
  tone: CategoryTone;
  label: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  image?: Img;
  locale?: Locale;
  sizes?: string;
}) {
  if (image) {
    const alt = image.alt[locale] || image.alt.en;
    if (image.kind === "poster") {
      // Posters are tall and full of text: show them whole over a blurred copy.
      return (
        <div className={`relative isolate overflow-hidden bg-century-charcoal ${className}`}>
          <Image src={image.src} alt="" aria-hidden fill sizes={sizes} className="scale-110 object-cover opacity-40 blur-xl" />
          <Image src={image.src} alt={alt} fill sizes={sizes} className="object-contain" />
        </div>
      );
    }
    return (
      <div className={`relative isolate overflow-hidden bg-century-sand ${className}`}>
        <Image src={image.src} alt={alt} fill sizes={sizes} className="object-cover" />
      </div>
    );
  }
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
