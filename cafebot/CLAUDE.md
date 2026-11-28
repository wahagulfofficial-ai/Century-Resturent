# CLAUDE.md – CafeBot

Instructions for Claude when working in the `cafebot/` folder.

## Project purpose

CafeBot is a chat assistant for Century Restaurant in Doha, Qatar. It answers customer questions about the menu, prices (QAR), opening hours, location and ordering, and can hand customers over to WhatsApp ordering. It must be simple, cheap to run and easy for a beginner to maintain.

## Simple architecture

```
Customer ──> frontend/ (chat widget on the website)
                 │  sends message
                 ▼
             backend/ (small API server)
                 │  reads prompts/ + data/
                 │  calls the AI model with AI_API_KEY from .env
                 ▼
             reply back to the chat widget
```

- `prompts/` – the bot's instructions (system prompt).
- `data/` – verified restaurant facts (menu, hours, contact, FAQ).
- `frontend/` – chat UI only. Never holds secrets.
- `backend/` – the only place that talks to the AI provider.
- `.env` – secrets and settings. Template is `.env.example`.

## Scope rule

**Modify only the files needed for the current task.** Do not refactor, rename, reformat or "clean up" unrelated files. Do not touch files outside `cafebot/` unless the task explicitly asks for it. If a change elsewhere seems necessary, ask first.

## Coding rules

- Keep it beginner-friendly: small files, clear names, short comments where logic is not obvious.
- Prefer the fewest dependencies possible. Ask before adding a new package.
- Match the main website's stack (TypeScript) unless told otherwise.
- Validate all user input on the backend and handle errors with a friendly message.
- Test every change you make before saying it is done, and report honestly if something fails.
- Never delete working functionality unless the task asks for it.

## Restaurant data rules

- Use only verified Century Restaurant information from `data/`.
- Never invent menu items, prices, ingredients, hours, phone numbers, delivery fees or policies.
- If information is missing, the bot must say it is not sure and point the customer to the restaurant.
- The bot must never claim an order is accepted; only the restaurant can confirm an order.

## Security rules

- Never put real API keys, passwords or tokens in code or in any committed file. Use `.env` (already git-ignored) and keep `.env.example` with empty values only.
- API keys are used by `backend/` only and must never reach the browser.
- Do not log or store customer personal data (names, phones, addresses) unless a task requires it, and never expose it.
- Add basic rate limiting to the chat endpoint so the AI key cannot be abused.
- Do not deploy anything to the live website without the owner's approval.

## Token-saving rules

For the bot at runtime:
- Use a small, low-cost model by default.
- Keep the system prompt short and send only the data relevant to the question.
- Limit conversation history sent to the model (for example, the last few messages).
- Set a maximum reply length.
- Answer simple fixed questions (hours, location) from `data/` without calling the model when possible.

For Claude while developing:
- Read only the files needed for the task; do not scan the whole repository.
- Keep replies and explanations short.
- Make small, focused changes instead of rewriting whole files.
- Do not re-run passing checks when nothing has changed.
