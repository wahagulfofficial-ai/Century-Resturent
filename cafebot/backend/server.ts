// CafeBot backend: one endpoint, POST /api/chat.
//
// Receives { message, history } from the chat widget, sends it to the AI
// provider set in ../.env together with the system prompt, and returns
// { reply }. No ordering tools, no database, no login yet.
//
// Run with: npm start (inside cafebot/backend). Needs Node.js 22.18 or newer.

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFileSync } from "node:fs";

// ---------- Settings (all from .env, never hardcoded) ----------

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
  const values: Record<string, string> = { WHATSAPP_NUMBER: config.whatsappNumber };
  const prompt = raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\{\{([A-Z_]+)\}\}/g, (_, key: string) => values[key] ?? "")
    .trim();
  return `${prompt}\n\n${loadMenu()}`;
}

// ---------- Menu (from data/menu.json) ----------

type MenuItem = {
  name: string;
  category: string;
  description?: string;
  options: { name: string; price: number }[];
  allergens?: string[];
  available: boolean;
};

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
      typeof item?.name === "string" &&
      Array.isArray(item.options) &&
      item.options.length > 0 &&
      item.options.every((o) => typeof o?.name === "string" && typeof o.price === "number"),
  );
  if (items.length === 0) return NO_MENU;

  const currency = menu.currency || "QAR";
  const lines = items.map((item) => {
    const prices = item.options.map((o) => `${o.name} ${currency} ${o.price.toFixed(2)}`).join(", ");
    const allergens = item.allergens?.length ? ` Allergens: ${item.allergens.join(", ")}.` : "";
    const status = item.available ? "" : " [NOT AVAILABLE TODAY]";
    return `- ${item.name} (${item.category}): ${prices}.${status} ${item.description ?? ""}${allergens}`.trim();
  });

  return [
    "## Menu (the only menu you may use)",
    "",
    "These are the only dishes and prices. Never mention any dish, size, extra or price that is not listed here. If a customer asks for something not on this list, say it is not on the menu.",
    "",
    ...lines,
  ].join("\n");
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

async function askAI(messages: ChatMessage[]): Promise<string> {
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
      body: JSON.stringify({ model: config.model, max_tokens: config.maxTokens, system: systemPrompt, messages }),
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
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });
    if (!res.ok) throw new Error(`AI provider returned HTTP ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return (data.choices?.[0]?.message?.content ?? "").trim();
  }

  throw new Error(`Unsupported AI_PROVIDER "${config.provider}"`);
}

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
    res.setHeader("access-control-allow-methods", "POST, OPTIONS");
    res.setHeader("access-control-allow-headers", "content-type");
  }

  const path = (req.url ?? "").split("?")[0];
  if (path !== "/api/chat") return sendJson(res, 404, { error: "Not found." });
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }
  if (req.method !== "POST") return sendJson(res, 405, { error: "Use POST." });

  const ip = req.socket.remoteAddress ?? "unknown";
  if (isRateLimited(ip)) {
    return sendJson(res, 429, { error: "Too many messages. Please wait a moment and try again." });
  }

  let body: unknown;
  try {
    body = JSON.parse(await readBody(req));
  } catch (err) {
    const tooLarge = err instanceof Error && err.message === "too_large";
    return sendJson(res, tooLarge ? 413 : 400, { error: tooLarge ? "Request is too large." : "Invalid JSON." });
  }

  const input = validateBody(body);
  if (typeof input === "string") return sendJson(res, 400, { error: input });

  if (!config.provider || !config.apiKey || !config.model) {
    console.error("CafeBot is not configured: set AI_PROVIDER, AI_API_KEY and AI_MODEL in .env");
    return sendJson(res, 503, { error: FRIENDLY_ERROR });
  }

  try {
    const reply = await askAI([...input.history, { role: "user", content: input.message }]);
    if (!reply) throw new Error("AI provider returned an empty reply");
    return sendJson(res, 200, { reply });
  } catch (err) {
    // Log only the error, never the customer's message or details.
    console.error("Chat request failed:", err instanceof Error ? err.message : err);
    return sendJson(res, 502, { error: FRIENDLY_ERROR });
  }
});

server.listen(config.port, () => {
  console.log(`CafeBot backend listening on http://localhost:${config.port}/api/chat`);
});
