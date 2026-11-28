# data/

Verified Century Restaurant information that CafeBot is allowed to use.

Planned files:

- `menu.json` – menu items, categories and prices in QAR. **Currently SAMPLE data** (`"isSample": true`), not the real Century menu.
- `restaurant.json` – address, opening hours, phone and WhatsApp.
- `promotions.json` – offers and their rules. **Currently SAMPLE data.**
- `orders.json` – confirmed orders saved by the backend during development. Created automatically and ignored by Git.
- `faq.md` – common customer questions and answers.

Only add information confirmed by the restaurant. Do not invent anything.

## menu.json structure

Each item has: `id`, `name`, `category`, `description`, `options` (each with `name` and `price` in QAR), `allergens`, `dietary` and `available` (true/false). When the real menu is added, set `isSample` to `false` and fill in `lastUpdated`.

## promotions.json structure

Each promotion has: `id`, `name`, `rule` (plain-language description), `benefit` (`type`: `percent_off`, `fixed_price` or `free_item`, plus `value` and `description`), `eligibility` (`categories`, `itemIds`, `orderTypes`, `timeWindow`, `minOrderValue`) and `active`. **Currently SAMPLE data.** CafeBot may only use promotions where `active` is `true`; the backend should filter out the rest before anything reaches the model.

## orders.json

A plain JSON array the backend appends confirmed orders to. No database is used yet. The file is created on the first confirmed order and is listed in `.gitignore`, because orders contain customer names, phones and addresses. Never commit it.
