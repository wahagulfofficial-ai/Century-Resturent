// CafeBot backend: one endpoint, POST /api/chat.
//
// Receives { message, history } from the chat widget, sends it to the AI
// provider set in ../.env together with the system prompt, and returns
// { reply }. No ordering tools, no database, no login yet.
//
// Run with: npm start (inside cafebot/backend). Needs Node.js 22.18 or newer.

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";

// ---------- Settings (all from .env, never hardcoded) ----------

// A non-negative number from .env, or null when the setting is empty or invalid.
function optionalAmount(name: string): number | null {
  const raw = (process.env[name] ?? "").trim();
  const value = Number(raw);
  if (raw === "") return null;
  if (!Number.isFinite(value) || value < 0) {
    console.error(`${name} must be a number of 0 or more. It is ignored.`);
    return null;
  }
  return value;
}

function envNumber(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return process.env[name] && Number.isFinite(value) ? value : fallback;
}

const config = {
  port: envNumber("PORT", 3001),
  provider: (process.env.AI_PROVIDER ?? "").trim().toLowerCase(),
  apiKey: process.env.AI_API_KEY ?? "",
  baseUrl: (process.env.AI_API_BASE_URL ?? "").replace(/\/+$/, ""),
  model: process.env.AI_MODEL ?? "",
  maxTokens: envNumber("AI_MAX_TOKENS", 400),
  temperature: process.env.AI_TEMPERATURE ? Number(process.env.AI_TEMPERATURE) : undefined,
  historyLimit: envNumber("AI_HISTORY_LIMIT", 6),
  timeoutMs: envNumber("AI_TIMEOUT_MS", 20000),
  rateLimitMax: envNumber("RATE_LIMIT_MAX_REQUESTS", 20),
  rateLimitWindowMs: envNumber("RATE_LIMIT_WINDOW_SECONDS", 60) * 1000,
  allowedOrigin: process.env.ALLOWED_ORIGIN ?? "",
  whatsappNumber: process.env.WHATSAPP_NUMBER ?? "",
  // Order charges. Leave empty until the restaurant confirms the real values.
  deliveryFee: optionalAmount("DELIVERY_FEE"),
  taxRatePercent: optionalAmount("TAX_RATE_PERCENT"),
  // Password for the staff dashboard. If empty, the dashboard is turned off.
  staffPassword: process.env.STAFF_PASSWORD ?? "",
  // Where confirmed orders are saved. On a host, point this at a persistent disk.
  ordersFile: process.env.ORDERS_FILE || fileURLToPath(new URL("../data/orders.json", import.meta.url)),
  // Set to "true" when running behind a hosting proxy (Render, Railway, Nginx),
  // so rate limits use each visitor's real IP instead of the proxy's.
  trustProxy: process.env.TRUST_PROXY === "true",
};

// Input limits, to keep costs and abuse low.
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_ITEMS = 50;
const MAX_BODY_BYTES = 64 * 1024;

const FRIENDLY_ERROR =
  "Sorry, CafeBot is having trouble right now. Please try again in a moment or contact the restaurant directly.";

// ---------- System prompt ----------

// Loaded once at start-up. HTML comments are notes for maintainers, so they
// are removed. Placeholders without verified data are left empty, and the
// prompt tells the bot to say it doesn't have that information.
function loadSystemPrompt(): string {
  const raw = readFileSync(new URL("../prompts/system-prompt.md", import.meta.url), "utf8");
  const values: Record<string, string> = {
    WHATSAPP_NUMBER: config.whatsappNumber,
    ACTIVE_PROMOTIONS: loadPromotions(),
  };
  const prompt = raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\{\{([A-Z_]+)\}\}/g, (_, key: string) => values[key] ?? "")
    .trim();
  return `${prompt}\n\n${loadMenu()}`;
}

// ---------- Menu (from data/menu.json) ----------

type MenuItem = {
  id: string;
  name: string;
  category: string;
  description?: string;
  options: { name: string; price: number }[];
  allergens?: string[];
  available: boolean;
};

// Valid menu items, kept in memory so order totals use only menu.json prices.
let menuItems: MenuItem[] = [];
let currency = "QAR";

const NO_MENU =
  "## Menu\n\nNo menu is available right now. Do not name any dishes or prices. Tell the customer to contact the restaurant for the menu.";

// Turns menu.json into a short list the model must stick to. This is the
// bot's only menu source: if the file is missing or broken, the bot is told
// it has no menu instead of guessing one.
function loadMenu(): string {
  let menu: { isSample?: boolean; currency?: string; items?: MenuItem[] };
  try {
    menu = JSON.parse(readFileSync(new URL("../data/menu.json", import.meta.url), "utf8"));
  } catch (err) {
    console.error("Could not read data/menu.json:", err instanceof Error ? err.message : err);
    return NO_MENU;
  }

  // Safety net: sample data must never be shown to real customers.
  if (menu.isSample) {
    if (process.env.NODE_ENV === "production") {
      console.error("data/menu.json is SAMPLE data, so it is not used in production.");
      return NO_MENU;
    }
    console.warn("Warning: data/menu.json is SAMPLE data. Replace it with the verified menu before going live.");
  }

  // Skip any item without a name or a valid price, so a typo never becomes a made-up price.
  const items = (Array.isArray(menu.items) ? menu.items : []).filter(
    (item) =>
      typeof item?.id === "string" &&
      typeof item.name === "string" &&
      Array.isArray(item.options) &&
      item.options.length > 0 &&
      item.options.every((o) => typeof o?.name === "string" && typeof o.price === "number"),
  );
  if (items.length === 0) return NO_MENU;

  menuItems = items;
  currency = menu.currency || "QAR";
  const lines = items.map((item) => {
    const prices = item.options.map((o) => `${o.name} ${currency} ${o.price.toFixed(2)}`).join(", ");
    const allergens = item.allergens?.length ? ` Allergens: ${item.allergens.join(", ")}.` : "";
    const status = item.available ? "" : " [NOT AVAILABLE TODAY]";
    return `- [${item.id}] ${item.name} (${item.category}): ${prices}.${status} ${item.description ?? ""}${allergens}`.trim();
  });

  return [
    "## Menu (the only menu you may use)",
    "",
    "These are the only dishes and prices. Never mention any dish, size, extra or price that is not listed here. If a customer asks for something not on this list, say it is not on the menu. Items marked NOT AVAILABLE TODAY cannot be ordered or recommended.",
    "",
    ...lines,
  ].join("\n");
}

// ---------- Promotions (from data/promotions.json) ----------

