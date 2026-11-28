// Mock data for the CafeBot chat UI. No AI, database or network is used.
// These messages contain no restaurant facts on purpose: real answers
// must come from verified data in ../data/ once the backend exists.

export type ChatRole = "customer" | "bot";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  time: string; // display time, e.g. "12:30"
}

export const initialMessages: ChatMessage[] = [
  {
    id: "m1",
    role: "bot",
    text: "Hello! I'm CafeBot, the Century Restaurant assistant. How can I help you today?",
    time: "12:30",
  },
  {
    id: "m2",
    role: "customer",
    text: "Hi! Can I see the menu?",
    time: "12:31",
  },
  {
    id: "m3",
    role: "bot",
    text: "This is a demo chat, so I can't share real menu details yet. Soon I'll be able to help with the menu, opening hours and ordering.",
    time: "12:31",
  },
];

// The fixed reply used for every new customer message in this demo.
export const MOCK_REPLY =
  "Thanks for your message! This is a demo, so I'm not connected yet. Please contact Century Restaurant directly for now.";
