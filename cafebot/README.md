# CafeBot

CafeBot is the chat assistant for Century Restaurant (Doha, Qatar). It answers customer questions about the menu, takes pickup and delivery orders, and saves confirmed orders for staff.

**Status:** the backend (`backend/`) works: chat, menu, promotions, order flow, confirmation, saved orders and the staff dashboard. The customer chat window (`frontend/`) isn't built yet. The menu and promotions are still **sample data**, so in production CafeBot shows no menu until the real data is added. Full API details are in `backend/README.md`.

## Folder layout

```
cafebot/
├── README.md          This file
├── CLAUDE.md          Rules for Claude when working on CafeBot
├── .env.example       Template for environment variables (copy to .env)
├── prompts/           Instructions that tell the bot how to behave
├── data/              Verified restaurant facts the bot is allowed to use
├── frontend/          The chat window customers will see
└── backend/           The server that talks to the AI model
```

Each folder has its own short README explaining what goes in it.

## Run locally

Needs Node.js 22.18 or newer. The backend has no packages to install.

1. Copy `.env.example` to `.env` (in this folder) and fill in at least `AI_PROVIDER`, `AI_API_KEY` and `AI_MODEL`. Never commit `.env`. It is already in `.gitignore`.
2. `cd backend && npm start`. The server runs on http://localhost:3001.
3. Test: `curl -X POST http://localhost:3001/api/chat -H "content-type: application/json" -d '{"message":"Hi"}'`
4. Staff dashboard: set `STAFF_PASSWORD` in `.env` and open http://localhost:3001/staff.

## Settings (.env)

| Setting | Required | Notes |
|---|---|---|
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL` | Yes | `anthropic` or `openai` (or an OpenAI-compatible API through `AI_API_BASE_URL`). Use a small, low-cost model. |
| `NODE_ENV` | On the live server | Set to `production`. Sample menu and promotions are then never shown. |
| `ALLOWED_ORIGIN` | On the live server | The website address allowed to call the API, for example `https://your-domain.com`. |
| `STAFF_PASSWORD` | To use `/staff` | Long and unique. Empty turns the dashboard off. |
| `PORT` | No | Default 3001. |
| `AI_MAX_TOKENS`, `AI_TEMPERATURE`, `AI_HISTORY_LIMIT`, `AI_TIMEOUT_MS`, `RATE_LIMIT_MAX_REQUESTS`, `RATE_LIMIT_WINDOW_SECONDS` | No | Defaults: 400, provider default, 6, 20000, 20, 60. |
| `DELIVERY_FEE`, `TAX_RATE_PERCENT`, `WHATSAPP_NUMBER` | No | Leave empty until the restaurant confirms the real values. |

## Before going live

1. Replace `data/menu.json` and `data/promotions.json` with the verified menu and offers, and set `"isSample": false`.
2. Confirm and fill in `DELIVERY_FEE`, `TAX_RATE_PERCENT` and `WHATSAPP_NUMBER`, plus the restaurant facts in `prompts/system-prompt.md` (address, hours, phone, payment methods).
3. Set `NODE_ENV=production`, `ALLOWED_ORIGIN` and a strong `STAFF_PASSWORD`. Set a monthly spending limit with the AI provider.
4. Get the owner's approval before deploying. Nothing deploys automatically.

## Deployment

The backend is one long-running Node.js process (`npm start` in `backend/`). It keeps chat sessions and rate limits in memory, and writes confirmed orders to `data/orders.json`. So:

- Host it on a server or service with a **persistent disk** and **one instance**, such as a small VPS, Render or Railway with a volume. Serverless hosting (for example Vercel functions) would lose orders and sessions.
- Put it behind **HTTPS** (for example a reverse proxy like Caddy or Nginx), because the staff password and customer details are sent to it.
- Back up `data/orders.json`, and never commit it. It holds customer names, phones and addresses and is in `.gitignore`.
- Sessions are lost on restart, so customers part-way through an order start again. Confirmed orders are kept.
- For real traffic, move orders to a database (Supabase is planned for the website).

The main website (Next.js) deploys separately. See the root `README.md`.

## Keeping costs low

- Use a small, inexpensive AI model for everyday questions.
- Keep prompts and data files short, because every word sent to the model costs money.
- Set a monthly spending limit in your AI provider's dashboard.
- Answer common questions (hours, location) from `data/` before calling the model.

## Rules

- Only use verified restaurant information. Do not invent menu items, prices, hours or policies.
- Never put real API keys in any file that is committed to Git.