type Promotion = {
  id: string;
  name: string;
  rule: string;
  benefit: { type: string; value: number | string; description: string };
  eligibility: {
    categories?: string[];
    itemIds?: string[];
    orderTypes?: string[];
    timeWindow?: string | null;
    minOrderValue?: number | null;
  };
  active: boolean;
};

// Only promotions marked active are kept. Nothing else is ever offered.
let activePromotions: Promotion[] = [];

// Loads active promotions and returns the text for {{ACTIVE_PROMOTIONS}}.
function loadPromotions(): string {
  const none = "None right now.";
  let data: { isSample?: boolean; promotions?: Promotion[] };
  try {
    data = JSON.parse(readFileSync(new URL("../data/promotions.json", import.meta.url), "utf8"));
  } catch (err) {
    console.error("Could not read data/promotions.json:", err instanceof Error ? err.message : err);
    return none;
  }
  if (data.isSample) {
    if (process.env.NODE_ENV === "production") {
      console.error("data/promotions.json is SAMPLE data, so it is not used in production.");
      return none;
    }
    console.warn("Warning: data/promotions.json is SAMPLE data. Replace it with real offers before going live.");
  }

  activePromotions = (Array.isArray(data.promotions) ? data.promotions : []).filter(
    (p) =>
      p?.active === true &&
      typeof p.id === "string" &&
      typeof p.name === "string" &&
      typeof p.benefit?.description === "string" &&
      typeof p.eligibility === "object" &&
      p.eligibility !== null,
  );
  if (activePromotions.length === 0) return none;
  return activePromotions.map((p) => `${p.name}: ${p.rule} (${p.benefit.description})`).join("; ");
}

const systemPrompt = loadSystemPrompt();

// ---------- Input validation ----------

type ChatMessage = { role: "user" | "assistant"; content: string };

function validateBody(body: unknown): { message: string; history: ChatMessage[] } | string {
  if (typeof body !== "object" || body === null) return "Request body must be a JSON object.";
  const { message, history } = body as { message?: unknown; history?: unknown };

  if (typeof message !== "string" || message.trim() === "") return "message must be a non-empty string.";
  if (message.length > MAX_MESSAGE_CHARS) return `message must be at most ${MAX_MESSAGE_CHARS} characters.`;

  const cleanHistory: ChatMessage[] = [];
  if (history !== undefined) {
    if (!Array.isArray(history)) return "history must be an array.";
    if (history.length > MAX_HISTORY_ITEMS) return `history must have at most ${MAX_HISTORY_ITEMS} items.`;
    for (const item of history) {
      const { role, content } = (item ?? {}) as { role?: unknown; content?: unknown };
      if (role !== "user" && role !== "assistant") return 'Each history item needs role "user" or "assistant".';
      if (typeof content !== "string" || content.length > MAX_MESSAGE_CHARS * 2) {
        return "Each history item needs a text content of reasonable length.";
      }
      if (content.trim() !== "") cleanHistory.push({ role, content });
    }
  }

  // Send only the last few messages to save tokens. The conversation must
  // start with a customer message, so drop leading bot messages.
  const recent = config.historyLimit > 0 ? cleanHistory.slice(-config.historyLimit) : [];
  while (recent.length > 0 && recent[0].role !== "user") recent.shift();

  return { message: message.trim(), history: recent };
}

// ---------- AI provider call ----------

