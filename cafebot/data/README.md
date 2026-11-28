# data/

Verified Century Restaurant information that CafeBot is allowed to use.

Planned files:

- `menu.json` – menu items, categories and prices in QAR. **Currently SAMPLE data** (`"isSample": true`), not the real Century menu.
- `restaurant.json` – address, opening hours, phone and WhatsApp.
- `faq.md` – common customer questions and answers.

Only add information confirmed by the restaurant. Do not invent anything.

## menu.json structure

Each item has: `id`, `name`, `category`, `description`, `options` (each with `name` and `price` in QAR), `allergens`, `dietary` and `available` (true/false). When the real menu is added, set `isSample` to `false` and fill in `lastUpdated`.
