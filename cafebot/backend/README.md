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

Optional: send `sessionId` (from the order endpoints below) and the AI also sees the current order, so it can describe it without doing its own maths.

No ordering tools, database or login yet.

## Order (session-based, no database)

Each chat session has one order, kept in server memory. It is lost when the server restarts or after 2 hours idle. Prices always come from `../data/menu.json`. A price sent by the browser is ignored.

The order tracks `items` (item, option, quantity, notes, price), `orderType`, `customer`, `promotion`, `totals`, `confirmation` and `status`. For now you can add, change and remove items. Checkout comes later. Status stays `draft`. Only the restaurant can accept an order.

`GET /api/order?sessionId=...` returns `{ sessionId, order, summary, missing, question }`. If the id is missing or unknown, it starts a new session.

`POST /api/order/items` adds one menu item:

```json
{ "sessionId": "...", "itemId": "bev-001", "option": "Large", "quantity": 2, "notes": "less sugar" }
```

- `itemId`: the menu id (or the exact item name). Unknown items return 404, and unavailable items return 409.
- `option`: required when the item has more than one option. If it is missing, the reply is `{ "needsOption": true, "question": "Which option would you like for Karak Tea: Small (QAR 3.00) or Large (QAR 5.00)?", "options": [...] }` and nothing is added.
- `quantity`: 1 to 20 (default 1). `notes`: optional, up to 200 characters.
- Success returns `{ sessionId, order, summary, added }`. Adding the same item, option and notes again raises the quantity.

## Run locally

Needs Node.js 22.18 or newer. No packages to install.

1. Copy `../.env.example` to `../.env` and set `AI_PROVIDER` (`anthropic` or `openai`), `AI_API_KEY` and `AI_MODEL` (use a small, low-cost model).
2. `npm start` (in this folder).
3. Test: `curl -X POST http://localhost:3001/api/chat -H "content-type: application/json" -d '{"message":"Hi"}'`

Optional settings (defaults in brackets): `AI_API_BASE_URL`, `AI_MAX_TOKENS` [400], `AI_TEMPERATURE` (OpenAI only; current Claude models reject it), `AI_HISTORY_LIMIT` [6], `AI_TIMEOUT_MS` [20000], `RATE_LIMIT_MAX_REQUESTS` [20], `RATE_LIMIT_WINDOW_SECONDS` [60], `ALLOWED_ORIGIN` (website allowed to call the API from a browser), `WHATSAPP_NUMBER`, `DELIVERY_FEE`, `TAX_RATE_PERCENT` (see Totals), `STAFF_PASSWORD` (see Staff dashboard).

The system prompt comes from `../prompts/system-prompt.md`. The menu comes from `../data/menu.json` and is added to the prompt as the only menu the bot may use, so it never invents dishes or prices. Items without a valid name and price are skipped. While `menu.json` has `"isSample": true`, the menu is used only in development. With `NODE_ENV=production` the bot gets no menu and sends customers to the restaurant instead. Restart the backend after editing either file.

 Restaurant facts without verified data stay empty, so the bot says it doesn't have that information.

`PATCH /api/order/items` changes an existing line:

```json
{ "sessionId": "...", "index": 0, "quantity": 3, "option": "Small", "notes": "extra hot" }
```

- `index`: the line's position in `order.items`, starting at 0.
- Send any of `quantity` (1 to 20), `option` (a size from `menu.json`) or `notes`. The price is read again from `menu.json`.
- `menu.json` has no extras, so `notes` is the only customization for now.
- If the change makes the line match another one, the two lines are combined.

`DELETE /api/order/items` removes a line or lowers its quantity:

```json
{ "sessionId": "...", "index": 0, "quantity": 1 }
```

- Without `quantity`, the whole line is removed. With `quantity`, that many are taken off, and the line is removed when none are left.
- This works even if the item is no longer on the menu.
- Success returns `{ sessionId, order, removed }`. `removed` is the removed line, or `null` when only the quantity went down.

### Order summary

Every order response includes `summary`, a short text CafeBot can show the customer:

```
Your order:
- 2 x Karak Tea (Large, note: "extra hot"): QAR 10.00
- 1 x Mango Lassi (Regular): QAR 12.00
Subtotal: QAR 22.00 (delivery fee not included yet)
```