async function askAI(messages: ChatMessage[], extraSystem = ""): Promise<string> {
  const system = extraSystem ? `${systemPrompt}\n\n${extraSystem}` : systemPrompt;
  const signal = AbortSignal.timeout(config.timeoutMs);

  if (config.provider === "anthropic") {
    const res = await fetch(`${config.baseUrl || "https://api.anthropic.com"}/v1/messages`, {
      method: "POST",
      signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": config.apiKey,
        "anthropic-version": "2026-10-21",
      },
      // No temperature here: current Claude models reject sampling settings.
      body: JSON.stringify({ model: config.model, max_tokens: config.maxTokens, system, messages }),
    });
    if (!res.ok) throw new Error(`AI provider returned HTTP ${res.status}`);
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    return (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("").trim();
  }

  if (config.provider === "openai") {
    // Also works with any OpenAI-compatible API via AI_API_BASE_URL.
    const res = await fetch(`${config.baseUrl || "https://api.openai.com"}/v1/chat/completions`, {
      method: "POST",
      signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        max_tokens: config.maxTokens,
        ...(config.temperature !== undefined && Number.isFinite(config.temperature)
          ? { temperature: config.temperature }
          : {}),
        messages: [{ role: "system", content: system }, ...messages],
      }),
    });
    if (!res.ok) throw new Error(`AI provider returned HTTP ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return (data.choices?.[0]?.message?.content ?? "").trim();
  }

  throw new Error(`Unsupported AI_PROVIDER "${config.provider}"`);
}

// ---------- Order state (in memory, one per chat session) ----------
//
// No database yet: orders live in server memory and disappear when the
// server restarts or the session is idle for 2 hours. Prices always come
// from menu.json, never from the customer or the AI.

type OrderLine = {
  itemId: string;
  name: string;
  option: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  notes: string;
};

type Order = {
  items: OrderLine[];
  orderType: "delivery" | "takeaway" | null;
  // "takeaway" is customer pickup at the restaurant.
  customer: {
    name: string | null;
    phone: string | null;
    address: string | null;
    unit: string | null; // apartment, flat or unit number, for delivery
    deliveryInstructions: string | null;
    // True only after the full address was read back and the customer said it is correct.
    addressConfirmed: boolean;
    pickupTime: string | null;
  };
  promotion: { id: string; name: string } | null;
  totals: {
    currency: string;
    subtotal: number;
    discount: number;
    taxRatePercent: number | null; // null = no tax configured
    tax: number;
    deliveryFee: number | null; // null = not known yet (delivery fee not configured)
    total: number;
  };
  confirmation: {
    customerConfirmed: boolean;
    confirmedAt: string | null;
    reviewedSummaryId: string | null; // the summary the customer was last shown
  };
  // "draft" while the customer is ordering. "awaiting_restaurant" only after the
  // customer explicitly confirmed the final summary. The restaurant, not CafeBot,
  // accepts orders.
  status: "draft" | "awaiting_restaurant";
  orderId: string | null; // set only when a confirmed order is saved
};

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_SESSIONS = 5000;
const MAX_ORDER_LINES = 30;
const MAX_QUANTITY = 20;

const sessions = new Map<string, { order: Order; lastSeen: number }>();

function newOrder(): Order {
  return {
    items: [],
    orderType: null,
    customer: { name: null, phone: null, address: null, unit: null, deliveryInstructions: null, addressConfirmed: false, pickupTime: null },
    promotion: null,
    totals: { currency, subtotal: 0, discount: 0, taxRatePercent: config.taxRatePercent, tax: 0, deliveryFee: null, total: 0 },
    confirmation: { customerConfirmed: false, confirmedAt: null, reviewedSummaryId: null },
    status: "draft",
    orderId: null,
  };
}

// Returns the session's order, or starts a new session when the id is
// missing or unknown (for example after a server restart).
function getSession(sessionId: unknown): { sessionId: string; order: Order } | null {
  if (typeof sessionId === "string" && sessions.has(sessionId)) {
    const session = sessions.get(sessionId)!;
    session.lastSeen = Date.now();
    return { sessionId, order: session.order };
  }
  if (sessions.size >= MAX_SESSIONS) return null;
  const id = randomUUID();
  const order = newOrder();
  sessions.set(id, { order, lastSeen: Date.now() });
  return { sessionId: id, order };
}

const roundMoney = (n: number) => Math.round(n * 100) / 100;

// Deterministic totals, recalculated in code after every change. The AI
// never calculates or changes prices. Money is added up in whole dirhams
// (cents) so rounding is always the same:
//   subtotal = sum of menu.json price x quantity
//   discount = best eligible promotion (see promotionDiscount)
//   tax      = (subtotal - discount) x TAX_RATE_PERCENT / 100 (0 if not set)
//   delivery = DELIVERY_FEE for delivery, 0 for pickup, null if not set
//   total    = subtotal - discount + tax + delivery (if known)
const toCents = (n: number) => Math.round(n * 100);

function updateTotals(order: Order): void {
  let subtotalCents = 0;
  for (const line of order.items) {
    const lineCents = toCents(line.unitPrice) * line.quantity;
    line.lineTotal = lineCents / 100;
    subtotalCents += lineCents;
  }
  const subtotal = subtotalCents / 100;
  order.totals.subtotal = subtotal;

  // Apply the single best promotion whose rules are met. Promotions are never combined.
  let best: { promo: Promotion; discount: number } | null = null;
  for (const promo of activePromotions) {
    const discount = promotionDiscount(promo, order);
    if (discount > 0 && (!best || discount > best.discount)) best = { promo, discount };
  }
  order.promotion = best ? { id: best.promo.id, name: best.promo.name } : null;
  const discountCents = Math.min(subtotalCents, best ? toCents(best.discount) : 0);
  order.totals.discount = discountCents / 100;

  const rate = config.taxRatePercent;
  const taxCents = rate ? Math.round(((subtotalCents - discountCents) * rate) / 100) : 0;
  order.totals.taxRatePercent = rate;
  order.totals.tax = taxCents / 100;

  const fee = order.orderType === "takeaway" ? 0 : order.orderType === "delivery" ? config.deliveryFee : null;
  order.totals.deliveryFee = fee;
  order.totals.total = (subtotalCents - discountCents + taxCents + (fee === null ? 0 : toCents(fee))) / 100;
}

// Returns the discount a promotion gives this order, or 0 if any rule is not
// met. All amounts come from menu.json prices. Rules the code cannot check
// (like time windows) mean the promotion is not applied automatically.
function promotionDiscount(promo: Promotion, order: Order): number {
  const rules = promo.eligibility;
  if (order.items.length === 0) return 0;
  if (rules.timeWindow) return 0;
  if (typeof rules.minOrderValue === "number" && order.totals.subtotal < rules.minOrderValue) return 0;

  const orderTypes = rules.orderTypes ?? [];
  if (orderTypes.length > 0) {
    // Before the customer picks delivery or takeaway, only promotions valid for both apply.
    const ok = order.orderType
      ? orderTypes.includes(order.orderType)
      : orderTypes.includes("delivery") && orderTypes.includes("takeaway");
    if (!ok) return 0;
  }

  const categoryOf = (itemId: string) => menuItems.find((m) => m.id === itemId)?.category;
  const categoryLines = (rules.categories ?? []).map((c) => order.items.filter((l) => categoryOf(l.itemId) === c));
  const itemLines = (rules.itemIds ?? []).map((id) => order.items.filter((l) => l.itemId === id));
  if ([...categoryLines, ...itemLines].some((lines) => lines.length === 0)) return 0;

  const value = Number(promo.benefit.value);
  if (!Number.isFinite(value) || value <= 0) return 0;

  if (promo.benefit.type === "percent_off") {
    return roundMoney((order.totals.subtotal * Math.min(value, 100)) / 100);
  }
  if (promo.benefit.type === "fixed_price") {
    // Combo price: the dearest line from each required category plus the
    // cheapest line of each required item, for the fixed combo price.
    const regular =
      categoryLines.reduce((sum, lines) => sum + Math.max(...lines.map((l) => l.unitPrice)), 0) +
      itemLines.reduce((sum, lines) => sum + Math.min(...lines.map((l) => l.unitPrice)), 0);
    return roundMoney(Math.max(0, regular - value));
  }
  // Other benefit types (such as a free item) are not applied automatically yet.
  return 0;
}

type AddResult =
  | { ok: true; line: OrderLine }
  | { ok: false; status: number; error: string }
  | { ok: false; status: 200; needsOption: true; question: string; options: { name: string; price: number }[] };

// Adds one menu item to the order after checking it against menu.json.
function addItem(order: Order, input: Record<string, unknown>): AddResult {
  const ref = typeof input.itemId === "string" ? input.itemId.trim().toLowerCase() : "";
  const item = menuItems.find((m) => m.id.toLowerCase() === ref || m.name.toLowerCase() === ref);
  if (!ref || !item) return { ok: false, status: 404, error: "That item is not on the menu." };
  if (!item.available) return { ok: false, status: 409, error: `${item.name} is not available right now.` };

  const quantity = input.quantity === undefined ? 1 : input.quantity;
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return { ok: false, status: 400, error: `quantity must be a whole number from 1 to ${MAX_QUANTITY}.` };
  }

  const notes = input.notes === undefined ? "" : input.notes;
  if (typeof notes !== "string" || notes.length > 200) {
    return { ok: false, status: 400, error: "notes must be text of at most 200 characters." };
  }

  // Items with one option use it automatically. Otherwise the customer must choose.
  let option = item.options.length === 1 ? item.options[0] : undefined;
  if (input.option !== undefined && input.option !== "") {
    const wanted = String(input.option).trim().toLowerCase();
    option = item.options.find((o) => o.name.toLowerCase() === wanted);
    if (!option) {
      const names = item.options.map((o) => o.name).join(", ");
      return { ok: false, status: 400, error: `${item.name} does not come in "${input.option}". Choose one of: ${names}.` };
    }
  }
  if (!option) {
    const choices = item.options.map((o) => `${o.name} (${currency} ${o.price.toFixed(2)})`).join(" or ");
    return {
      ok: false,
      status: 200,
      needsOption: true,
      question: `Which option would you like for ${item.name}: ${choices}?`,
      options: item.options,
    };
  }

  // Same item, option and notes: increase the quantity instead of a new line.
  const existing = order.items.find((l) => l.itemId === item.id && l.option === option.name && l.notes === notes.trim());
  if (existing) {
    if (existing.quantity + quantity > MAX_QUANTITY) {
      return { ok: false, status: 400, error: `You can order at most ${MAX_QUANTITY} of one item.` };
    }
    existing.quantity += quantity;
    existing.lineTotal = roundMoney(existing.unitPrice * existing.quantity);
    updateTotals(order);
    return { ok: true, line: existing };
  }

  if (order.items.length >= MAX_ORDER_LINES) {
    return { ok: false, status: 400, error: "Your order is full. Please contact the restaurant for large orders." };
  }
  const line: OrderLine = {
    itemId: item.id,
    name: item.name,
    option: option.name,
    unitPrice: option.price,
    quantity,
    lineTotal: roundMoney(option.price * quantity),
    notes: notes.trim(),
  };
  order.items.push(line);
  updateTotals(order);
  return { ok: true, line };
}

// Changes one existing order line: { index, quantity?, option?, notes? }.
// The item and option are checked against menu.json again and the price is
// re-read from it. menu.json has no extras, so notes are the only customization.
function updateItem(order: Order, input: Record<string, unknown>): { ok: true; line: OrderLine } | { ok: false; status: number; error: string } {
  const index = input.index;
  if (typeof index !== "number" || !Number.isInteger(index) || index < 0 || index >= order.items.length) {
    return { ok: false, status: 404, error: "That item is not in your order." };
  }
  const line = order.items[index];
  const item = menuItems.find((m) => m.id === line.itemId);
  if (!item) return { ok: false, status: 409, error: `${line.name} is no longer on the menu.` };
  if (!item.available) return { ok: false, status: 409, error: `${item.name} is not available right now.` };
  if (input.quantity === undefined && input.option === undefined && input.notes === undefined) {
    return { ok: false, status: 400, error: "Send quantity, option or notes to change." };
  }

  const quantity = input.quantity === undefined ? line.quantity : input.quantity;
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return { ok: false, status: 400, error: `quantity must be a whole number from 1 to ${MAX_QUANTITY}.` };
  }

  let option = item.options.find((o) => o.name === line.option);
  if (input.option !== undefined) {
    const wanted = String(input.option).trim().toLowerCase();
    option = item.options.find((o) => o.name.toLowerCase() === wanted);
    if (!option) {
      const names = item.options.map((o) => o.name).join(", ");
      return { ok: false, status: 400, error: `${item.name} does not come in "${input.option}". Choose one of: ${names}.` };
    }
  }
  if (!option) return { ok: false, status: 409, error: `The option for ${item.name} has changed. Please choose again.` };

  const notes = input.notes === undefined ? line.notes : input.notes;
  if (typeof notes !== "string" || notes.length > 200) {
    return { ok: false, status: 400, error: "notes must be text of at most 200 characters." };
  }

  // If the change makes this line the same as another one, combine them.
  const twin = order.items.find((l, i) => i !== index && l.itemId === item.id && l.option === option.name && l.notes === notes.trim());
  if (twin) {
    if (twin.quantity + quantity > MAX_QUANTITY) {
      return { ok: false, status: 400, error: `You can order at most ${MAX_QUANTITY} of one item.` };
    }
    twin.quantity += quantity;
    twin.lineTotal = roundMoney(twin.unitPrice * twin.quantity);
    order.items.splice(index, 1);
    updateTotals(order);
    return { ok: true, line: twin };
  }

  line.option = option.name;
  line.unitPrice = option.price;
  line.quantity = quantity;
  line.notes = notes.trim();
  line.lineTotal = roundMoney(option.price * quantity);
  updateTotals(order);
  return { ok: true, line };
}

// Removes a line, or lowers its quantity: { index, quantity? }.
// Without quantity the whole line goes. If the quantity reaches 0, the line
// goes too. Works even if the item is no longer on the menu.
function removeItem(order: Order, input: Record<string, unknown>): { ok: true; removed: OrderLine | null } | { ok: false; status: number; error: string } {
  const index = input.index;
  if (typeof index !== "number" || !Number.isInteger(index) || index < 0 || index >= order.items.length) {
    return { ok: false, status: 404, error: "That item is not in your order." };
  }
  const line = order.items[index];

  if (input.quantity === undefined || input.quantity === line.quantity) {
    order.items.splice(index, 1);
    updateTotals(order);
    return { ok: true, removed: line };
  }

  const quantity = input.quantity;
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > line.quantity) {
    return { ok: false, status: 400, error: `quantity to remove must be a whole number from 1 to ${line.quantity}.` };
  }
  line.quantity -= quantity;
  line.lineTotal = roundMoney(line.unitPrice * line.quantity);
  updateTotals(order);
  return { ok: true, removed: null };
}

// Chooses pickup (takeaway) and stores the customer's details: { name?, pickupTime? }.
// Only the fields sent are changed. Pickup time is the customer's own words
// (for example "6:30 pm" or "as soon as possible"); the restaurant confirms it.
// Trimmed text within a length limit, or null.
const cleanText = (value: unknown, max: number) =>
  typeof value === "string" && value.trim() !== "" && value.trim().length <= max ? value.trim() : null;

function setPickup(order: Order, input: Record<string, unknown>): { ok: true } | { ok: false; error: string } {
  const text = cleanText;
  const name = input.name === undefined ? order.customer.name : text(input.name, 80);
  if (name === null && input.name !== undefined) return { ok: false, error: "name must be text of 1 to 80 characters." };

  let pickupTime = order.customer.pickupTime;
  if (input.pickupTime !== undefined) {
    pickupTime = input.pickupTime === null || input.pickupTime === "" ? null : text(input.pickupTime, 50);
    if (pickupTime === null && input.pickupTime) return { ok: false, error: "pickupTime must be text of at most 50 characters." };
  }

  order.orderType = "takeaway";
  order.customer = { ...order.customer, name, pickupTime, address: null, unit: null, deliveryInstructions: null, addressConfirmed: false };
  updateTotals(order); // order type can change which promotions apply
  return { ok: true };
}

// Chooses delivery and stores { name?, phone?, address?, unit?, deliveryInstructions?, addressConfirmed? }.
// Only the fields sent are changed; nothing is ever filled in by guessing.
// Optional fields (unit, deliveryInstructions) can be cleared with null or "".
function setDelivery(order: Order, input: Record<string, unknown>): { ok: true } | { ok: false; error: string } {
  const c = order.customer;
  const required: ["name" | "address", number, string][] = [
    ["name", 80, "name must be text of 1 to 80 characters."],
    ["address", 300, "address must be text of 1 to 300 characters."],
  ];
  const next = { ...c };
  for (const [field, max, error] of required) {
    if (input[field] === undefined) continue;
    const value = cleanText(input[field], max);
    if (value === null) return { ok: false, error };
    next[field] = value;
  }

  if (input.phone !== undefined) {
    // Digits with optional +, spaces or dashes; 8 to 15 digits (Qatar mobiles have 8).
    const phone = typeof input.phone === "string" ? input.phone.trim() : "";
    const digits = phone.replace(/\D/g, "");
    if (!/^\+?[\d\s-]+$/.test(phone) || digits.length < 8 || digits.length > 15) {
      return { ok: false, error: "phone must be a valid mobile number, for example +974 5555 1234." };
    }
    next.phone = phone;
  }

  for (const [field, max] of [["unit", 50], ["deliveryInstructions", 200]] as const) {
    if (input[field] === undefined) continue;
    if (input[field] === null || input[field] === "") {
      next[field] = null;
      continue;
    }
    const value = cleanText(input[field], max);
    if (value === null) return { ok: false, error: `${field} must be text of at most ${max} characters.` };
    next[field] = value;
  }

  // Any change to the address resets its confirmation, so the new address is read back again.
  const addressChanged =
    next.address !== c.address || next.unit !== c.unit || next.deliveryInstructions !== c.deliveryInstructions;
  if (addressChanged) next.addressConfirmed = false;
  if (input.addressConfirmed !== undefined) {
    if (typeof input.addressConfirmed !== "boolean") return { ok: false, error: "addressConfirmed must be true or false." };
    if (input.addressConfirmed && !next.address) return { ok: false, error: "There is no address to confirm yet." };
    if (input.addressConfirmed && addressChanged) {
      return { ok: false, error: "The address changed. Read the new address back to the customer before confirming it." };
    }
    next.addressConfirmed = input.addressConfirmed;
  }

  order.orderType = "delivery";
  order.customer = { ...next, pickupTime: null };
  updateTotals(order); // order type can change which promotions apply
  return { ok: true };
}

// The delivery address as it is read back to the customer.
function fullAddress(order: Order): string {
  const { address, unit, deliveryInstructions } = order.customer;
  return [
    address ?? "(address needed)",
    unit ? `unit ${unit}` : "",
    deliveryInstructions ? `instructions: "${deliveryInstructions}"` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

// What is still needed before checkout, with one question for the customer.
function missingInfo(order: Order): { missing: string[]; question: string | null } {
  if (order.items.length === 0) return { missing: ["items"], question: "What would you like to order?" };
  if (!order.orderType) return { missing: ["orderType"], question: "Would you like delivery or pickup?" };
  if (order.orderType === "takeaway" && !order.customer.name) {
    return {
      missing: ["name"],
      question: order.customer.pickupTime
        ? "What name should we put the order under?"
        : "What name should we put the order under? You can also tell us a pickup time if you like.",
    };
  }
  if (order.orderType === "delivery") {
    const { name, phone, address } = order.customer;
    if (!name && !phone) return { missing: ["name", "phone"], question: "What name and mobile number should we use for the delivery?" };
    if (!name) return { missing: ["name"], question: "What name should we put the order under?" };
    if (!phone) return { missing: ["phone"], question: "What mobile number can the driver reach you on?" };
    if (!address) {
      return {
        missing: ["address"],
        question:
          "What is the full delivery address? Please include the apartment or unit number if there is one, and any delivery instructions.",
      };
    }
    if (!order.customer.addressConfirmed) {
      return {
        missing: ["addressConfirmation"],
        question: `Please check your delivery address: ${fullAddress(order)}. Is this correct, or would you like to change anything?`,
      };
    }
  }
  return { missing: [], question: null };
}

// Concise, customer-friendly order summary. All amounts come from the
// backend, so CafeBot never has to do its own maths.
function orderSummaryText(order: Order): string {
  if (order.items.length === 0) return "Your order is empty.";
  const lines = order.items.map((l) => {
    const note = l.notes ? `, note: "${l.notes}"` : "";
    return `- ${l.quantity} x ${l.name} (${l.option}${note}): ${currency} ${l.lineTotal.toFixed(2)}`;
  });
  const feeNote = order.orderType !== "takeaway" && order.totals.deliveryFee === null ? " (delivery fee not included yet)" : "";
  const pickup =
    order.orderType === "takeaway"
      ? [
          `Pickup for: ${order.customer.name ?? "(name needed)"}`,
          `Pickup time: ${order.customer.pickupTime ?? "not specified"} (the restaurant will confirm)`,
        ]
      : [];
  const c = order.customer;
  const delivery =
    order.orderType === "delivery"
      ? [
          `Delivery for: ${c.name ?? "(name needed)"}, ${c.phone ?? "(mobile number needed)"}`,
          `Address: ${fullAddress(order)} (${c.addressConfirmed ? "confirmed by customer" : "not confirmed yet"})`,
        ]
      : [];
  return [
    "Your order:",
    ...lines,
    `Subtotal: ${currency} ${order.totals.subtotal.toFixed(2)}`,
    ...(order.promotion ? [`Promotion: ${order.promotion.name} -${currency} ${order.totals.discount.toFixed(2)}`] : []),
    ...(order.totals.taxRatePercent ? [`Tax (${order.totals.taxRatePercent}%): ${currency} ${order.totals.tax.toFixed(2)}`] : []),
    ...(order.orderType === "delivery" && order.totals.deliveryFee !== null
      ? [`Delivery fee: ${currency} ${order.totals.deliveryFee.toFixed(2)}`]
      : []),
    `Total: ${currency} ${order.totals.total.toFixed(2)}${feeNote}`,
    ...pickup,
    ...delivery,
  ].join("\n");
}

// Complete structured summary shown before checkout. Every amount comes
// from updateTotals, and each line is checked against menu.json again, so a
// dish that became unavailable or changed price is flagged, never hidden.
function checkoutSummary(order: Order) {
  updateTotals(order); // recalculate so the summary is always current
  const issues: string[] = [];
  for (const line of order.items) {
    const item = menuItems.find((m) => m.id === line.itemId);
    const option = item?.options.find((o) => o.name === line.option);
    if (!item || !option) issues.push(`${line.name} (${line.option}) is no longer on the menu.`);
    else if (!item.available) issues.push(`${line.name} is not available right now.`);
    else if (option.price !== line.unitPrice) issues.push(`The price of ${line.name} (${line.option}) has changed.`);
  }

  const c = order.customer;
  const { missing, question } = missingInfo(order);
  return {
    // Changes whenever anything in the order changes, so a confirmation always
    // refers to exactly the summary the customer saw.
    summaryId: summaryId(order),
    readyForCheckout: missing.length === 0 && issues.length === 0,
    missing,
    question,
    issues,
    items: order.items.map(({ itemId, name, option, quantity, unitPrice, lineTotal, notes }) => ({
      itemId,
      name,
      option,
      quantity,
      unitPrice,
      lineTotal,
      notes: notes || null,
    })),
    fulfillment:
      order.orderType === "delivery"
        ? {
            type: "delivery" as const,
            name: c.name,
            phone: c.phone,
            address: c.address,
            unit: c.unit,
            deliveryInstructions: c.deliveryInstructions,
            addressConfirmed: c.addressConfirmed,
          }
        : order.orderType === "takeaway"
          ? { type: "pickup" as const, name: c.name, pickupTime: c.pickupTime }
          : null,
    promotion: order.promotion ? { ...order.promotion, discount: order.totals.discount } : null,
    totals: order.totals,
    // false while a delivery order has no configured delivery fee
    totalIsFinal: !(order.orderType === "delivery" && order.totals.deliveryFee === null),
    text: orderSummaryText(order),
  };
}

function summaryId(order: Order): string {
  const { items, orderType, customer, promotion, totals } = order;
  return createHash("sha256").update(JSON.stringify({ items, orderType, customer, promotion, totals })).digest("hex").slice(0, 16);
}

// ---------- Confirmation gate ----------
//
// The order is finalized only when the customer's own reply is a clear yes
// to the exact summary they reviewed. Anything else (ok, sure, maybe, a
// thumbs up, "yes but...", a question) does not count.

const CONFIRM_PHRASES = new Set([
  "yes",
  "yes please",
  "confirm",
  "confirmed",
  "i confirm",
  "yes confirm",
  "yes i confirm",
  "place the order",
  "place my order",
  "yes place the order",
  "yes place my order",
  "نعم",
  "نعم أكد",
  "أكد",
  "أكد الطلب",
  "أؤكد",
  "تأكيد",
  "نعم أكد الطلب",
]);

function isExplicitConfirmation(reply: string): boolean {
  const normalized = reply
    .toLowerCase()
    .replace(/[.!،,]/g, " ") // allow "Yes." or "Yes, place the order!"
    .replace(/\s+/g, " ")
    .trim();
  return CONFIRM_PHRASES.has(normalized);
}

type ConfirmResult = { ok: true } | { ok: false; status: number; error: string; question?: string };

// { summaryId, reply }: summaryId from GET /api/order/summary, reply is the
// customer's exact words after reviewing it.
function confirmOrder(order: Order, input: Record<string, unknown>): ConfirmResult {
  if (order.confirmation.customerConfirmed) return { ok: false, status: 409, error: "This order is already confirmed." };

  const summary = checkoutSummary(order);
  if (!summary.readyForCheckout) {
    return { ok: false, status: 409, error: "The order is not ready for checkout yet.", question: summary.question ?? undefined };
  }
  const reshow = "Please review the updated order summary before confirming.";
  if (order.confirmation.reviewedSummaryId !== summary.summaryId || input.summaryId !== summary.summaryId) {
    return { ok: false, status: 409, error: "The order changed or the final summary was not shown.", question: reshow };
  }
  if (typeof input.reply !== "string" || !isExplicitConfirmation(input.reply)) {
    return {
      ok: false,
      status: 409,
      error: "The reply is not a clear confirmation.",
      question: 'Shall I place this order? Please reply "yes" to confirm, or tell me what you would like to change.',
    };
  }

  // Save first. Only if saving works is the order marked confirmed, so a
  // draft can never end up stored or shown as a confirmed order.
  const confirmedAt = new Date().toISOString();
  const orderId = newOrderId(confirmedAt);
  try {
    saveOrder({
      orderId,
      createdAt: confirmedAt,
      status: "awaiting_restaurant",
      customerConfirmed: true,
      summaryId: summary.summaryId,
      items: summary.items,
      fulfillment: summary.fulfillment,
      promotion: summary.promotion,
      totals: summary.totals,
      totalIsFinal: summary.totalIsFinal,
    });
  } catch (err) {
    console.error("Could not save order:", err instanceof Error ? err.message : err);
    return { ok: false, status: 500, error: "Sorry, your order could not be placed. Please try again or contact the restaurant." };
  }

  order.orderId = orderId;
  order.confirmation.customerConfirmed = true;
  order.confirmation.confirmedAt = confirmedAt;
  order.status = "awaiting_restaurant";
  return { ok: true };
}

// ---------- Saving confirmed orders (data/orders.json) ----------
//
// Development storage only: a plain JSON array, not a database. Only
// confirmed orders are written. The file holds customer details, so do not
// commit it with real orders in it.

const ORDERS_FILE = config.ordersFile;

// For example CB-20261128-7F3A9C21: date plus a random part, unique per order.
function newOrderId(isoTime: string): string {
  return `CB-${isoTime.slice(0, 10).replace(/-/g, "")}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function saveOrder(record: { orderId: string; status: string; customerConfirmed: boolean } & Record<string, unknown>): void {
  if (!record.customerConfirmed || record.status !== "awaiting_restaurant") {
    throw new Error("Refusing to save an order that is not confirmed.");
  }
  const orders = readOrders();
  orders.push(record);
  writeOrders(orders);
}

function readOrders(): Record<string, unknown>[] {
  try {
    const parsed: unknown = JSON.parse(readFileSync(ORDERS_FILE, "utf8"));
    if (!Array.isArray(parsed)) throw new Error("data/orders.json must contain a JSON array.");
    return parsed;
  } catch (err) {
    // A missing file starts empty; a broken file is never overwritten.
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

function writeOrders(orders: unknown[]): void {
  // Write to a temporary file first, then swap it in, so a crash can't leave half a file.
  const tmp = `${ORDERS_FILE}.tmp`;
  mkdirSync(dirname(ORDERS_FILE), { recursive: true });
  writeFileSync(tmp, JSON.stringify(orders, null, 2) + "\n");
  renameSync(tmp, ORDERS_FILE);
}

// ---------- Staff dashboard ----------
//
// GET /staff shows the dashboard page. Its API needs the STAFF_PASSWORD from
// .env, sent as "Authorization: Bearer <password>". Customer data is only
// ever returned to staff.

// Order states staff can choose. Only staff move an order past "awaiting_restaurant".
const STAFF_STATUSES = [
  "awaiting_restaurant",
  "accepted",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
  "completed",
  "cancelled",
];

const staffPage = readFileSync(new URL("./staff.html", import.meta.url), "utf8");

function isStaff(req: IncomingMessage): boolean {
  const given = Buffer.from((req.headers.authorization ?? "").replace(/^Bearer /, ""));
  const expected = Buffer.from(config.staffPassword);
  return expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected);
}

// Handles /staff and /api/staff/orders. Returns false for any other path.
async function handleStaff(req: IncomingMessage, res: ServerResponse, url: URL): Promise<boolean> {
  if (url.pathname === "/staff") {
    res.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-frame-options": "DENY",
      "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'",
    });
    res.end(staffPage);
    return true;
  }
  if (url.pathname !== "/api/staff/orders") return false;

  res.setHeader("cache-control", "no-store");
  if (!config.staffPassword) {
    sendJson(res, 503, { error: "The staff dashboard is turned off. Set STAFF_PASSWORD in .env." });
    return true;
  }
  if (!isStaff(req)) {
    // Count failed attempts against the same per-visitor limit as the chat.
    if (isRateLimited(clientIp(req))) sendJson(res, 429, { error: "Too many attempts. Please wait." });
    else sendJson(res, 401, { error: "Wrong staff password." });
    return true;
  }

  try {
    // GET: all saved orders, newest first.
    if (req.method === "GET") {
      sendJson(res, 200, { orders: readOrders().reverse(), statuses: STAFF_STATUSES });
      return true;
    }
    // PATCH { orderId, status }: change an order's status.
    if (req.method === "PATCH") {
      const body: unknown = JSON.parse(await readBody(req));
      const { orderId, status } = (body ?? {}) as { orderId?: unknown; status?: unknown };
      if (typeof status !== "string" || !STAFF_STATUSES.includes(status)) {
        sendJson(res, 400, { error: `status must be one of: ${STAFF_STATUSES.join(", ")}.` });
        return true;
      }
      const orders = readOrders();
      const order = orders.find((o) => o.orderId === orderId);
      if (!order) {
        sendJson(res, 404, { error: "Order not found." });
        return true;
      }
      order.status = status;
      order.updatedAt = new Date().toISOString();
      writeOrders(orders);
      sendJson(res, 200, { order });
      return true;
    }
    sendJson(res, 405, { error: "Use GET or PATCH." });
  } catch (err) {
    console.error("Staff request failed:", err instanceof Error ? err.message : err);
    sendJson(res, 500, { error: "Could not read or update orders.json." });
  }
  return true;
}

