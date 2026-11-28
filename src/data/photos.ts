import type { Img } from "./sample-menu";

/**
 * Images cropped from the screenshots in the project folder.
 *
 * - dosa / idly: posted on Google Maps by the "CENTURY RESTAURANTS" account
 *   (Jan 2024). They look like stock photography, so the owner must confirm
 *   they hold the rights before launch.
 * - poster-*: the restaurant's own wall posters (3.png).
 * - menu-*: the restaurant's printed menus and flyers (1, 2, 4, 5, 6, 7.png).
 *
 * NOT used: 8.png (grilled chicken), which a customer posted. It needs that
 * customer's permission first.
 */
export const photos = {
  dosa: {
    src: "/images/dosa.jpg",
    alt: { en: "Two crisp dosas with sambar, chutney and potato masala", ar: "دوستان مقرمشتان مع سامبار وشتني ومسالا البطاطس" },
    credit: "Century Restaurants on Google Maps",
  },
  idly: {
    src: "/images/idly.jpg",
    alt: { en: "Idly on a banana leaf with coconut chutney and sambar", ar: "إدلي على ورقة موز مع شتني جوز الهند وسامبار" },
    credit: "Century Restaurants on Google Maps",
  },
  posterPaalParotta: {
    src: "/images/poster-paal-parotta.jpg",
    alt: { en: "Century poster: Paal Parotta with chicken or beef", ar: "ملصق سنشري: بال براتا مع الدجاج أو اللحم" },
    credit: "Century wall poster",
    kind: "poster",
  },
  posterPriceList: {
    src: "/images/poster-price-list.jpg",
    alt: { en: "Century poster: new price list for shawarma, BBQ and grilled chicken", ar: "ملصق سنشري: قائمة الأسعار الجديدة للشاورما والمشاوي والدجاج المشوي" },
    credit: "Century wall poster",
    kind: "poster",
  },
  posterGheeRice: {
    src: "/images/poster-ghee-rice.jpg",
    alt: { en: "Century poster: Ghee Rice with Kerala Live Chicken Fry, everyday special", ar: "ملصق سنشري: أرز بالسمن مع دجاج مقلي على طريقة كيرالا، عرض كل يوم" },
    credit: "Century wall poster",
    kind: "poster",
  },
  posterLoadedFries: {
    src: "/images/poster-loaded-fries.jpg",
    alt: { en: "Century poster: Loaded Fries with chicken", ar: "ملصق سنشري: بطاطس محملة بالدجاج" },
    credit: "Century wall poster",
    kind: "poster",
  },
} satisfies Record<string, Img>;

/** Photos of the restaurant's printed menus, newest first. Shown on the menu page. */
export const printedMenus: (Img & { date: L10nDate })[] = [
  { src: "/images/menu-flyer-2026-02.jpg", alt: { en: "Century menu flyer, photo from Feb 2026", ar: "منشور قائمة سنشري، صورة فبراير 2026" }, credit: "Google Maps photo, Feb 2026", kind: "poster", date: { en: "Feb 2026", ar: "فبراير 2026" } },
  { src: "/images/menu-flyer-2025-05.jpg", alt: { en: "Century menu flyer, photo from May 2025", ar: "منشور قائمة سنشري، صورة مايو 2025" }, credit: "Google Maps photo, May 2025", kind: "poster", date: { en: "May 2025", ar: "مايو 2025" } },
  { src: "/images/menu-flyer-a.jpg", alt: { en: "Century menu flyer with Malabar biriyani and grills, date unknown", ar: "منشور قائمة سنشري مع برياني مالابار والمشاوي، التاريخ غير معروف" }, credit: "Google Maps photo, date unknown", kind: "poster", date: { en: "Date unknown", ar: "التاريخ غير معروف" } },
  { src: "/images/menu-printed-1.jpg", alt: { en: "Printed menu page: breakfast, curry and bread baskets, photo from Mar 2024", ar: "صفحة القائمة المطبوعة: الفطور والكاري وسلة الخبز، صورة مارس 2024" }, credit: "Google Maps photo, Mar 2024", kind: "poster", date: { en: "Mar 2024", ar: "مارس 2024" } },
  { src: "/images/menu-printed-2.jpg", alt: { en: "Printed menu page: chicken, Malabar beef and mutton, fish, photo from Mar 2024", ar: "صفحة القائمة المطبوعة: دجاج، لحم بقري وغنم مالابار، سمك، صورة مارس 2024" }, credit: "Google Maps photo, Mar 2024", kind: "poster", date: { en: "Mar 2024", ar: "مارس 2024" } },
  { src: "/images/menu-printed-3.jpg", alt: { en: "Printed menu page: veg curry, Chinese rice and noodles, photo from Mar 2024", ar: "صفحة القائمة المطبوعة: كاري الخضار، أرز ونودلز صيني، صورة مارس 2024" }, credit: "Google Maps photo, Mar 2024", kind: "poster", date: { en: "Mar 2024", ar: "مارس 2024" } },
];

type L10nDate = { en: string; ar: string };
