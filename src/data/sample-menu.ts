/**
 * SAMPLE MENU FOR THE DESIGN PREVIEW ONLY.
 *
 * Dish names and prices are transcribed from the restaurant's own printed
 * flyers and wall posters in the project folder. They are NOT confirmed:
 * prices differ between flyers taken on different dates, and the owner has
 * not reviewed this list. Every item is flagged `isSample: true` and
 * `verification: "draft"`. Arabic names are draft translations.
 *
 * In the real build this data comes from Supabase (food_categories,
 * food_items, food_item_options) and only verified items are shown.
 * Prices are stored as integer dirhams (1 QAR = 100 dirhams).
 */

export type Locale = "en" | "ar";
export type L10n = { en: string; ar: string };

export type CategoryTone = "red" | "gold" | "leaf" | "charcoal";
export type CategoryIcon =
  | "breakfast"
  | "bread"
  | "chicken"
  | "beef"
  | "mutton"
  | "biryani"
  | "fish"
  | "grill"
  | "veg"
  | "chinese";

export interface Category {
  id: string;
  slug: string;
  name: L10n;
  blurb: L10n;
  icon: CategoryIcon;
  tone: CategoryTone;
}

export interface Variation {
  id: string;
  name: L10n;
  price: number; // dirhams
}

export interface Extra {
  id: string;
  name: L10n;
  price: number; // dirhams
}

export type Availability = "available" | "sold_out";

export interface MenuItem {
  id: string;
  slug: string;
  categoryId: string;
  name: L10n;
  /** Short neutral description. Only states what the dish name itself says. */
  description?: L10n;
  /** Base price in dirhams, or null when no flyer shows a price. */
  price: number | null;
  variations?: Variation[];
  extras?: Extra[];
  availability: Availability;
  spicy?: boolean;
  veg?: boolean;
  featured?: boolean;
  /** Which flyer photo the name and price were read from. */
  source: string;
  isSample: true;
  verification: "draft";
}

export interface Offer {
  id: string;
  itemId: string;
  title: L10n;
  subtitle: L10n;
  tone: CategoryTone;
  source: string;
}

export const qar = (qr: number) => Math.round(qr * 100);

const breadExtras: Extra[] = [
  { id: "x-porotta", name: { en: "Add porotta", ar: "إضافة براتا" }, price: qar(1) },
  { id: "x-chapathi", name: { en: "Add chapathi", ar: "إضافة شباتي" }, price: qar(1) },
];

const sample = { isSample: true as const, verification: "draft" as const };

export const categories: Category[] = [
  {
    id: "c-breakfast",
    slug: "breakfast",
    name: { en: "Breakfast", ar: "الفطور" },
    blurb: { en: "Dosa, idly, vada and more", ar: "دوسا، إدلي، وادا والمزيد" },
    icon: "breakfast",
    tone: "gold",
  },
  {
    id: "c-bread",
    slug: "bread-basket",
    name: { en: "Bread Basket", ar: "سلة الخبز" },
    blurb: { en: "Porotta, chapathi, appam", ar: "براتا، شباتي، أبام" },
    icon: "bread",
    tone: "gold",
  },
  {
    id: "c-chicken",
    slug: "chicken",
    name: { en: "Chicken", ar: "دجاج" },
    blurb: { en: "Kerala-style curries and fries", ar: "كاري ومقليات على طريقة كيرالا" },
    icon: "chicken",
    tone: "red",
  },
  {
    id: "c-beef",
    slug: "malabar-beef",
    name: { en: "Malabar Special Beef", ar: "لحم بقري مالابار" },
    blurb: { en: "Roast, fry and varattiyathu", ar: "روست، مقلي وفرتياتو" },
    icon: "beef",
    tone: "red",
  },
  {
    id: "c-mutton",
    slug: "malabar-mutton",
    name: { en: "Malabar Special Mutton", ar: "لحم غنم مالابار" },
    blurb: { en: "Curry, chaps and kadai", ar: "كاري، شابس وكاداي" },
    icon: "mutton",
    tone: "charcoal",
  },
  {
    id: "c-biryani",
    slug: "biryani",
    name: { en: "Biriyani", ar: "برياني" },
    blurb: { en: "Dum, kaada and duck biriyani", ar: "برياني دم، كادا وبط" },
    icon: "biryani",
    tone: "gold",
  },
  {
    id: "c-fish",
    slug: "fish-seafood",
    name: { en: "Fish and Seafood", ar: "أسماك ومأكولات بحرية" },
    blurb: { en: "Moly, roast and mulakittathu", ar: "مولي، روست ومولاكيتاتو" },
    icon: "fish",
    tone: "leaf",
  },
  {
    id: "c-grill",
    slug: "bbq-shawarma",
    name: { en: "BBQ and Shawarma", ar: "مشاوي وشاورما" },
    blurb: { en: "Century Special BBQ and shawarma", ar: "مشاوي سنشري الخاصة والشاورما" },
    icon: "grill",
    tone: "charcoal",
  },
  {
    id: "c-veg",
    slug: "veg",
    name: { en: "Veg Curry", ar: "كاري الخضار" },
    blurb: { en: "Mix veg, chana and dal", ar: "خضار مشكلة، حمص ودال" },
    icon: "veg",
    tone: "leaf",
  },
  {
    id: "c-chinese",
    slug: "chinese",
    name: { en: "Chinese Rice and Noodles", ar: "أرز ونودلز صيني" },
    blurb: { en: "Fried rice and noodles", ar: "أرز مقلي ونودلز" },
    icon: "chinese",
    tone: "red",
  },
];

