# Century Restaurant website

Official website and online ordering system for Century Restaurant, Bin Mahmoud, Doha, Qatar.

Stack: Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Lucide icons. Supabase (Postgres, Auth, Storage) and Vercel hosting are planned. See the Phase 1 plan (docs/PLAN.md, PR #1) for the architecture and roadmap.

## Current state: design preview

This branch has the homepage and menu page, in English (`/en`) and Arabic (`/ar`, right-to-left), as the clickable design preview promised in the plan.

- Homepage: preview notice, sticky header with language switch and cart, hero, popular categories, chef's picks, special offers, why Century, about, gallery placeholders, location, footer.
- Menu: search, sticky category tabs that follow scrolling, dish cards, item sheet with variations, extras, quantity and special instructions, cart drawer and a mobile "View cart" bar.
- Checkout (`/en/checkout`, `/ar/checkout`): pickup or delivery, customer details (saved on the device for next time, so returning customers only fill in what is missing), a review step the customer must tick to confirm, then "Order via WhatsApp", which opens WhatsApp with the full order written out. The order is shown as "not confirmed" until the restaurant replies.
- The admin dashboard and Supabase come in the next phases.

### Ordering settings

Set these in `.env.local` locally and in Vercel's environment variables (template: `.env.example`). They are built into the page, so redeploy after changing them.

- `NEXT_PUBLIC_WHATSAPP_NUMBER`: optional override for the WhatsApp ordering number. When empty, the owner-confirmed number in `src/data/restaurant.ts` (+974 3315 7690) is used.
- `NEXT_PUBLIC_DELIVERY_FEE`: delivery fee in QAR. Leave empty until the restaurant confirms it; checkout then shows "To be confirmed by the restaurant" and labels the total "before delivery fee".

### Sample data rules

Nothing on these pages is confirmed by the restaurant.

- `src/data/sample-menu.ts`: dish names and prices transcribed from the restaurant's own flyers and posters. Every item is flagged `isSample: true` and `verification: "draft"`, with the source photo noted. Arabic names are draft translations. Items with no legible price show "Price to be confirmed" and cannot be added to the cart.
- `src/data/restaurant.ts`: the address comes from the flyers and is marked unverified. The WhatsApp number was given by the owner. Phone, opening hours and delivery policy are left empty on purpose, so the site shows "To be confirmed" instead of guessing.
- Photos are labelled placeholders. No customer or other-restaurant photos are used.
- The preview is set to `noindex` and robots.txt blocks crawling until the content is verified.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000 (redirects to /en)
npm run build && npm start
npm run lint
npm run typecheck
```

## Single-file preview

```bash
npm run preview:build   # writes preview/dist/index.html
```

This bundles the same components into one HTML file (hash routing, no server) so the design can be shared without a deployment.

## Project layout

```
src/app/[locale]/          Home and menu routes, layout with fonts, metadata, RTL
src/components/            Header, Home sections, MenuBrowser, DishCard, ItemSheet, CartDrawer, ...
src/data/                  Sample menu and restaurant settings (placeholders until Supabase)
src/lib/i18n.ts            English and Arabic strings, price formatting in QAR
src/lib/cart.tsx           Client cart (ids and quantities only; the server will re-price)
src/lib/order.ts           Checkout rules, totals and the WhatsApp order message
preview/, scripts/         Single-file preview build
```

## CafeBot (chat assistant)

The CafeBot chat backend lives in `cafebot/` and runs as its own Node.js server, separate from the Next.js site. Setup, settings and deployment steps are in [`cafebot/README.md`](cafebot/README.md). Its secrets go in `cafebot/.env` (git-ignored, template in `cafebot/.env.example`).
