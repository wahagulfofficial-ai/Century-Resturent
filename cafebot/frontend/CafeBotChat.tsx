"use client";

// CafeBot chat window (UI only). Uses mock messages; nothing is sent anywhere.
import { FormEvent, useEffect, useRef, useState } from "react";
import { ChatMessage, initialMessages, MOCK_REPLY } from "./mockMessages";
import "./cafebot-chat.css";

const MAX_LENGTH = 500;

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

export default function CafeBotChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing]);

  // Clear the pending mock reply if the component unmounts.
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || typing) return;

    setMessages((prev) => [
      ...prev,
      { id: `c${Date.now()}`, role: "customer", text, time: nowTime() },
    ]);
    setDraft("");
    setTyping(true);

    // Simulate a short bot delay, then add the fixed mock reply.
    timer.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `b${Date.now()}`, role: "bot", text: MOCK_REPLY, time: nowTime() },
      ]);
      setTyping(false);
    }, 700);
  }

  return (
    <section className="cb-chat" aria-label="CafeBot chat">
      <header className="cb-header">
        <div className="cb-avatar" aria-hidden="true">C</div>
        <div>
          <h2 className="cb-title">CafeBot</h2>
          <p className="cb-subtitle">Century Restaurant assistant · Demo</p>
        </div>
      </header>

      <div className="cb-messages" role="log" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={`cb-row cb-row--${m.role}`}>
            <div className={`cb-bubble cb-bubble--${m.role}`}>
              <p>{m.text}</p>
              <span className="cb-time">{m.time}</span>
            </div>
          </div>
        ))}
        {typing && (
          <div className="cb-row cb-row--bot">
            <div className="cb-bubble cb-bubble--bot cb-typing" aria-label="CafeBot is typing">
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="cb-input" onSubmit={handleSend}>
        <label htmlFor="cb-text" className="cb-sr-only">Type your message</label>
        <input
          id="cb-text"
          type="text"
          value={draft}
          maxLength={MAX_LENGTH}
          autoComplete="off"
          placeholder="Type your message…"
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" disabled={!draft.trim() || typing} aria-label="Send message">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" fill="currentColor" />
          </svg>
        </button>
      </form>
    </section>
  );
}
