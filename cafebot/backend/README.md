# backend/

The small server that receives chat messages and calls the AI model. API keys are read from `../.env` and never reach the browser.

## Endpoint

`POST /api/chat`

Request:

```json
{
  "message": "Do you deliver to West Bay?",
  "history": [
    { "role": "user", "content": "Hi" },
    { "role": "assistant", "content": "Welcome to Century Restaurant! How can I help you today?" }
  ]
}
```

- `message`: required text, up to 1000 characters.
- `history`: optional list of earlier messages (`user` or `assistant`), up to 50 items. Only the last `AI_HISTORY_LIMIT` (default 6) are sent to the model.

Success (200): `{ "reply": "..." }`

Errors return `{ "error": "..." }` with status 400 (bad input), 413 (too large), 429 (rate limited), 503 (AI not configured) or 502 (AI provider failed). Customer messages are never logged.

No ordering tools, database or login yet.

## Run locally

Needs Node.js 22.18 or newer. No packages to install.

1. Copy `../.env.example` to `../.env` and set `AI_PROVIDER` (`anthropic` or `openai`), `AI_API_KEY` and `AI_MODEL` (use a small, low-cost model).
2. `npm start` (in this folder).
3. Test: `curl -X POST http://localhost:3001/api/chat -H "content-type: application/json" -d '{"message":"Hi"}'`

Optional settings (defaults in brackets): `AI_API_BASE_URL`, `AI_MAX_TOKENS` [400], `AI_TEMPERATURE` (OpenAI only; current Claude models reject it), `AI_HISTORY_LIMIT` [6], `AI_TIMEOUT_MS` [20000], `RATE_LIMIT_MAX_REQUESTS` [20], `RATE_LIMIT_WINDOW_SECONDS` [60], `ALLOWED_ORIGIN` (website allowed to call the API from a browser), `WHATSAPP_NUMBER`.

The system prompt comes from `../prompts/system-prompt.md`. The menu comes from `../data/menu.json` and is added to the prompt as the only menu the bot may use, so it never invents dishes or prices. Items without a valid name and price are skipped. While `menu.json` has `"isSample": true`, the menu is used only in development. With `NODE_ENV=production` the bot gets no menu and sends customers to the restaurant instead. Restart the backend after editing either file.

 Restaurant facts without verified data stay empty, so the bot says it doesn't have that information.