The same summary goes to the AI with each chat message that has a `sessionId`. When the customer asks about their order, CafeBot uses it instead of its own maths.

## Promotions

Active promotions from `../data/promotions.json` go into the system prompt (`{{ACTIVE_PROMOTIONS}}`). Inactive ones are never shown. After every order change, the backend applies the single best promotion whose rules are all met. Promotions are never combined, and the discount is worked out in code from `menu.json` prices, never by the AI.

- Checked: required categories, required items, minimum subtotal and order type. Before the customer picks an order type, only promotions valid for both delivery and takeaway apply.
- `percent_off` and `fixed_price` (combo) are calculated. Other types, such as `free_item`, are not applied automatically yet.
- Promotions with a `timeWindow` (for example "Breakfast hours only") are not applied automatically, because the backend doesn't know the opening hours yet. CafeBot can mention them, but the restaurant has to confirm.
- As with the menu, sample promotions are not used when `NODE_ENV=production`.

## Pickup

`POST /api/order/pickup` chooses pickup and stores the customer's details. Pickup is saved as `orderType: "takeaway"`, which matches `promotions.json`.

```json
{ "sessionId": "...", "name": "Ahmed", "pickupTime": "6:30 pm" }
```

- Only the fields you send are changed, so details can be given one at a time. `name` is required before checkout (1 to 80 characters).
- `pickupTime` is optional free text, up to 50 characters, such as "6:30 pm" or "as soon as possible". Send `null` to clear it. Opening hours aren't known yet, so the time isn't checked, and the summary says the restaurant will confirm it.
- The delivery fee becomes 0, and promotions are re-checked for the new order type.
- The reply includes `missing` (what is still needed before checkout) and `question` (one short question asking only for that, or `null`). The AI gets the same information, so it asks only for missing details.

## Delivery

`POST /api/order/delivery` chooses delivery and stores the customer's details:

```json
{ "sessionId": "...", "name": "Sara", "phone": "+974 5555 1234", "address": "Building 12, Street 340, Al Sadd", "unit": "Flat 4B", "deliveryInstructions": "Call on arrival" }
```

- Only the fields you send are changed, so details can be given one at a time. Nothing is filled in by guessing.
- Required before checkout: `name` (1 to 80 characters), `phone` (8 to 15 digits, with optional `+`, spaces or dashes) and `address` (up to 300 characters).
- Optional: `unit` (apartment or unit number, up to 50 characters) and `deliveryInstructions` (up to 200 characters). Send `null` or `""` to clear them.
- The delivery fee stays `null` (not confirmed), and promotions are re-checked. Switching between pickup and delivery clears the other type's fields (pickup time, or address, unit and instructions).
- As with pickup, the reply has `missing` and one `question`, asked in this order: name and mobile number, then the full address. The address question also asks for the apartment or unit number and delivery instructions, without assuming there are any.

### Address confirmation

Before checkout, the full delivery address (address, unit and instructions) is read back, and the customer must confirm it or correct it.

- After the address is given, `missing` is `["addressConfirmation"]`, and `question` repeats the address: "Please check your delivery address: Building 12, Street 340, Al Sadd, unit 4B, instructions: "Call on arrival". Is this correct, or would you like to change anything?"
- After the customer clearly says yes, send `{ "sessionId": "...", "addressConfirmed": true }`. A correction is sent as a normal address update.
- Any change to the address, unit or instructions resets the confirmation, so the new address is read back again. Confirming in the same request as a change is rejected.

## Totals

Totals are worked out in code after every order change, never by the AI. Amounts are added up in dirhams (cents), so rounding is always the same:

```
subtotal = sum of (menu.json price x quantity)
discount = best eligible promotion (never more than the subtotal)
tax      = (subtotal - discount) x TAX_RATE_PERCENT / 100   (rounded to 0.01)
delivery = DELIVERY_FEE for delivery, 0 for pickup
total    = subtotal - discount + tax + delivery
```

Two optional settings in `../.env`. Leave them empty until the restaurant confirms the real values:

- `DELIVERY_FEE`: a flat delivery fee in QAR, for example `10`. If empty, the fee is `null`, it isn't added to the total, and the summary says "delivery fee not included yet".
- `TAX_RATE_PERCENT`: for example `5`. If empty, no tax is added and no tax line is shown.

