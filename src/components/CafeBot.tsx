"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, SendHorizontal, X } from "lucide-react";
import { FormEvent, useCallback, useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/data/sample-menu";
import { useCart } from "@/lib/cart";
import { getDict } from "@/lib/i18n";

/**
 * CafeBot chat widget. Talks to the CafeBot backend (cafebot/backend) at
 * NEXT_PUBLIC_CAFEBOT_API_URL. If that is not set, or the backend can't be
 * reached, it shows a friendly "coming soon" panel instead of a broken chat.
 * No secrets live here: the AI key stays on the backend.
 */
const API_URL = (process.env.NEXT_PUBLIC_CAFEBOT_API_URL ?? "").replace(/\/+$/, "");
const MAX_LENGTH = 1000; // same limit as the backend
const HISTORY_SENT = 12; // the backend trims further (AI_HISTORY_LIMIT)

type Message = { id: string; role: "user" | "assistant"; content: string; error?: boolean };
type Status = "idle" | "checking" | "ready" | "unavailable";

export function CafeBot({ locale, cartBar = true }: { locale: Locale; cartBar?: boolean }) {
  const d = getDict(locale).bot;
  const { count, open: cartOpen } = useCart();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const inputId = useId();

  // Is the backend reachable? Checked when the chat is opened.
  const checkBackend = useCallback(async () => {
    if (!API_URL) return setStatus("unavailable");
    setStatus("checking");
    try {
      const res = await fetch(`${API_URL}/api/health`, { signal: AbortSignal.timeout(6000) });
      setStatus(res.ok ? "ready" : "unavailable");
    } catch {
      setStatus("unavailable");
    }
  }, []);

  function openChat() {
    setOpen(true);
    // Check (or re-check) the backend each time the chat opens until it works.
    if (status !== "ready" && status !== "checking") void checkBackend();
  }

  // Close with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Keep the newest message in view (scroll the list only, never the page).
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    if (open && status === "ready") inputRef.current?.focus();
  }, [open, status]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    // Earlier turns, without failed attempts, sent as conversation history.
    const history = messages
      .filter((m) => !m.error)
      .slice(-HISTORY_SENT)
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, { id: `u${Date.now()}`, role: "user", content: text }]);
    setDraft("");
    setSending(true);
    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: text, history }),
        signal: AbortSignal.timeout(30000),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      const reply = res.ok && data.reply ? data.reply : null;
      setMessages((prev) => [
        ...prev,
        reply
          ? { id: `a${Date.now()}`, role: "assistant", content: reply }
          : { id: `e${Date.now()}`, role: "assistant", content: data.error || d.error, error: true },
      ]);
    } catch {
      setMessages((prev) => [...prev, { id: `e${Date.now()}`, role: "assistant", content: d.error, error: true }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  // Lift the button above the mobile "View cart" bar when it is showing.
  const cartBarVisible = cartBar && count > 0 && !cartOpen;

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="cafebot-button"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            onClick={openChat}
            aria-label={d.open}
            className={`fixed end-4 z-40 flex h-14 items-center gap-2 rounded-full bg-century-red px-4 text-white shadow-lift transition-[bottom] hover:bg-century-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-century-gold md:bottom-6 md:end-6 ${
              cartBarVisible ? "bottom-24" : "bottom-[max(1rem,env(safe-area-inset-bottom))]"
            }`}
          >
            <MessageCircle size={22} />
            <span className="hidden font-semibold sm:inline">{d.title}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            key="cafebot-panel"
            role="dialog"
            aria-label={d.title}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed inset-x-0 bottom-0 z-50 flex h-[min(640px,calc(100dvh-4rem))] flex-col overflow-hidden rounded-t-3xl bg-century-cream shadow-lift sm:inset-x-auto sm:bottom-6 sm:end-6 sm:h-[min(600px,calc(100dvh-3rem))] sm:w-[380px] sm:rounded-3xl"
          >
            <header className="flex items-center gap-3 bg-century-charcoal px-4 py-3 text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-century-red" aria-hidden="true">
                <Bot size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-semibold leading-tight">{d.title}</h2>
                <p className="truncate text-xs text-white/70">{d.subtitle}</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label={d.close} className="rounded-full p-2 hover:bg-white/10">
                <X size={20} />
              </button>
            </header>

            {status === "ready" ? (
              <>
                <div ref={listRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4">
                  <Bubble role="assistant">{d.greeting}</Bubble>
                  {messages.map((m) => (
                    <Bubble key={m.id} role={m.role} error={m.error}>
                      {m.content}
                    </Bubble>
                  ))}
                  {sending && (
                    <div className="flex">
                      <div className="flex gap-1 rounded-2xl rounded-es-md bg-white px-4 py-3 shadow-card">
                        <span className="sr-only">{d.typing}</span>
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            aria-hidden="true"
                            className="h-2 w-2 animate-bounce rounded-full bg-century-ink/40"
                            style={{ animationDelay: `${i * 0.15}s` }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <form onSubmit={send} className="border-t border-century-charcoal/10 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                  <div className="flex items-end gap-2">
                    <label htmlFor={inputId} className="sr-only">
                      {d.placeholder}
                    </label>
                    <textarea
                      id={inputId}
                      ref={inputRef}
                      rows={1}
                      value={draft}
                      maxLength={MAX_LENGTH}
                      placeholder={d.placeholder}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) void send(e);
                      }}
                      className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-century-charcoal/15 bg-century-cream px-4 py-2.5 text-base outline-none focus:border-century-red"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim() || sending}
                      aria-label={d.send}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-century-red text-white transition disabled:opacity-40"
                    >
                      <SendHorizontal size={20} className="rtl:-scale-x-100" />
                    </button>
                  </div>
                  <p className="mt-2 text-center text-[11px] text-century-ink/50">{d.disclaimer}</p>
                </form>
              </>
            ) : status === "unavailable" ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-century-sand text-century-red">
                  <Bot size={36} strokeWidth={1.5} />
                </span>
                <h3 className="font-display text-xl font-semibold">{d.soonTitle}</h3>
                <p className="text-century-ink/70">{d.soonBody}</p>
                <Link
                  href={`/${locale}/menu`}
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-century-red px-6 py-3 font-semibold text-white"
                >
                  {d.soonCta}
                </Link>
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-century-ink/60" role="status">
                {d.checking}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

/** One chat bubble. Text is shown as plain text, never as HTML. */
function Bubble({ role, error, children }: { role: Message["role"]; error?: boolean; children: string }) {
  const mine = role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : ""}`}>
      <p
        dir="auto"
        className={`max-w-[85%] whitespace-pre-line break-words rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed shadow-card ${
          mine
            ? "rounded-ee-md bg-century-red text-white"
            : error
              ? "rounded-es-md bg-century-red-soft text-century-red-dark"
              : "rounded-es-md bg-white text-century-ink"
        }`}
      >
        {children.replace(/\*\*(.+?)\*\*/g, "$1")}
      </p>
    </div>
  );
}