export const menuItems: MenuItem[] = [
  // Breakfast, from 5.png (printed menu, Mar 2024)
  { id: "i-idly-set", slug: "idly-set", categoryId: "c-breakfast", name: { en: "Idly Set", ar: "طقم إدلي" }, price: qar(5), availability: "available", veg: true, featured: true, source: "5.png", ...sample },
  { id: "i-vada-set", slug: "vada-set", categoryId: "c-breakfast", name: { en: "Vada Set", ar: "طقم وادا" }, price: qar(5), availability: "available", veg: true, source: "5.png", ...sample },
  { id: "i-masala-dosa", slug: "masala-dosa", categoryId: "c-breakfast", name: { en: "Masala Dosa", ar: "مسالا دوسا" }, price: qar(5), availability: "available", veg: true, featured: true, source: "5.png", ...sample },
  { id: "i-poori-baji", slug: "poori-baji", categoryId: "c-breakfast", name: { en: "Poori Baji", ar: "بوري باجي" }, price: qar(5), availability: "sold_out", veg: true, source: "5.png", ...sample },

  // Bread basket, from 5.png
  { id: "i-porotta", slug: "porotta", categoryId: "c-bread", name: { en: "Porotta", ar: "براتا" }, price: qar(1), availability: "available", veg: true, source: "5.png", ...sample },
  { id: "i-chapathi", slug: "chapathi", categoryId: "c-bread", name: { en: "Chapathi", ar: "شباتي" }, price: qar(1), availability: "available", veg: true, source: "5.png", ...sample },
  { id: "i-appam", slug: "appam", categoryId: "c-bread", name: { en: "Appam", ar: "أبام" }, price: qar(1), availability: "available", veg: true, source: "5.png", ...sample },
  {
    id: "i-paal-parotta", slug: "paal-parotta", categoryId: "c-bread",
    name: { en: "Paal Parotta", ar: "بال براتا" },
    description: { en: "Soft parotta in milk, served with chicken or beef", ar: "براتا طرية بالحليب، تقدم مع الدجاج أو اللحم" },
    price: qar(15),
    variations: [
      { id: "v-pp-chicken", name: { en: "With chicken", ar: "مع دجاج" }, price: qar(15) },
      { id: "v-pp-beef", name: { en: "With beef", ar: "مع لحم بقري" }, price: qar(16) },
    ],
    availability: "available", featured: true, source: "3.png (wall poster)", ...sample,
  },

  // Chicken, from 2.png (flyer, Feb 2026)
  { id: "i-ckn-varattiyathu", slug: "fresh-chicken-varattiyathu", categoryId: "c-chicken", name: { en: "Fresh Chicken Varattiyathu", ar: "دجاج فرتياتو طازج" }, price: qar(12), extras: breadExtras, availability: "available", spicy: true, featured: true, source: "2.png", ...sample },
  { id: "i-ckn-curry", slug: "chicken-curry", categoryId: "c-chicken", name: { en: "Chicken Curry", ar: "كاري دجاج" }, price: qar(8), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },
  { id: "i-ckn-chukka", slug: "chicken-chukka", categoryId: "c-chicken", name: { en: "Chicken Chukka", ar: "دجاج تشوكا" }, price: qar(8), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },
  { id: "i-ckn-mappas", slug: "chicken-mappas", categoryId: "c-chicken", name: { en: "Chicken Mappas", ar: "دجاج مباس" }, price: qar(10), extras: breadExtras, availability: "available", source: "2.png", ...sample },
  { id: "i-ckn-kondattam", slug: "chicken-kondattam", categoryId: "c-chicken", name: { en: "Chicken Kondattam", ar: "دجاج كونداتام" }, price: qar(10), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },

  // Beef, from 2.png
  { id: "i-beef-roast", slug: "beef-roast", categoryId: "c-beef", name: { en: "Beef Roast", ar: "روست لحم بقري" }, price: qar(8), extras: breadExtras, availability: "available", spicy: true, featured: true, source: "2.png", ...sample },
  { id: "i-beef-curry", slug: "beef-curry", categoryId: "c-beef", name: { en: "Beef Curry", ar: "كاري لحم بقري" }, price: qar(10), extras: breadExtras, availability: "available", spicy: true, source: "2.png (1.png shows 12 QR)", ...sample },
  { id: "i-beef-fry", slug: "beef-fry", categoryId: "c-beef", name: { en: "Beef Fry", ar: "لحم بقري مقلي" }, price: qar(10), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },
  { id: "i-beef-varattiyathu", slug: "beef-varattiyathu", categoryId: "c-beef", name: { en: "Beef Varattiyathu", ar: "لحم بقري فرتياتو" }, price: qar(10), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },

  // Mutton, from 2.png
  { id: "i-mutton-curry", slug: "mutton-curry", categoryId: "c-mutton", name: { en: "Mutton Curry", ar: "كاري لحم غنم" }, price: qar(12), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },
  { id: "i-mutton-chaps", slug: "mutton-chaps", categoryId: "c-mutton", name: { en: "Mutton Chaps", ar: "شابس لحم غنم" }, price: qar(14), extras: breadExtras, availability: "available", source: "2.png", ...sample },
  { id: "i-mutton-kadai", slug: "mutton-kadai", categoryId: "c-mutton", name: { en: "Mutton Kadai", ar: "لحم غنم كاداي" }, price: qar(16), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },

  // Biriyani, from 2.png
  { id: "i-mutton-hyd-biryani", slug: "mutton-hyderabadi-dum-biriyani", categoryId: "c-biryani", name: { en: "Mutton Hyderabadi Dum Biriyani", ar: "برياني دم حيدر أبادي باللحم" }, price: qar(16), availability: "available", featured: true, source: "2.png", ...sample },
  { id: "i-prawns-biryani", slug: "malabar-prawns-dum-biriyani", categoryId: "c-biryani", name: { en: "Malabar Prawns Dum Biriyani", ar: "برياني دم بالروبيان مالابار" }, price: qar(15), availability: "available", source: "2.png", ...sample },
  { id: "i-kada-biryani", slug: "fresh-kada-biriyani", categoryId: "c-biryani", name: { en: "Fresh Kada Biriyani", ar: "برياني كادا طازج" }, price: qar(15), availability: "available", source: "2.png", ...sample },
  { id: "i-duck-biryani", slug: "fresh-duck-biriyani", categoryId: "c-biryani", name: { en: "Fresh Duck Biriyani", ar: "برياني بط طازج" }, price: qar(16), availability: "available", source: "2.png", ...sample },
  {
    id: "i-ghee-rice-ckn-fry", slug: "ghee-rice-kerala-live-chicken-fry", categoryId: "c-biryani",
    name: { en: "Ghee Rice with Kerala Live Chicken Fry", ar: "أرز بالسمن مع دجاج مقلي على طريقة كيرالا" },
    price: qar(14), availability: "available", spicy: true, featured: true, source: "3.png (wall poster, \"Everyday Special\")", ...sample,
  },

  // Fish and seafood, from 2.png
  { id: "i-fish-moly", slug: "fish-moly", categoryId: "c-fish", name: { en: "Fish Moly", ar: "سمك مولي" }, price: qar(10), extras: breadExtras, availability: "available", source: "2.png", ...sample },
  { id: "i-ayla-mulakittathu", slug: "ayla-mulakittathu", categoryId: "c-fish", name: { en: "Ayla Mulakittathu", ar: "سمك أيلا مولاكيتاتو" }, price: qar(8), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },
  { id: "i-prawns-roast", slug: "prawns-roast", categoryId: "c-fish", name: { en: "Prawns Roast", ar: "روست روبيان" }, price: qar(15), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },
  { id: "i-squid-roast", slug: "squid-roast", categoryId: "c-fish", name: { en: "Squid Roast", ar: "روست حبار" }, price: qar(12), extras: breadExtras, availability: "available", spicy: true, source: "2.png", ...sample },

  // BBQ and shawarma, from 3.png ("New Price List" poster)
  {
    id: "i-bbq-chicken", slug: "bbq-chicken", categoryId: "c-grill",
    name: { en: "BBQ Chicken", ar: "دجاج مشوي باربكيو" },
    price: qar(14),
    variations: [
      { id: "v-bbq-half", name: { en: "Half", ar: "نصف" }, price: qar(14) },
      { id: "v-bbq-full", name: { en: "Full", ar: "كامل" }, price: qar(26) },
    ],
    availability: "available", featured: true, source: "3.png (wall poster)", ...sample,
  },
  {
    id: "i-shawarma", slug: "chicken-shawarma", categoryId: "c-grill",
    name: { en: "Shawarma", ar: "شاورما" },
    price: qar(12),
    variations: [
      { id: "v-sh-medium", name: { en: "Medium", ar: "وسط" }, price: qar(12) },
      { id: "v-sh-plate", name: { en: "Plate", ar: "صحن" }, price: qar(15) },
    ],
    availability: "available", source: "3.png (wall poster)", ...sample,
  },
  {
    id: "i-loaded-fries", slug: "loaded-fries-chicken", categoryId: "c-grill",
    name: { en: "Loaded Fries with Chicken", ar: "بطاطس محملة بالدجاج" },
    price: qar(15), availability: "available", featured: true, source: "3.png (wall poster)", ...sample,
  },

  // Veg, from 2.png
  { id: "i-mix-veg", slug: "mix-veg", categoryId: "c-veg", name: { en: "Mix Veg", ar: "خضار مشكلة" }, price: qar(5), extras: breadExtras, availability: "available", veg: true, source: "2.png", ...sample },
  { id: "i-chana-masala", slug: "chana-masala", categoryId: "c-veg", name: { en: "Chana Masala", ar: "حمص مسالا" }, price: qar(5), extras: breadExtras, availability: "available", veg: true, source: "2.png", ...sample },
  { id: "i-dal-fry", slug: "dal-fry", categoryId: "c-veg", name: { en: "Dal Fry", ar: "دال مقلي" }, price: qar(5), extras: breadExtras, availability: "available", veg: true, source: "2.png", ...sample },

  // Chinese, names from 2.png. No legible price, so not orderable yet.
  { id: "i-fried-rice", slug: "fried-rice", categoryId: "c-chinese", name: { en: "Fried Rice", ar: "أرز مقلي" }, price: null, availability: "available", source: "2.png (no price shown)", ...sample },
  { id: "i-noodles", slug: "noodles", categoryId: "c-chinese", name: { en: "Noodles", ar: "نودلز" }, price: null, availability: "available", source: "2.png (no price shown)", ...sample },
  { id: "i-chicken-manchurian", slug: "chicken-manchurian", categoryId: "c-chinese", name: { en: "Chicken Manchurian", ar: "دجاج منشوريان" }, price: null, availability: "available", spicy: true, source: "2.png (no price shown)", ...sample },
];

