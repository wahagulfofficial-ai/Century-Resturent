/**
 * Checkout helpers: order settings from env vars, field validation, and the
 * WhatsApp order message.
 *
 * The rules mirror the CafeBot backend (cafebot/backend/server.ts):
 * - pickup needs a name and a mobile number; pickup time is optional,
 * - delivery needs a name, a mobile number and an address the customer confirms,
 * - an unknown delivery fee is shown as "to be confirmed", never guessed,
 * - nothing is "accepted" until the restaurant confirms it.
 */
import { restaurant } from "@/data/restaurant";
import { getItem, type Locale } from "@/data/sample-menu";
import { linePrice, type CartLine } from "./cart";
import { formatPrice, t } from "./i18n";

export type OrderType = "pickup" | "delivery";

export interface CustomerDetails {
  name: string;
  phone: string;
  /** Delivery only: area / zone, street and building. */
  address: string;
  /** Delivery only, optional: flat or office number. */
  unit: string;
  /** Delivery only, optional: landmark or directions for the driver. */
  deliveryInstructions: string;
  /** Pickup only: "" means as soon as possible, otherwise "HH:MM". */
  pickupTime: string;
}

export const emptyDetails: CustomerDetails = { name: "", phone: "", address: "", unit: "", deliveryInstructions: "", pickupTime: "" };

export const LIMITS = { name: 60, phone: 20, address: 200, unit: 40, deliveryInstructions: 200 } as const;

/**
 * Restaurant's WhatsApp number as digits in international form (974XXXXXXXX).
 * NEXT_PUBLIC_WHATSAPP_NUMBER wins when set; otherwise the owner-confirmed
 * number in src/data/restaurant.ts. Returns null when neither is usable, in
 * which case the WhatsApp button is disabled.
 */
export function whatsappNumber(
  raw: string | null | undefined = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || restaurant.whatsapp.value,
): string | null {
  if (!raw) return null;
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 8) digits = `974${digits}`; // local Qatar number
  return digits.length >= 10 && digits.length <= 15 ? digits : null;
}

/**
 * Delivery fee in dirhams from NEXT_PUBLIC_DELIVERY_FEE (in QAR, e.g. "5" or "0").
 * null means the fee is not configured, so it is shown as "to be confirmed".
 */
export function deliveryFee(raw: string | undefined = process.env.NEXT_PUBLIC_DELIVERY_FEE): number | null {
  if (raw === undefined || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 1000 ? Math.round(n * 100) : null;
}

/** Same rule as the CafeBot backend: digits, spaces, dashes and a leading +, 8 to 15 digits. */
export function isValidPhone(phone: string) {
  const p = phone.trim();
  const digits = p.replace(/\D/g, "");
  return /^\+?[\d\s-]+$/.test(p) && digits.length >= 8 && digits.length <= 15;
}

export type DetailField = "name" | "phone" | "address" | "pickupTime";
export type FieldError = "required" | "phone" | "time";

/** Returns the fields that are missing or invalid for this order type. */
export function validateDetails(type: OrderType, d: CustomerDetails): Partial<Record<DetailField, FieldError>> {
  const errors: Partial<Record<DetailField, FieldError>> = {};
  if (!d.name.trim()) errors.name = "required";
  if (!d.phone.trim()) errors.phone = "required";
  else if (!isValidPhone(d.phone)) errors.phone = "phone";
  if (type === "delivery" && d.address.trim().length < 5) errors.address = "required";
  if (type === "pickup" && d.pickupTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.pickupTime)) errors.pickupTime = "time";
  return errors;
}

export interface Totals {
  subtotal: number;
  /** null when delivery is chosen but the fee is not configured. */
  fee: number | null;
  total: number;
  /** false when the total still excludes an unknown delivery fee. */
  isFinal: boolean;
}

export function computeTotals(lines: CartLine[], type: OrderType, fee: number | null = deliveryFee()): Totals {
  const subtotal = lines.reduce((n, l) => n + linePrice(l), 0);
  const appliedFee = type === "pickup" ? 0 : fee;
  return { subtotal, fee: appliedFee, total: subtotal + (appliedFee ?? 0), isFinal: appliedFee !== null };
}

