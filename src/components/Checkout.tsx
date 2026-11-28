"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Bike, Check, CircleAlert, Info, MessageCircle, Pencil, ShoppingBag, Store } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getItem, type Locale } from "@/data/sample-menu";
import { linePrice, useCart, type CartLine } from "@/lib/cart";
import { formatPrice, getDict, t } from "@/lib/i18n";
import {
  buildOrderMessage,
  computeTotals,
  emptyDetails,
  LIMITS,
  orderReference,
  validateDetails,
  whatsappLink,
  whatsappNumber,
  type CustomerDetails,
  type DetailField,
  type OrderType,
  type Totals,
} from "@/lib/order";

type Step = "details" | "review" | "sent";

const DETAILS_KEY = "century.customer.v1";

interface Saved {
  type: OrderType;
  details: CustomerDetails;
}

/** Checkout: order type and details, then a review the customer must confirm, then hand-off to WhatsApp. */
export function Checkout({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const c = d.checkout;
  const { lines, clear, setOpen } = useCart();
  const [step, setStep] = useState<Step>("details");
  const [type, setType] = useState<OrderType>("delivery");
  const [details, setDetails] = useState<CustomerDetails>(emptyDetails);
  const [remembered, setRemembered] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [confirmError, setConfirmError] = useState(false);
  const [sent, setSent] = useState<{ ref: string; link: string; lines: CartLine[]; totals: Totals } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const number = whatsappNumber();

  // Prefill details saved on this device last time, so returning customers only fill in what is missing.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DETAILS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<Saved>;
      const next = { ...emptyDetails };
      for (const k of Object.keys(emptyDetails) as (keyof CustomerDetails)[]) {
        const v = saved.details?.[k];
        if (typeof v === "string" && k !== "pickupTime") next[k] = v.slice(0, LIMITS[k as keyof typeof LIMITS] ?? 200);
      }
      // Restoring from localStorage must happen after hydration, so an effect is the right place.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDetails(next);
      if (saved.type === "pickup" || saved.type === "delivery") setType(saved.type);
      if (next.name || next.phone) setRemembered(true);
    } catch {
      /* storage blocked or corrupt: start empty */
    }
  }, []);

  const errors = useMemo(() => validateDetails(type, details), [type, details]);
  const totals = useMemo(() => computeTotals(lines, type), [lines, type]);

  const go = (next: Step) => {
    setStep(next);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const set = (k: keyof CustomerDetails) => (v: string) => setDetails((prev) => ({ ...prev, [k]: v }));

  const toReview = () => {
    const missing = Object.keys(errors) as DetailField[];
    if (missing.length) {
      setShowErrors(true);
      document.getElementById(`co-${missing[0]}`)?.focus();
      return;
    }
    try {
      localStorage.setItem(DETAILS_KEY, JSON.stringify({ type, details: { ...details, pickupTime: "" } } satisfies Saved));
    } catch {
      /* ignore */
    }
    setConfirmed(false);
    setConfirmError(false);
    go("review");
  };

  const sendWhatsApp = () => {
    if (!number) return;
    if (!confirmed) {
      setConfirmError(true);
      return;
    }
    // Guard against a cart edited in another tab between review and send.
    if (Object.keys(validateDetails(type, details)).length || lines.length === 0) {
      go("details");
      return;
    }
    const ref = orderReference();
    // Always English: it is read by restaurant staff, and matches the printed menu names.
    const message = buildOrderMessage({ ref, type, details, lines, totals, locale: "en" });
    const link = whatsappLink(number, message);
    setSent({ ref, link, lines, totals });
    window.open(link, "_blank", "noopener,noreferrer");
    clear();
    go("sent");
  };

  if (step === "sent" && sent) {
    return (
      <Frame topRef={topRef} title={c.title} locale={locale} step={step}>
        <div className="rounded-3xl bg-white p-6 text-center shadow-card sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-century-sand text-century-red">
            <MessageCircle size={30} />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold">{c.sentTitle}</h2>
          <p className="mx-auto mt-2 max-w-md text-century-ink/70">{c.sentBody}</p>
          <dl className="mx-auto mt-6 grid max-w-xs gap-1 rounded-2xl bg-century-cream p-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-century-ink/60">{c.ref}</dt>
              <dd className="font-semibold" dir="ltr">{sent.ref}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-century-ink/60">{sent.totals.isFinal ? c.total : c.totalTbc}</dt>
              <dd className="font-semibold">{formatPrice(sent.totals.total, locale)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-century-ink/60">{c.status}</dt>
              <dd className="font-semibold text-century-red">{c.notConfirmed}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href={sent.link} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1FA855] px-6 font-semibold text-white hover:bg-[#178a45]">
              <MessageCircle size={18} />
              {c.reopen}
            </a>
            <Link href={`/${locale}/menu`} className="inline-flex h-12 items-center rounded-full border border-century-charcoal/15 px-6 font-semibold hover:bg-century-sand">
              {c.newOrder}
            </Link>
          </div>
        </div>
      </Frame>
    );
  }

  if (lines.length === 0) {
    return (
      <Frame topRef={topRef} title={c.title} locale={locale}>
        <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-10 text-center shadow-card">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-century-sand text-century-red">
            <ShoppingBag size={34} strokeWidth={1.5} />
          </span>
          <p className="text-century-ink/70">{c.empty}</p>
          <Link href={`/${locale}/menu`} className="rounded-full bg-century-red px-6 py-3 font-semibold text-white">
            {d.cart.emptyCta}
          </Link>
        </div>
      </Frame>
    );
  }

  const err = (k: DetailField) => (showErrors && errors[k] ? c.errors[errors[k]!] : undefined);

  return (
    <Frame topRef={topRef} title={c.title} locale={locale} step={step}>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        <AnimatePresence mode="wait" initial={false}>
          {step === "details" ? (
            <motion.section key="details" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
              <Card title={c.howTitle}>
                <div role="radiogroup" aria-label={c.howTitle} className="grid grid-cols-2 gap-3">
                  <TypeOption active={type === "delivery"} onClick={() => setType("delivery")} icon={<Bike size={22} />} title={c.delivery} sub={c.deliverySub} />
                  <TypeOption active={type === "pickup"} onClick={() => setType("pickup")} icon={<Store size={22} />} title={c.pickup} sub={c.pickupSub} />
                </div>
              </Card>

              <Card title={c.detailsTitle}>
                {remembered && (
                  <p className="mb-4 flex items-start gap-1.5 rounded-xl bg-century-cream px-3 py-2 text-xs text-century-ink/70">
                    <Info size={14} className="mt-px shrink-0" />
                    {c.remembered}
                  </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="co-name" label={c.name} value={details.name} onChange={set("name")} max={LIMITS.name} autoComplete="name" error={err("name")} />
                  <Field id="co-phone" label={c.phone} value={details.phone} onChange={set("phone")} max={LIMITS.phone} autoComplete="tel" type="tel" inputMode="tel" placeholder={c.phonePh} dir="ltr" error={err("phone")} />
                  {type === "delivery" ? (
                    <>
                      <Field id="co-address" label={c.address} value={details.address} onChange={set("address")} max={LIMITS.address} autoComplete="street-address" placeholder={c.addressPh} error={err("address")} wide multiline />
                      <Field id="co-unit" label={c.unit} optional={c.optional} value={details.unit} onChange={set("unit")} max={LIMITS.unit} autoComplete="address-line2" />
                      <Field id="co-directions" label={c.directions} optional={c.optional} value={details.deliveryInstructions} onChange={set("deliveryInstructions")} max={LIMITS.deliveryInstructions} placeholder={c.directionsPh} />
                    </>
                  ) : (
                    <div className="sm:col-span-2">
                      <p className="mb-2 text-sm font-medium">
                        {c.pickupTime} <span className="font-normal text-century-ink/50">({c.optional})</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <Chip active={!details.pickupTime} onClick={() => set("pickupTime")("")}>{c.asap}</Chip>
                        <label className="inline-flex items-center gap-2 text-sm">
                          <span className="sr-only">{c.later}</span>
                          <input
                            id="co-pickupTime"
                            type="time"
                            value={details.pickupTime}
                            onChange={(e) => set("pickupTime")(e.target.value)}
                            dir="ltr"
                            aria-invalid={!!err("pickupTime")}
                            className={`h-10 rounded-full border bg-white px-4 ${details.pickupTime ? "border-century-red" : "border-century-charcoal/15"}`}
                          />
                        </label>
                      </div>
                      {err("pickupTime") && <p className="mt-1 text-xs text-century-red">{err("pickupTime")}</p>}
                    </div>
                  )}
                </div>
              </Card>

              {showErrors && Object.keys(errors).length > 0 && (
                <p role="alert" className="flex items-center gap-2 text-sm font-medium text-century-red">
                  <CircleAlert size={16} />
                  {c.missing}
                </p>
              )}
              <button onClick={toReview} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-century-red font-semibold text-white hover:bg-century-red/90 sm:w-auto sm:px-10">
                {c.continue}
                <ArrowRight size={18} className="rtl:rotate-180" />
              </button>
            </motion.section>
          ) : (
            <motion.section key="review" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
              <Card title={c.reviewTitle} action={<EditButton onClick={() => go("details")} label={c.edit} />}>
                <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                  <Detail label={c.orderType} value={type === "delivery" ? c.delivery : c.pickup} />
                  <Detail label={c.name} value={details.name.trim()} />
                  <Detail label={c.phone} value={details.phone.trim()} ltr />
                  {type === "delivery" ? (
                    <>
                      <Detail label={c.address} value={details.address.trim()} wide />
                      {details.unit.trim() && <Detail label={c.unit} value={details.unit.trim()} />}
                      {details.deliveryInstructions.trim() && <Detail label={c.directions} value={details.deliveryInstructions.trim()} />}
                    </>
                  ) : (
                    <Detail label={c.pickupTime} value={details.pickupTime || c.asap} />
                  )}
                </dl>
              </Card>

              <div className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => {
                      setConfirmed(e.target.checked);
                      if (e.target.checked) setConfirmError(false);
                    }}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-century-red"
                  />
                  <span className="text-sm font-medium">{c.confirm}</span>
                </label>
                {confirmError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-century-red">
                    {c.confirmNeeded}
                  </p>
                )}

                {number ? (
                  <>
                    <button
                      onClick={sendWhatsApp}
                      aria-disabled={!confirmed}
                      className={`mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full font-semibold text-white transition ${confirmed ? "bg-[#1FA855] hover:bg-[#178a45]" : "bg-[#1FA855]/45"}`}
                    >
                      <MessageCircle size={18} />
                      {c.whatsapp}
                    </button>
                    <p className="mt-2 text-xs text-century-ink/60">{c.whatsappSub}</p>
                  </>
                ) : (
                  <>
                    <button disabled className="mt-5 inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-century-charcoal/20 font-semibold text-white">
                      <MessageCircle size={18} />
                      {c.whatsapp}
                    </button>
                    <p className="mt-2 flex items-start gap-1.5 text-xs text-century-ink/60">
                      <Info size={14} className="mt-px shrink-0" />
                      {c.whatsappOff}
                    </p>
                  </>
                )}
              </div>

              <button onClick={() => go("details")} className="inline-flex items-center gap-2 text-sm font-medium text-century-ink/70 hover:text-century-red">
                <ArrowLeft size={16} className="rtl:rotate-180" />
                {c.steps.details}
              </button>
            </motion.section>
          )}
        </AnimatePresence>

        <Summary locale={locale} lines={lines} totals={totals} type={type} onEdit={() => setOpen(true)} />
      </div>
    </Frame>
  );
}

function Frame({ topRef, title, locale, step, children }: { topRef: React.RefObject<HTMLDivElement | null>; title: string; locale: Locale; step?: Step; children: React.ReactNode }) {
  const c = getDict(locale).checkout;
  const order: Step[] = ["details", "review", "sent"];
  const at = step ? order.indexOf(step) : -1;
  return (
    <div ref={topRef} className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-28 pt-8 sm:px-6 md:pb-16">
      <Link href={`/${locale}/menu`} className="inline-flex items-center gap-1.5 text-sm font-medium text-century-ink/70 hover:text-century-red">
        <ArrowLeft size={16} className="rtl:rotate-180" />
        {c.back}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
      {step && (
        <ol className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          {order.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span
                aria-current={i === at ? "step" : undefined}
                className={`flex h-7 items-center gap-1.5 rounded-full px-3 font-medium ${i === at ? "bg-century-red text-white" : i < at ? "bg-century-sand text-century-ink" : "bg-white text-century-ink/50"}`}
              >
                {i < at ? <Check size={14} /> : <span>{i + 1}</span>}
                {c.steps[s]}
              </span>
              {i < order.length - 1 && <span className="h-px w-4 bg-century-charcoal/20" />}
            </li>
          ))}
        </ol>
      )}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function Summary({ locale, lines, totals, type, onEdit }: { locale: Locale; lines: CartLine[]; totals: Totals; type: OrderType; onEdit: () => void }) {
  const d = getDict(locale);
  const c = d.checkout;
  return (
    <aside className="rounded-3xl bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-28">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">{c.items}</h2>
        <EditButton onClick={onEdit} label={c.editCart} />
      </div>
      <ul className="mt-4 divide-y divide-century-charcoal/10">
        {lines.map((line) => {
          const item = getItem(line.itemId);
          if (!item) return null;
          const variation = item.variations?.find((v) => v.id === line.variationId);
          const extras = (item.extras ?? []).filter((x) => line.extraIds.includes(x.id));
          return (
            <li key={line.key} className="flex gap-3 py-3 text-sm">
              <span className="font-semibold text-century-red">{line.qty}×</span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{t(item.name, locale)}</p>
                {(variation || extras.length > 0) && (
                  <p className="text-xs text-century-ink/60">{[variation && t(variation.name, locale), ...extras.map((x) => `+ ${t(x.name, locale)}`)].filter(Boolean).join(" · ")}</p>
                )}
                {line.note && <p className="text-xs italic text-century-ink/60">{d.cart.note}: {line.note}</p>}
              </div>
              <span className="shrink-0 font-semibold">{formatPrice(linePrice(line), locale)}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 space-y-2 border-t border-century-charcoal/10 pt-4 text-sm">
        <Row label={d.cart.subtotal} value={formatPrice(totals.subtotal, locale)} />
        {type === "delivery" && (
          <Row label={c.deliveryFee} value={totals.fee === null ? c.feeTbc : totals.fee === 0 ? c.free : formatPrice(totals.fee, locale)} muted={totals.fee === null} />
        )}
        <Row label={totals.isFinal ? c.total : c.totalTbc} value={formatPrice(totals.total, locale)} bold />
        {!totals.isFinal && (
          <p className="flex items-start gap-1.5 pt-1 text-xs text-century-ink/60">
            <Info size={14} className="mt-px shrink-0" />
            {c.feeNote}
          </p>
        )}
      </div>
    </aside>
  );
}

function Card({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function EditButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1 text-sm font-medium text-century-red hover:underline">
      <Pencil size={14} />
      {label}
    </button>
  );
}

function TypeOption({ active, onClick, icon, title, sub }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <button
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-start transition ${active ? "border-century-red bg-century-red/5" : "border-century-charcoal/10 hover:border-century-charcoal/25"}`}
    >
      <span className={active ? "text-century-red" : "text-century-ink/60"}>{icon}</span>
      <span className="font-semibold">{title}</span>
      <span className="text-xs text-century-ink/60">{sub}</span>
    </button>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-10 rounded-full border px-4 text-sm font-medium ${active ? "border-century-red bg-century-red text-white" : "border-century-charcoal/15 bg-white hover:bg-century-sand"}`}
    >
      {children}
    </button>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  max: number;
  error?: string;
  optional?: string;
  placeholder?: string;
  autoComplete?: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  dir?: "ltr" | "rtl";
  wide?: boolean;
  multiline?: boolean;
}

function Field({ id, label, value, onChange, max, error, optional, placeholder, autoComplete, type = "text", inputMode, dir, wide, multiline }: FieldProps) {
  const cls = `w-full rounded-xl border bg-white px-4 text-base outline-none transition focus:border-century-red focus:ring-2 focus:ring-century-red/15 ${error ? "border-century-red" : "border-century-charcoal/15"}`;
  const common = {
    id,
    value,
    maxLength: max,
    placeholder,
    autoComplete,
    dir,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-err` : undefined,
  };
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label} {optional && <span className="font-normal text-century-ink/50">({optional})</span>}
      </label>
      {multiline ? (
        <textarea {...common} rows={2} onChange={(e) => onChange(e.target.value)} className={`${cls} resize-none py-3`} />
      ) : (
        <input {...common} type={type} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} className={`${cls} h-12`} />
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs text-century-red">
          {error}
        </p>
      )}
    </div>
  );
}

function Detail({ label, value, ltr, wide }: { label: string; value: string; ltr?: boolean; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-century-ink/60">{label}</dt>
      <dd className="font-medium">{ltr ? <bdi dir="ltr">{value}</bdi> : value}</dd>
    </div>
  );
}

function Row({ label, value, bold, muted }: { label: string; value: string; bold?: boolean; muted?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 ${bold ? "pt-1 text-lg font-bold" : ""} ${muted ? "text-century-ink/60" : ""}`}>
      <span>{label}</span>
      <span className="text-end">{value}</span>
    </div>
  );
}