/** Offers as they appear on the restaurant's wall posters (3.png). Prices unconfirmed. */
export const offers: Offer[] = [
  {
    id: "o-ghee-rice", itemId: "i-ghee-rice-ckn-fry",
    title: { en: "Everyday Special", ar: "عرض كل يوم" },
    subtitle: { en: "Ghee Rice with Kerala Live Chicken Fry", ar: "أرز بالسمن مع دجاج مقلي على طريقة كيرالا" },
    tone: "red", source: "3.png",
  },
  {
    id: "o-paal-parotta", itemId: "i-paal-parotta",
    title: { en: "Paal Parotta", ar: "بال براتا" },
    subtitle: { en: "Soft parotta in milk, with chicken or beef", ar: "براتا طرية بالحليب مع الدجاج أو اللحم" },
    tone: "gold", source: "3.png",
  },
  {
    id: "o-loaded-fries", itemId: "i-loaded-fries",
    title: { en: "Loaded Fries", ar: "بطاطس محملة" },
    subtitle: { en: "Crispy fries loaded with chicken", ar: "بطاطس مقرمشة محملة بالدجاج" },
    tone: "charcoal", source: "3.png",
  },
];

export const getItem = (id: string) => menuItems.find((i) => i.id === id);
export const getCategory = (id: string) => categories.find((c) => c.id === id);
export const featuredItems = () => menuItems.filter((i) => i.featured);