Invalid or negative values are ignored, and an error is logged. Add both settings to `.env.example` once PR #6 is merged, to avoid a merge conflict.

## Pre-checkout summary

`GET /api/order/summary?sessionId=...` returns the complete structured summary to show before checkout:

- `readyForCheckout`: true only when nothing is missing and every item still matches `menu.json`.
- `missing` and `question`: the same as above. `issues`: items that are no longer on the menu, unavailable or changed in price.
- `items`: name, option, quantity, unitPrice, lineTotal and notes (customizations).
- `fulfillment`: for pickup, the name and pickup time. For delivery, the name, phone, address, unit, instructions and `addressConfirmed`. It is `null` before an order type is chosen.
- `promotion`: the applied promotion and its discount, or `null`.
- `totals`: subtotal, discount, tax, delivery fee and total, from the deterministic calculation. `totalIsFinal` is false while the delivery fee isn't configured.
- `text`: the same summary as readable text, for the chat.

When nothing is missing, the AI is told to show this summary and ask the customer to confirm it before checkout.

## Confirmation gate

An order is finalized only through `POST /api/order/confirm`, and only when all of these are true:

1. The order is ready for checkout: nothing is missing and there are no menu issues.
2. The customer was shown the final summary (`GET /api/order/summary`), and the `summaryId` sent matches it. Any change to the order gives a new `summaryId`, so a changed order has to be reviewed again.
3. `reply`, the customer's exact words, is a clear yes. For example: "yes", "yes please", "confirm", "I confirm", "place my order", "نعم", "أكد الطلب". Punctuation is ignored.

```json
{ "sessionId": "...", "summaryId": "...", "reply": "Yes, place the order" }
```

Ambiguous replies don't count: "ok", "sure", "maybe", "👍", "yes but add sugar", typos and questions. The reply is then 409 with `question: "Shall I place this order? Please reply "yes" to confirm, or tell me what you would like to change."`.

On success, the status becomes `awaiting_restaurant` and the reply says "I'm sending your order to the restaurant". The order is never described as accepted. A confirmed order is locked, and further changes return 409.

## Saved orders

After a successful confirmation, the order is saved to `ORDERS_FILE` (default `../data/orders.json`, a JSON array) with:

- `orderId`: unique, for example `CB-20261128-7F3A9C21`.
- `createdAt`: an ISO timestamp.
- `status`: `"awaiting_restaurant"`, and `customerConfirmed: true`.
- `items`, `fulfillment`, `promotion`, `totals`, `totalIsFinal` and `summaryId`: the summary the customer confirmed.

Only confirmed orders are saved, and drafts are never written. The order is saved first, and the session is marked confirmed only if saving worked. If the save fails, the customer is told the order was not placed. A broken `orders.json` is never overwritten. Each write goes to a temporary file first and is then swapped in.

Notes:
- This is development storage, not a database. The file holds customer names, phones and addresses, so never commit it with real orders in it. Keep the committed version as `[]`.
- It works only on a server with a normal, writable disk (one Node process). On serverless hosting like Vercel, the file system is read-only or temporary, so orders would be lost. Use a database there.

## Staff dashboard

Open `http://localhost:3001/staff` and sign in with `STAFF_PASSWORD` from `../.env`. It lists the orders saved in `orders.json`, newest first: order ID, time, items with notes, pickup or delivery details, promotion, total and status. Staff can change the status with the dropdown and **Update status**.

Statuses: `awaiting_restaurant`, `accepted`, `preparing`, `ready_for_pickup`, `out_for_delivery`, `completed`, `cancelled`.

- If `STAFF_PASSWORD` is empty, the dashboard API is turned off (503). Use a long, unique password.
- API: `GET /api/staff/orders` and `PATCH /api/staff/orders` `{ orderId, status }`, with the header `Authorization: Bearer <STAFF_PASSWORD>`. A wrong password returns 401, and repeated failures are rate limited.
- The password is kept only in the browser tab (sessionStorage). Customer text is always shown as plain text. The page is not cached, can't be framed and asks search engines not to index it.
- Serve it over HTTPS only, because the password is sent with every request.

## Health check

`GET /api/health` returns `{ "ok": true }`. It's used by the hosting platform.