// The same summary, given to the AI with every chat message of the session.
function orderSummary(order: Order): string {
  const { missing, question } = missingInfo(order);
  return [
    "## Current order (from the backend)",
    "",
    "When the customer asks about their order, tell them this summary. Use only these items and amounts. The order is not placed or accepted yet.",
    "",
    orderSummaryText(order),
    "",
    question
      ? `Still needed before checkout: ${missing.join(", ")}. Ask only for this, in one short question.` +
        (missing.includes("addressConfirmation")
          ? " Repeat the full address exactly as written above. Treat it as confirmed only after a clear yes; if the customer corrects anything, use their correction."
          : "")
      : order.confirmation.customerConfirmed
        ? `The customer confirmed this order (order number ${order.orderId}) and it was sent to the restaurant, which has not accepted it yet. Never say it is accepted or on its way.`
        : 'Nothing else is needed before checkout. Do not ask again for details already given. Show the customer this complete summary and ask "Shall I place this order?". It is placed only after a clear yes; treat anything unclear as not confirmed and ask again.',
  ].join("\n");
}

setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions) if (now - session.lastSeen > SESSION_TTL_MS) sessions.delete(id);
}, 60_000).unref();

// ---------- Basic rate limiting (in memory, per visitor IP) ----------

const visits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = visits.get(ip);
  if (!entry || now > entry.resetAt) {
    visits.set(ip, { count: 1, resetAt: now + config.rateLimitWindowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > config.rateLimitMax;
}

// Clear old entries every minute so memory does not grow.
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of visits) if (now > entry.resetAt) visits.delete(ip);
}, 60_000).unref();

