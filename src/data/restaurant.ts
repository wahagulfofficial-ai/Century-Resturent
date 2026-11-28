/**
 * Restaurant details for the design preview.
 *
 * NOTHING here is confirmed by the restaurant yet. In the real build these
 * values live in the `restaurant_settings` and `branches` tables, each with a
 * Verified toggle, and the public site shows only verified values.
 *
 * Phone numbers seen on the flyers are deliberately NOT included: they conflict
 * between photos and are not confirmed (see docs/PLAN.md §3).
 */

export type Verification = "verified" | "unverified";

export interface Setting<T> {
  value: T | null;
  status: Verification;
  source?: string;
}

export const restaurant = {
  name: { en: "Century Restaurant", ar: "مطعم سنشري" },
  cuisine: {
    en: "Kerala and South Indian kitchen, with Indian, Chinese and Arabic grills",
    ar: "مطبخ كيرالا وجنوب الهند، مع مشاويات هندية وصينية وعربية",
  },
  // From the flyers in 1.png to 4.png. Matches the supplied map pin, but the
  // exact street and building number still need the owner's confirmation.
  address: {
    value: {
      en: "Al Jazeera St, Bin Mahmoud, Doha (near Beirut Restaurant)",
      ar: "شارع الجزيرة، بن محمود، الدوحة (بالقرب من مطعم بيروت)",
    },
    status: "unverified",
    source: "Printed flyers 1.png to 4.png",
  } as Setting<{ en: string; ar: string }>,
  geo: { lat: 25.2847833, lng: 51.5093414 },
  mapsUrl: "https://www.google.com/maps?q=25.2847833,51.5093414",
  phone: { value: null, status: "unverified" } as Setting<string>,
  // Given by the owner in the project thread on 28 Nov 2026. Used for WhatsApp
  // ordering; NEXT_PUBLIC_WHATSAPP_NUMBER overrides it without a code change.
  whatsapp: { value: "+974 3315 7690", status: "verified", source: "Owner, 28 Nov 2026" } as Setting<string>,
  openingHours: { value: null, status: "unverified" } as Setting<string>,
  deliveryPolicy: {
    value: null,
    status: "unverified",
    source: "Flyers say \"Fast & Free Delivery\", zones and minimum order unknown",
  } as Setting<string>,
  currency: "QAR",
} as const;