/** Short reference the customer and staff can quote, e.g. "CR-4K7Q2M". */
export function orderReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `CR-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

const M = {
  en: {
    title: "New order from the Century Restaurant website",
    ref: "Order ref",
    type: { pickup: "Pickup", delivery: "Delivery" },
    name: "Name",
    phone: "Mobile",
    address: "Address",
    unit: "Flat / office",
    directions: "Directions",
    pickupTime: "Pickup time",
    asap: "As soon as possible",
    items: "Items",
    note: "Note",
    subtotal: "Subtotal",
    fee: "Delivery fee",
    feeTbc: "to be confirmed",
    free: "Free",
    total: "Total",
    totalTbc: "Total (before delivery fee)",
    footer: "Please confirm this order and the final total.",
  },
  ar: {
    title: "طلب جديد من موقع مطعم سنشري",
    ref: "رقم الطلب",
    type: { pickup: "استلام", delivery: "توصيل" },
    name: "الاسم",
    phone: "الجوال",
    address: "العنوان",
    unit: "الشقة / المكتب",
    directions: "إرشادات",
    pickupTime: "وقت الاستلام",
    asap: "في أقرب وقت",
    items: "الأصناف",
    note: "ملاحظة",
    subtotal: "المجموع الفرعي",
    fee: "رسوم التوصيل",
    feeTbc: "بانتظار التأكيد",
    free: "مجاناً",
    total: "الإجمالي",
    totalTbc: "الإجمالي (قبل رسوم التوصيل)",
    footer: "يرجى تأكيد الطلب والمبلغ النهائي.",
  },
} as const;

/** Plain-text order summary for WhatsApp. Uses WhatsApp's *bold* markup. */
export function buildOrderMessage(opts: {
  ref: string;
  type: OrderType;
  details: CustomerDetails;
  lines: CartLine[];
  totals: Totals;
  locale: Locale;
}) {
  const { ref, type, details: c, lines, totals, locale } = opts;
  const m = M[locale];
  const price = (n: number) => formatPrice(n, locale);
  const out: string[] = [`*${m.title}*`, `${m.ref}: ${ref}`, `${m.type[type]}`, ""];

  out.push(`${m.name}: ${c.name.trim()}`, `${m.phone}: ${c.phone.trim()}`);
  if (type === "delivery") {
    out.push(`${m.address}: ${c.address.trim()}`);
    if (c.unit.trim()) out.push(`${m.unit}: ${c.unit.trim()}`);
    if (c.deliveryInstructions.trim()) out.push(`${m.directions}: ${c.deliveryInstructions.trim()}`);
  } else {
    out.push(`${m.pickupTime}: ${c.pickupTime || m.asap}`);
  }

  out.push("", `*${m.items}*`);
  for (const line of lines) {
    const item = getItem(line.itemId);
    if (!item) continue;
    const variation = item.variations?.find((v) => v.id === line.variationId);
    const extras = (item.extras ?? []).filter((x) => line.extraIds.includes(x.id));
    const name = [t(item.name, locale), variation && `(${t(variation.name, locale)})`].filter(Boolean).join(" ");
    out.push(`${line.qty} x ${name}: ${price(linePrice(line))}`);
    if (extras.length) out.push(`   + ${extras.map((x) => t(x.name, locale)).join(", ")}`);
    if (line.note) out.push(`   ${m.note}: ${line.note}`);
  }

  out.push("", `${m.subtotal}: ${price(totals.subtotal)}`);
  if (type === "delivery") out.push(`${m.fee}: ${totals.fee === null ? m.feeTbc : totals.fee === 0 ? m.free : price(totals.fee)}`);
  out.push(`*${totals.isFinal ? m.total : m.totalTbc}: ${price(totals.total)}*`, "", m.footer);
  return out.join("\n");
}

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