// ---------- HTTP helpers ----------

// The visitor's IP for rate limiting. Behind a trusted proxy, the last
// address in X-Forwarded-For is the one the proxy itself added.
function clientIp(req: IncomingMessage): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (config.trustProxy && typeof forwarded === "string") {
    const last = forwarded.split(",").pop()?.trim();
    if (last) return last;
  }
  return req.socket.remoteAddress ?? "unknown";
}

function sendJson(res: ServerResponse, status: number, data: object): void {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("too_large"));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

// ---------- Server ----------

const server = createServer(async (req, res) => {
  // CORS: only the website set in ALLOWED_ORIGIN may call the API from a browser.
  const origin = req.headers.origin;
  if (origin && config.allowedOrigin && origin === config.allowedOrigin) {
    res.setHeader("access-control-allow-origin", origin);
    res.setHeader("vary", "origin");
    res.setHeader("access-control-allow-methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.setHeader("access-control-allow-headers", "content-type");
  }

  const url = new URL(req.url ?? "/", "http://localhost");
  // Health check for the hosting platform.
  if (url.pathname === "/api/health") return sendJson(res, 200, { ok: true });

  if (await handleStaff(req, res, url)) return;

  const routes = ["/api/chat", "/api/order", "/api/order/summary", "/api/order/items", "/api/order/pickup", "/api/order/delivery", "/api/order/confirm"];
  if (!routes.includes(url.pathname)) return sendJson(res, 404, { error: "Not found." });
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const ip = clientIp(req);
  if (isRateLimited(ip)) {
    return sendJson(res, 429, { error: "Too many messages. Please wait a moment and try again." });
  }

  // GET /api/order/summary?sessionId=... returns the structured pre-checkout summary.
  if (url.pathname === "/api/order/summary") {
    if (req.method !== "GET") return sendJson(res, 405, { error: "Use GET." });
    const session = getSession(url.searchParams.get("sessionId"));
    if (!session) return sendJson(res, 503, { error: FRIENDLY_ERROR });
    const summary = checkoutSummary(session.order);
    // Remember which summary was shown, so only that exact order can be confirmed.
    if (summary.readyForCheckout) session.order.confirmation.reviewedSummaryId = summary.summaryId;
    return sendJson(res, 200, { sessionId: session.sessionId, ...summary });
  }

  // GET /api/order?sessionId=... shows the current order.
  if (url.pathname === "/api/order") {
    if (req.method !== "GET") return sendJson(res, 405, { error: "Use GET." });
    const session = getSession(url.searchParams.get("sessionId"));
    if (!session) return sendJson(res, 503, { error: FRIENDLY_ERROR });
    return sendJson(res, 200, { ...session, summary: orderSummaryText(session.order), ...missingInfo(session.order) });
  }

  const isUpdate = url.pathname === "/api/order/items" && req.method === "PATCH";
  const isRemove = url.pathname === "/api/order/items" && req.method === "DELETE";
  if (req.method !== "POST" && !isUpdate && !isRemove) return sendJson(res, 405, { error: "Use POST." });

  let body: unknown;
  try {
    body = JSON.parse(await readBody(req));
  } catch (err) {
    const tooLarge = err instanceof Error && err.message === "too_large";
    return sendJson(res, tooLarge ? 413 : 400, { error: tooLarge ? "Request is too large." : "Invalid JSON." });
  }
  if (typeof body !== "object" || body === null) return sendJson(res, 400, { error: "Request body must be a JSON object." });
  const fields = body as Record<string, unknown>;

  // POST /api/order/confirm { sessionId, summaryId, reply } is the only way to finalize an order.
  if (url.pathname === "/api/order/confirm") {
    const session = typeof fields.sessionId === "string" ? sessions.get(fields.sessionId) : undefined;
    if (!session) return sendJson(res, 404, { error: "Order not found. Please start again." });
    session.lastSeen = Date.now();
    const result = confirmOrder(session.order, fields);
    if (!result.ok) {
      return sendJson(res, result.status, { confirmed: false, error: result.error, question: result.question ?? null });
    }
    return sendJson(res, 200, {
      confirmed: true,
      orderId: session.order.orderId,
      sessionId: fields.sessionId,
      order: session.order,
      summary: orderSummaryText(session.order),
      message: `Thank you! I'm sending your order to the restaurant. Your order number is ${session.order.orderId}. The restaurant will confirm it shortly.`,
    });
  }

  // A confirmed order is locked: no more changes.
  const existing = typeof fields.sessionId === "string" ? sessions.get(fields.sessionId) : undefined;
  if (existing?.order.confirmation.customerConfirmed && url.pathname !== "/api/chat") {
    return sendJson(res, 409, { error: "This order is already confirmed and can't be changed. Please contact the restaurant." });
  }

  // POST /api/order/items adds one menu item: { sessionId?, itemId, option?, quantity?, notes? }
  // POST /api/order/pickup chooses pickup and stores { sessionId, name?, pickupTime? }
  // POST /api/order/delivery chooses delivery and stores
  // { sessionId, name?, phone?, address?, unit?, deliveryInstructions? }
  if (url.pathname === "/api/order/pickup" || url.pathname === "/api/order/delivery") {
    const session = getSession(fields.sessionId);
    if (!session) return sendJson(res, 503, { error: FRIENDLY_ERROR });
    const set = url.pathname === "/api/order/pickup" ? setPickup : setDelivery;
    const result = set(session.order, fields);
    if (!result.ok) return sendJson(res, 400, { sessionId: session.sessionId, error: result.error });
    return sendJson(res, 200, { ...session, summary: orderSummaryText(session.order), ...missingInfo(session.order) });
  }

  if (url.pathname === "/api/order/items") {
    const session = getSession(fields.sessionId);
    if (!session) return sendJson(res, 503, { error: FRIENDLY_ERROR });
    // DELETE removes a line or lowers its quantity: { sessionId, index, quantity? }
    if (isRemove) {
      const result = removeItem(session.order, fields);
      if (result.ok) return sendJson(res, 200, { ...session, summary: orderSummaryText(session.order), removed: result.removed });
      return sendJson(res, result.status, { sessionId: session.sessionId, error: result.error });
    }
    // PATCH changes an existing line: { sessionId, index, quantity?, option?, notes? }
    if (isUpdate) {
      const result = updateItem(session.order, fields);
      if (result.ok) return sendJson(res, 200, { ...session, summary: orderSummaryText(session.order), updated: result.line });
      return sendJson(res, result.status, { sessionId: session.sessionId, error: result.error });
    }
    const result = addItem(session.order, fields);
    if (result.ok) return sendJson(res, 200, { ...session, summary: orderSummaryText(session.order), added: result.line });
    if ("needsOption" in result) {
      const { question, options } = result;
      return sendJson(res, 200, { ...session, summary: orderSummaryText(session.order), needsOption: true, question, options });
    }
    return sendJson(res, result.status, { sessionId: session.sessionId, error: result.error });
  }

  // POST /api/chat
  const input = validateBody(body);
  if (typeof input === "string") return sendJson(res, 400, { error: input });

  if (!config.provider || !config.apiKey || !config.model) {
    console.error("CafeBot is not configured: set AI_PROVIDER, AI_API_KEY and AI_MODEL in .env");
    return sendJson(res, 503, { error: FRIENDLY_ERROR });
  }

  // If the chat has an order session, the AI sees the current order.
  const session = typeof fields.sessionId === "string" ? sessions.get(fields.sessionId) : undefined;

  try {
    const reply = await askAI(
      [...input.history, { role: "user", content: input.message }],
      session ? orderSummary(session.order) : "",
    );
    if (!reply) throw new Error("AI provider returned an empty reply");
    return sendJson(res, 200, { reply });
  } catch (err) {
    // Log only the error, never the customer's message or details.
    console.error("Chat request failed:", err instanceof Error ? err.message : err);
    return sendJson(res, 502, { error: FRIENDLY_ERROR });
  }
});

server.listen(config.port, () => {
  console.log(`CafeBot backend listening on http://localhost:${config.port} (API under /api, staff dashboard at /staff)`);
});
