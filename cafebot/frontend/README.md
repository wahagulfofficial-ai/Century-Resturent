# frontend/

The chat window customers will see on the website.

**Status:** chat UI only, with mock messages. It is not connected to an AI model, database or login yet.

## Files

- `CafeBotChat.tsx` – the chat window (React + TypeScript): header, message area, customer/bot bubbles, text input and send button.
- `cafebot-chat.css` – plain CSS styles using the Century brand colours. Full screen on phones, a card on larger screens.
- `mockMessages.ts` – the demo conversation and the fixed demo reply.

## How it behaves now

- Shows a short demo conversation.
- When a customer sends a message, it appears on the right and the bot answers with a fixed demo reply after a short "typing" delay.
- Nothing leaves the browser. No restaurant facts are shown, because real answers must come from verified data in `../data/`.

## Using it in the website (later)

```tsx
import CafeBotChat from "../../cafebot/frontend/CafeBotChat";

<CafeBotChat />
```

When the backend is ready, replace the `setTimeout` mock reply in `CafeBotChat.tsx` with a call to the backend chat endpoint.
