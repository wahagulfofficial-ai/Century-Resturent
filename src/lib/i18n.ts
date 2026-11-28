import type { L10n, Locale } from "@/data/sample-menu";

export const locales: Locale[] = ["en", "ar"];
export const isLocale = (v: string): v is Locale => (locales as string[]).includes(v);
export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");
export const t = (v: L10n, locale: Locale) => v[locale] || v.en;

/** Price in dirhams → "QAR 12" / "12 ر.ق". */
export function formatPrice(dirhams: number, locale: Locale) {
  const value = dirhams / 100;
  const num = new Intl.NumberFormat(locale === "ar" ? "ar-QA" : "en-QA", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
  return locale === "ar" ? `${num} ر.ق` : `QAR ${num}`;
}

const en = {
  nav: { home: "Home", menu: "Menu", offers: "Offers", about: "About", location: "Location", contact: "Contact" },
  lang: "العربية",
  langCode: "AR",
  preview: {
    bar: "Design preview. Dishes and prices are drafts read from the restaurant's flyers and are not confirmed yet.",
    badge: "Preview",
    photo: "Photo coming soon",
    unconfirmed: "Unconfirmed",
  },
  hero: {
    eyebrow: "Bin Mahmoud, Doha",
    title1: "Kerala flavours,",
    title2: "made fresh in Doha.",
    body: "Malabar curries, dum biriyani, porotta and Century Special BBQ, from our kitchen near Beirut Restaurant on Al Jazeera St.",
    order: "Order now",
    menu: "View menu",
    book: "Book a table",
    soon: "Soon",
  },
  sections: {
    categories: "Popular categories",
    categoriesSub: "Browse the kitchen by what you are craving.",
    featured: "Chef's picks",
    featuredSub: "A sample selection. The restaurant will choose its real best sellers.",
    offers: "Special offers",
    offersSub: "From the posters in the restaurant. Prices still to be confirmed.",
    why: "Why Century",
    about: "About Century",
    gallery: "Gallery",
    location: "Find us",
    seeAll: "See full menu",
  },
  why: [
    { title: "Kerala and Malabar kitchen", body: "Porotta, appam, varattiyathu and dum biriyani, the dishes our menu is built on." },
    { title: "Grills and more", body: "Century Special BBQ, shawarma and Chinese dishes alongside the Kerala menu." },
    { title: "In the heart of Doha", body: "In Bin Mahmoud, near Beirut Restaurant on Al Jazeera St." },
  ],
  about: {
    body: "Century Restaurant serves Kerala and South Indian food, with Indian, Chinese and Arabic grills, in Bin Mahmoud, Doha.",
    pending: "The restaurant's own story and photos will go here once the owner supplies them.",
  },
  gallery: {
    pending: "Restaurant-owned photos will appear here. We never use another restaurant's images.",
    note: "Photos posted by Century Restaurants on Google Maps, and the posters in the restaurant. The owner still needs to confirm the photo rights.",
  },
  location: {
    address: "Address",
    hours: "Opening hours",
    phone: "Phone and WhatsApp",
    pending: "To be confirmed by the restaurant",
    directions: "Get directions",
    note: "Address taken from the restaurant's flyers. Exact building number to be confirmed.",
  },
  footer: {
    rights: "Century Restaurant, Doha, Qatar",
    social: "Social links appear here once the restaurant confirms its accounts.",
  },
  menu: {
    title: "Our menu",
    sub: "Kerala, Malabar and South Indian dishes, BBQ and Chinese.",
    search: "Search dishes",
    all: "All",
    empty: "No dishes match your search.",
    add: "Add",
    soldOut: "Sold out today",
    priceTbc: "Price to be confirmed",
    from: "From",
    veg: "Veg",
    spicy: "Spicy",
    source: "Source",
    dishes: (n: number) => `${n} dish${n === 1 ? "" : "es"}`,
    printedTitle: "The printed menus",
    printedSub: "Photos of Century's own menus and flyers, newest first. The dishes above were read from these, so tap one to check a price.",
    open: "Open",
  },
  sheet: {
    choose: "Choose one",
    extras: "Extras",
    optional: "Optional",
    notes: "Special instructions",
    notesPh: "For example: less spicy, no onion",
    addToCart: "Add to cart",
    close: "Close",
  },
  cart: {
    title: "Your cart",
    empty: "Your cart is empty.",
    emptyCta: "Browse the menu",
    subtotal: "Subtotal",
    delivery: "Delivery fee",
    deliveryTbc: "Calculated at checkout",
    total: "Total",
    checkout: "Checkout",
    checkoutSoon: "Checkout and WhatsApp ordering come in the next build step.",
    view: "View cart",
    items: (n: number) => `${n} item${n === 1 ? "" : "s"}`,
    remove: "Remove",
    note: "Note",
  },
};

export type Dict = typeof en;

const ar: Dict = {
  nav: { home: "الرئيسية", menu: "القائمة", offers: "العروض", about: "من نحن", location: "الموقع", contact: "اتصل بنا" },
  lang: "English",
  langCode: "EN",
  preview: {
    bar: "نسخة تجريبية للتصميم. الأطباق والأسعار مسودة مأخوذة من منشورات المطعم ولم يتم تأكيدها بعد.",
    badge: "تجريبي",
    photo: "الصورة قريباً",
    unconfirmed: "غير مؤكد",
  },
  hero: {
    eyebrow: "بن محمود، الدوحة",
    title1: "نكهات كيرالا،",
    title2: "طازجة في الدوحة.",
    body: "كاري مالابار، برياني دم، براتا ومشاوي سنشري الخاصة، من مطبخنا بالقرب من مطعم بيروت في شارع الجزيرة.",
    order: "اطلب الآن",
    menu: "عرض القائمة",
    book: "احجز طاولة",
    soon: "قريباً",
  },
  sections: {
    categories: "الأصناف الأكثر طلباً",
    categoriesSub: "تصفح المطبخ حسب ما تشتهيه.",
    featured: "اختيارات الشيف",
    featuredSub: "اختيار تجريبي. سيحدد المطعم الأطباق الأكثر مبيعاً.",
    offers: "عروض خاصة",
    offersSub: "من ملصقات المطعم. الأسعار بانتظار التأكيد.",
    why: "لماذا سنشري",
    about: "عن سنشري",
    gallery: "معرض الصور",
    location: "موقعنا",
    seeAll: "عرض القائمة كاملة",
  },
  why: [
    { title: "مطبخ كيرالا ومالابار", body: "براتا، أبام، فرتياتو وبرياني دم، الأطباق التي بنيت عليها قائمتنا." },
    { title: "مشاوي والمزيد", body: "مشاوي سنشري الخاصة والشاورما والأطباق الصينية إلى جانب قائمة كيرالا." },
    { title: "في قلب الدوحة", body: "في بن محمود، بالقرب من مطعم بيروت في شارع الجزيرة." },
  ],
  about: {
    body: "يقدم مطعم سنشري أطباق كيرالا وجنوب الهند، مع مشاويات هندية وصينية وعربية، في بن محمود بالدوحة.",
    pending: "ستظهر هنا قصة المطعم وصوره عندما يزودنا بها المالك.",
  },
  gallery: {
    pending: "ستظهر هنا صور المطعم الخاصة. لا نستخدم أبداً صور مطاعم أخرى.",
    note: "صور نشرها حساب سنشري على خرائط جوجل، وملصقات المطعم. ما زال على المالك تأكيد حقوق الصور.",
  },
  location: {
    address: "العنوان",
    hours: "ساعات العمل",
    phone: "الهاتف وواتساب",
    pending: "بانتظار تأكيد المطعم",
    directions: "الاتجاهات",
    note: "العنوان مأخوذ من منشورات المطعم. رقم المبنى بانتظار التأكيد.",
  },
  footer: {
    rights: "مطعم سنشري، الدوحة، قطر",
    social: "ستظهر روابط التواصل الاجتماعي هنا بعد تأكيد المطعم لحساباته.",
  },
  menu: {
    title: "قائمتنا",
    sub: "أطباق كيرالا ومالابار وجنوب الهند، مشاوي وأطباق صينية.",
    search: "ابحث عن طبق",
    all: "الكل",
    empty: "لا توجد أطباق مطابقة لبحثك.",
    add: "أضف",
    soldOut: "نفد اليوم",
    priceTbc: "السعر بانتظار التأكيد",
    from: "من",
    veg: "نباتي",
    spicy: "حار",
    source: "المصدر",
    dishes: (n: number) => `${n} ${n === 1 ? "طبق" : "أطباق"}`,
    printedTitle: "القوائم المطبوعة",
    printedSub: "صور قوائم سنشري ومنشوراته، الأحدث أولاً. الأطباق أعلاه مأخوذة منها، اضغط على أي صورة للتحقق من السعر.",
    open: "فتح",
  },
  sheet: {
    choose: "اختر واحداً",
    extras: "إضافات",
    optional: "اختياري",
    notes: "تعليمات خاصة",
    notesPh: "مثال: أقل حرارة، بدون بصل",
    addToCart: "أضف إلى السلة",
    close: "إغلاق",
  },
  cart: {
    title: "سلتك",
    empty: "سلتك فارغة.",
    emptyCta: "تصفح القائمة",
    subtotal: "المجموع الفرعي",
    delivery: "رسوم التوصيل",
    deliveryTbc: "تحسب عند الدفع",
    total: "الإجمالي",
    checkout: "إتمام الطلب",
    checkoutSoon: "إتمام الطلب والطلب عبر واتساب في خطوة البناء التالية.",
    view: "عرض السلة",
    items: (n: number) => `${n} ${n === 1 ? "صنف" : "أصناف"}`,
    remove: "إزالة",
    note: "ملاحظة",
  },
};

export const dictionaries: Record<Locale, Dict> = { en, ar };
export const getDict = (locale: Locale) => dictionaries[locale];
