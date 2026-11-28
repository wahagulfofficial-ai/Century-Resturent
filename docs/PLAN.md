# Century Restaurant website: Phase 1 plan

Last updated: 28 Nov 2026. The live, editable version of this plan is the Claude Doc "Century Restaurant website: Phase 1 plan": https://claude.ai/artifact/QecENTDHT3PHiXv4cEsHHK

## 1. Summary

- **No code exists yet.** The project folder holds 10 screenshots and a text brief (the same Phase 1 to 15 brief you posted). There is no framework, package.json or dependencies, so we start fresh with the stack below.
- **Branch identified with good confidence:** the pin (25.2847833, 51.5093414) sits in **Bin Mahmoud, Doha, about 230 m west of Beirut Restaurant** on Al Jazeera St. The branch's own flyers in the screenshots say "Al Jazeera St, Bin Mahmoud, near Beirut". That matches.
- **Nothing will be published as fact until you confirm it.** Phone numbers and prices visible on flyers conflict between photos taken on different dates, so every business detail goes into the admin dashboard as *unverified* and stays hidden or marked until an admin approves it.
- **Recommended build:** Next.js + TypeScript + Tailwind on Vercel, Supabase (Postgres, Auth, Storage), English and Arabic (RTL), server-side priced cart, WhatsApp ordering, admin dashboard, then reservations and the AI ordering chatbot.

## 2. What is in the project folder

| File | What it shows | How we can use it |
| --- | --- | --- |
| 1.png, 2.png, 4.png | Printed black-and-white menu flyers (Google Maps photos; 2.png dated Feb 2026, 4.png May 2025) with dish names and some prices | Draft source for menu categories and items. Prices differ between flyers, so treat as unverified |
| 3.png | Wall posters: Paal Parotta, New Price List (shawarma, BBQ, grilled chicken), Ghee Rice with Kerala Live Chicken Fry, Loaded Fries, a Nabidinam greeting in Malayalam | Brand look (red, black, gold, Century chef logo) and current offers, once prices are confirmed |
| 5.png, 6.png, 7.png | A large numbered printed menu (breakfast, curries, bread, Malabar specials, BBQ, fish, Chinese, veg) with English and Arabic names and prices | Best structured menu source. **Needs confirmation that it is this branch's current menu**, not an older or sister-branch menu |
| 8.png | Customer photo (Oct 2023) of grilled chicken with bread and fries | Shows a real dish. It belongs to the customer who posted it, so we cannot use it on the site without permission |
| 9.png, 10.png | Dosa and idli photos posted by a "CENTURY RESTAURANTS" account (Jan 2024) | Look like stock photography. Do not use unless the restaurant owns the rights |
| New Text Document.txt | The full 15-phase master brief | Scope source for this plan |

**Photography gap:** there are no restaurant-owned, high-resolution food or interior photos yet. A premium site depends on them, so a short photo shoot (or licensed photos) is the single biggest visual upgrade available.

## 3. Branch verification

**Evidence**

- Supplied pin: 25.2847833, 51.5093414, which falls in the Bin Mahmoud district of central Doha.
- Beirut Restaurant, the landmark the flyers name, is listed at Al Jazeera St, 25.284391, 51.511618 ([HappyCow listing](https://www.happycow.net/reviews/beirut-restaurant-doha-442949)). That is roughly 230 m from the pin.
- Flyers and posters in 1.png, 2.png, 3.png and 4.png print "Bin Mahmoud near Beirut" and "Al Jazeera St, Bin Mahmoud".

**Conclusion:** the pin and the flyers point to the same Bin Mahmoud branch. Google Maps itself did not load for automated reading, so the street address and building number still need to come from the owner.

**Do not confuse with:** Century Hotel Doha (a different business), and any other "Century" restaurant in Qatar or India. The "CENTURY RESTAURANTS" (plural) account in 9.png and 10.png suggests there may be more than one outlet. The data model supports multiple branches, but we launch with Bin Mahmoud only.

**Details seen on flyers, NOT yet confirmed (do not publish until the owner confirms):**

| Detail | What the flyers show | Status |
| --- | --- | --- |
| Landline | 4442 9577 | Unconfirmed |
| Mobile / likely WhatsApp | 5535 6777 | Unconfirmed, and not confirmed as WhatsApp |
| Third number on posters | Partly legible (3321 2777 or 2777 3321) | Unreadable, needs owner |
| Delivery | "Fast & Free Delivery" | Unconfirmed policy, no zones or minimum order known |
| Opening hours | Not found | Unknown |
| Social media | Not found | Unknown |
| Prices | Conflict between flyers (for example, beef curry 12 QR in 1.png and 10 QR in 2.png) | Unconfirmed |

## 4. Menu findings (draft only)

Categories that appear across the flyers and printed menu: Breakfast (dosa, idli, appam, puttu), Bread Basket (porotta, chapathi, naan, rotti), Chicken, Malabar Special Beef, Malabar Special Mutton, Fish and Fish Tawa / Pollichathu, Seafood, Biriyani (Malabar dum, Kaada, Duck, Hyderabadi), Daily Dinner Specials, Century Special BBQ and Tandoor, Shawarma and Grills, Starters, Salads, Veg Curry, Chinese Rice and Noodles, Fried Rice, Desserts (gulab jamun, pudding).

**Plan:** I can transcribe the menus into an import spreadsheet with each item marked *unverified* and the source photo noted. The owner or manager then reviews it once (ticks, corrects prices), and only approved items appear on the live site. The site's cuisine is Kerala / South Indian with Indian, Chinese and Arabic grills, which fits the "Indian restaurant Doha" SEO target.

### Phase 4 menu management spec (confirmed by you)

**Food item fields**

| Field | Type | Notes |
| --- | --- | --- |
| Name (EN / AR) | Text | Required in English. Arabic is optional, and falls back to English if empty |
| Slug | Text | Auto-generated for clean URLs |
| Description (EN / AR) | Text | Only text the restaurant confirms |
| Ingredients (EN / AR) | List | Plus allergen tags (nuts, dairy, gluten, seafood, egg) and diet tags (veg, spicy level) |
| Category | Link | One main category, plus optional tags such as Kerala Special |
| Base price | QAR, stored as integer dirhams | Avoids rounding errors. Required before an item can be published |
| Variations | List | For example Half / Full or Small / Medium / Plate, each with its own price |
| Optional extras | List | Name and added price, with min / max selections per group |
| Images | Uploads | Supabase Storage, auto-resized, alt text in EN and AR |
| Availability | Available / Sold out today / Hidden | Sold out shows greyed with a label. Hidden removes it from the site |
| Popular / best seller | Toggle | Feeds the homepage. Later can be suggested from real order data |
| Preparation time | Minutes | Optional. Used for order time estimates |
| Customer rating | Calculated | Average of approved, genuine reviews only. Hidden until an item has at least 5 ratings. Never typed in by hand |
| Verification status | Draft / Verified | Only verified items appear on the public site |
| Sort order | Number | Drag-and-drop ordering in admin |

**Admin menu features**

- Add, edit and delete items. Delete archives the item rather than erasing it, so past orders and reports stay correct. An owner can permanently delete archived items.
- Upload, crop, reorder and delete photos.
- Set and change prices. Every price change is saved in a price history for the audit log.
- Create, rename, reorder and hide categories, with EN / AR names and a cover image.
- Mark popular dishes, and mark items sold out or hidden in one tap (designed for use on a phone during service).
- Manage option groups and extras, which can be reused across items (for example one "Bread choice" group for all curries).
- Manage special offers: fixed price or percentage discount, linked items or categories, start and end dates, banner image, active toggle.
- Bulk import and export of the menu as a spreadsheet, so the owner can correct prices in Excel.

**Categories:** your suggested list (Breakfast, Indian Food, Kerala Specials, Biryani, Chinese Food, Grilled Food, Arabic Food, Fresh Juices, Desserts, Beverages) is loaded as editable starter categories, marked as samples. The menus in the photos use their own groupings (Malabar Special Beef, Mutton, Fish, Bread Basket, Century Special BBQ, Shawarma and others), so the final list is the owner's choice once the menu is confirmed. Fresh Juices and Beverages don't appear on any photographed menu, so they stay hidden unless the restaurant confirms them.

**Data rules:** dishes and prices go live only after the restaurant verifies them. Sample data lives in a separate seed file, flagged as sample, and is never mixed with live data.

## 5. Design direction

**References studied (patterns only, nothing copied):** food delivery apps used in Qatar such as Talabat and Snoonu for the ordering flow, and international restaurant brand sites for presentation.

**Patterns to adopt:**

- Sticky category tabs that follow scrolling on the menu page, with search on top.
- Large dish cards with photo, name, short description, price and a one-tap Add button.
- A bottom "View cart · N items · QAR total" bar on mobile, always in thumb reach.
- A bottom-sheet item dialog for variations (half / full, size), extras and notes.
- One-page checkout with delivery or pickup toggle, then a full order summary before submitting.
- Prominent WhatsApp and call buttons, since much of Doha orders by phone and WhatsApp.

**Original Century identity:** built from the existing logo and posters: deep red and charcoal as primary colors, warm gold as accent, cream backgrounds. A bold display face for headings, a clean sans for body, and an Arabic pairing such as IBM Plex Sans Arabic or Tajawal for RTL. Kerala-inspired touches such as banana-leaf greens in food sections. Light, purposeful motion (Framer Motion) that never slows ordering.

### Phase 3 design spec (confirmed by you)

**Visual system**

| Element | Plan |
| --- | --- |
| Palette | Century red as the primary color, charcoal for text and dark sections, warm gold for accents and prices, cream for backgrounds, banana-leaf green used sparingly. All pairs checked for WCAG AA contrast |
| Typography | A refined serif or bold display face for headings, a clean sans for body text, IBM Plex Sans Arabic or Tajawal for Arabic. Self-hosted with next/font for speed |
| Photography | Large, warm, close-up food photos. Until restaurant-owned photos exist, the layout uses clearly marked placeholders, never another restaurant's images |
| Motion | Framer Motion fade and rise on scroll, smooth anchor scrolling, card hover lift, animated cart badge. Respects reduced-motion settings |
| Navigation | Sticky header that shrinks on scroll, mobile drawer menu, language switch (EN / AR), cart icon with count, and a bottom cart bar on mobile |
| Performance | Server-rendered pages, next/image with AVIF/WebP, lazy-loaded gallery and map, target Lighthouse 90+ on mobile |

**Homepage, in your order**

| # | Section | Content source | Note |
| --- | --- | --- | --- |
| 1 | Announcement bar | Admin: offers / banners | Hidden when no active announcement |
| 2 | Header with logo and navigation | Admin: logo | Needs a high-resolution logo |
| 3 | Hero with premium food image | Admin: hero banner | Placeholder image until real photos exist |
| 4 | Headline and order buttons | Admin: hero text (EN / AR) | Order Now, View Menu, Book a Table |
| 5 | Popular food categories | Menu database | Verified categories only |
| 6 | Best-selling dishes | Items marked best seller, later from real order data | Verified items only |
| 7 | Special offers | Promotions table | Only active, approved offers with confirmed prices |
| 8 | Why Choose Century | Admin: editable text | Only claims the owner confirms (for example free delivery) |
| 9 | About the restaurant | Admin: about text | Owner to supply the story |
| 10 | Customer reviews | Approved, genuine reviews only | Section hidden until real reviews exist. No invented reviews |
| 11 | Restaurant gallery | Admin uploads | Owned or licensed photos only |
| 12 | Google Maps location | Branch pin 25.2847833, 51.5093414 | Get Directions button |
| 13 | Contact information | Admin settings | Shown only once verified |
| 14 | Footer with social links | Admin settings | Each social icon appears only when a link is set |

**Calls to action**

| Button | Goes to |
| --- | --- |
| Order Now | Online ordering page, menu with cart |
| View Menu | Our Menu |
| Book a Table | Table Reservations |
| Contact Us | Contact Us, with call and WhatsApp buttons once numbers are confirmed |
| Chat With Us | Opens the chatbot widget. Until the chatbot ships (roadmap phase 9), it opens WhatsApp chat instead |

**Pages and URLs** (each under /en and /ar)

| # | Page | URL |
| --- | --- | --- |
| 1 | Home | / |
| 2 | About Us | /about |
| 3 | Our Menu | /menu |
| 4 | Food Categories | /menu/[category] |
| 5 | Individual Food Details | /menu/[category]/[dish] |
| 6 | Online Ordering | /order |
| 7 | Shopping Cart | /cart (also a slide-out drawer) |
| 8 | Checkout | /checkout |
| 9 | Order Tracking | /track and /track/[code] |
| 10 | Table Reservations | /reservations |
| 11 | Gallery | /gallery |
| 12 | Customer Reviews | /reviews |
| 13 | Contact Us | /contact |
| 14 | FAQ | /faq |
| 15 | Privacy Policy | /privacy |
| 16 | Terms and Conditions | /terms |

Privacy Policy, Terms and FAQ will be drafted as templates for the owner to review. They need sign-off (and ideally a legal check under Qatar's data protection law) before going live.

**Before building pages, I'll share a design preview:** a clickable homepage and menu mockup in the Century palette, for your approval, so the look is agreed before the full build.

## 6. Architecture

**Stack**

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (App Router) with React and TypeScript | Server rendering for SEO and speed, API routes in one codebase |
| Styling | Tailwind CSS, Framer Motion, Lucide icons | Fast, consistent, RTL-friendly with logical properties |
| i18n | next-intl with /en and /ar routes, dir="rtl" for Arabic | Clean URLs per language, hreflang for SEO |
| Database | Supabase Postgres with Row Level Security | Relational data, RLS, backups, migrations |
| Auth | Supabase Auth with roles (owner, manager, staff) | Protected admin, no custom password handling |
| Storage | Supabase Storage, served through next/image | Admin photo uploads, optimized images |
| Validation | Zod on every API input | One schema for client and server |
| Hosting | Vercel (app) + Supabase (data) | Simple deploys, preview links for every change |

**Phase 2 stack, confirmed by you:** Next.js, React, TypeScript, Tailwind CSS, Framer Motion and Lucide Icons on the frontend. Next.js server-side API routes (Route Handlers) on the Node.js runtime for the backend, with all business logic (pricing, order creation, status changes, reservations, chatbot tools) in a server-only service layer. Supabase Postgres, Auth and Storage for data. Google Maps, WhatsApp, an LLM API, email and a Qatar-supported payment gateway as integrations. Secrets stay in server-only env vars and are never imported into client components (enforced with the `server-only` package).

**REST API routes (planned)**

| Route | Method | Who | Purpose |
| --- | --- | --- | --- |
| /api/menu | GET | Public | Verified categories and items, with variations and extras |
| /api/cart/quote | POST | Public | Re-price a cart on the server: subtotal, extras, delivery fee, discount, total |
| /api/orders | POST | Public, rate-limited | Validate and create an order as Pending |
| /api/orders/[code] | GET | Customer with order code and phone | Order status for tracking |
| /api/orders/[id]/whatsapp | GET | Customer | Formatted WhatsApp message and wa.me link |
| /api/reservations | POST | Public, rate-limited | Create a reservation request |
| /api/chat | POST | Public, rate-limited | Chatbot turn with server-side tools |
| /api/payments/webhook | POST | Gateway, signature-checked | Payment confirmation |
| /api/admin/* | GET, POST, PATCH, DELETE | Admin roles only | Menu, offers, orders, reservations, customers, settings, reports |

Every route validates input with Zod and returns consistent JSON errors. Admin routes check the Supabase session and role on the server, and RLS backs them up in the database.

**Core design principles**

- **The server prices every order.** The client sends only item ids, variation ids, extra ids and quantities. The server reloads prices from the database, applies delivery fee and promotions, and stores the computed totals. Client totals are never trusted.
- **Verified vs unverified data.** Menu items, prices and every restaurant setting carry a `verification_status` (draft, verified). Public pages show only verified data. Seed and sample data live in a separate seed file and are flagged `is_sample`, never mixed with live data.
- **No false confirmations.** An order starts as *Pending* ("Order received, waiting for the restaurant to confirm"). It moves to *Confirmed* only when staff confirm in the dashboard. The same rule applies to WhatsApp and email: a message is "sent" only when the provider confirms it.
- **Multi-branch ready.** A `branches` table holds address, pin, phones, hours and delivery zones, so a second outlet needs no rebuild.

**Main data tables:** see the Phase 6 database spec below.

**Order flow:** browse menu → item sheet (variation, extras, notes) → cart (stored locally, re-priced by the server) → checkout (name, phone, delivery or pickup, address with map pin, payment method) → server validates and saves as Pending → optional WhatsApp handoff with a formatted message → staff confirm in dashboard → customer sees status on a tracking page.

**Pages:** Home, Menu, Category, Dish detail, Best Sellers, Offers, About, Gallery, Reviews, Contact and Location, Cart, Checkout, Order confirmation and tracking, Reservations, FAQ, Privacy, Terms. Admin: Overview, Orders, Menu, Categories, Offers and banners, Reservations, Customers, Reviews, Settings (contact, hours, address, socials, WhatsApp number, delivery fees), Reports, Users and roles.

**AI chatbot:** a chat widget on customer pages that talks to a server route. The LLM never answers from memory about the menu. It calls backend tools (search_menu, get_item, add_to_cart, quote_order, place_order after explicit customer confirmation, get_order_status, create_reservation_request, get_restaurant_info, handoff_to_staff). Rate-limited, input-validated, English and Arabic, conversations logged without exposing data to other customers.

### Phase 5 online ordering spec (confirmed by you)

**Customer journey, as built**

| # | Step | How it works |
| --- | --- | --- |
| 1 | Visit the site | Home or menu, in English or Arabic |
| 2 | Select food | Tap a dish to open its sheet |
| 3 | Add to cart | Choose a variation, then Add. The cart drawer and mobile cart bar update |
| 4 | Change quantities | Plus / minus in the item sheet and cart, or remove |
| 5 | Select extras | Inside the item sheet, with min / max rules per group, plus a note field |
| 6 | Customer details | Name and Qatar mobile (+974, 8 digits, validated). Guest checkout, no account needed |
| 7 | Delivery address | Zone, street, building number (Qatar blue-plate address) or a map pin, plus landmark notes. Saved for signed-in customers |
| 8 | Delivery or takeaway | Toggle. Takeaway hides the address and delivery fee |
| 9 | Payment method | Cash on Delivery or Cash on Pickup. Online Payment appears only after the gateway is configured and tested |
| 10 | Confirm | Full order summary from the server, then Place order |
| 11 | Confirmation | "Order received, waiting for the restaurant to confirm", with an order code. Not described as accepted until staff confirm |
| 12 | Track | /track/[code], checked with the phone number, updating live through Supabase Realtime |

**Order statuses and allowed moves**

| Status | Can move to | Set by |
| --- | --- | --- |
| Pending | Confirmed, Cancelled | System on submit |
| Confirmed | Preparing, Cancelled | Staff |
| Preparing | Ready for Pickup (takeaway), Out for Delivery (delivery), Cancelled | Staff |
| Ready for Pickup | Delivered (collected), Cancelled | Staff |
| Out for Delivery | Delivered, Cancelled | Staff |
| Delivered | (final) | Staff |
| Cancelled | (final, with a reason) | Staff, or the customer while still Pending |

The server enforces these moves, and every change is written to order_status_history with who made it and when.

**Price calculation, all on the server**

1. Item subtotal: unit price of the chosen variation × quantity, re-read from the database.
2. Extras: each extra's price × quantity, re-read from the database.
3. Delivery charge: from the delivery zone and the restaurant's fee rules (flat fee, free above a minimum, or free). Zero for takeaway.
4. Discounts: only active, valid promotions or codes, checked for dates, limits and minimum order.
5. Tax: a setting that defaults to 0. Qatar does not currently charge VAT on restaurant meals, but the owner's accountant should confirm this.
6. Final amount in QAR, stored with every line as a snapshot at order time, so later price changes never alter past orders.

The client never sends prices or totals, only item, variation and extra ids with quantities. Unavailable or unverified items are rejected with a clear message. A sold-out item in the cart is flagged before checkout.

### Phase 6 database spec (confirmed by you)

**Your 20 tables, and how each is used**

| # | Table | Purpose |
| --- | --- | --- |
| 1 | users | Supabase Auth's built-in auth.users, never edited directly |
| 2 | customer_profiles | Name, phone and language for signed-in customers. Guest orders also keep their own copy |
| 3 | food_categories | Categories, EN / AR names, sort order, visibility |
| 4 | food_items | Dishes with the Phase 4 fields |
| 5 | food_item_options | Variations and extras, organised in option groups |
| 6 | food_images | Photos per dish, with alt text and order |
| 7 | orders | Order header: code, customer, type, address, payment method, status, totals |
| 8 | order_items | Lines with name and price snapshots |
| 9 | order_item_options | Chosen variations and extras per line, with price snapshots |
| 10 | payments | Method, amount, provider reference and status, updated only by verified webhooks |
| 11 | delivery_addresses | Saved addresses for customers |
| 12 | reservations | Table bookings (Phase 11) |
| 13 | restaurant_settings | Phone, WhatsApp, hours, address, socials, fees, announcement, each with verification status |
| 14 | promotions | Offers and discount codes |
| 15 | customer_reviews | Reviews tied to a real delivered order, published only after approval |
| 16 | chatbot_conversations | One per chat session |
| 17 | chatbot_messages | Messages and tool calls |
| 18 | admin_users | Staff linked to auth users, with role: owner, manager or staff |
| 19 | order_status_history | Every status change |
| 20 | notification_logs | Every email or WhatsApp sent, with the provider's real delivery result |

**Supporting tables I'll add:** branches (address, pin, phones, hours per branch), delivery_zones (areas and fees), option_groups (rules for food_item_options), price_history and audit_log (who changed what in admin), and rate-limit records if Redis is not used.

**Database standards**

- UUID primary keys, plus a short readable order code for customers.
- Foreign keys with explicit delete rules (archive instead of delete for menu items).
- Indexes on foreign keys, order status and date, phone, and slugs.
- created_at and updated_at on every table, maintained by a trigger.
- Check constraints: prices ≥ 0, quantity 1 to 99, valid status values, valid +974 phone format.
- Row Level Security on every table: the public can read only verified menu data and their own order by code and phone. Admin access depends on role. Writes go through server routes.
- Migrations versioned in the repo with the Supabase CLI, applied to staging first, then production.
- Daily automated backups on Supabase's paid plan (Pro). On the free plan, a scheduled database export is the fallback.

**Seed data rules:** a separate seed file loads sample categories and dishes, each flagged is_sample = true and named "Sample …". Production runs never load the sample seed. The real menu enters only through the admin or the verified spreadsheet import.

### Phase 7 admin dashboard spec (confirmed by you)

**Access and security**

- The dashboard lives at /admin, is hidden from search engines, and has no public sign-up. The owner invites staff by email.
- Supabase Auth login, with two-factor authentication (authenticator app) required for owner and manager accounts.
- Every admin page and API route checks the user's role on the server, and Row Level Security enforces the same rules in the database.
- Sessions time out after inactivity, and every change (prices, settings, order status, customer edits) is written to the audit log with who did it and when.

**Roles**

| Area | Owner | Manager | Staff |
| --- | --- | --- | --- |
| Overview | Full | Full | Today only, no revenue |
| Orders | Full | Full | View, accept, reject, update status, print |
| Menu | Full | Full | Mark sold out / available only |
| Customers | Full, including edit and delete | View and edit | Name and phone on their orders only |
| Reservations | Full | Full | View, approve, reject, update |
| Marketing | Full | Full | None |
| Website settings | Full | View only | None |
| Reports | Full | Full | None |
| Users and roles | Full | None | None |

**Overview**

Cards for total orders, today's sales, this month's sales, pending orders, completed orders and total customers, plus a popular dishes list. Sales count only orders marked Delivered, never cancelled ones. "Completed" means Delivered. Customers are counted by unique phone number. All dates and times use Qatar time (UTC+3), and a business day can be set to end after midnight for late-night service.

**Order management**

- Live order list with filters (status, date, delivery or takeaway) and search by order code or phone.
- New orders appear instantly with a sound alert, so staff can keep the dashboard open on a tablet at the counter.
- Accept moves an order to Confirmed. Reject cancels it and requires a reason, which the customer sees on the tracking page.
- Status updates follow the allowed moves from Phase 5, one tap per step.
- Order detail shows customer information, delivery address with a map link, items, extras, notes, payment method and status history.
- Printable receipts sized for 80 mm thermal printers, and A4 as a fallback.

**Menu management**

Everything in the Phase 4 spec: add, edit and archive food, upload images, change prices with price history, and manage availability in one tap.

**Customer management**

- Customer list with search, total orders and total spent.
- Each customer's order history.
- Edit customer details, and delete or anonymise a customer on request, to respect Qatar's personal data protection law. Past orders keep their totals for reports.

**Reservation management**

View reservations in a list and calendar view, approve or reject (with a reason), and update booking status (Pending, Approved, Rejected, Seated, Completed, No-show, Cancelled). Detailed rules come in the reservations phase.

**Marketing management**

- Discount codes: percentage or fixed amount, minimum order, start and end dates, total and per-customer usage limits.
- Offers: linked to items or categories, with dates and an active toggle.
- Homepage banners and the announcement bar: image, EN / AR text, link, schedule and order.
- Nothing goes live without confirmed prices. An offer with an unverified price can't be published.

**Website settings**

Upload the logo. Edit contact numbers, WhatsApp number, opening hours (per day, with special hours for Ramadan and holidays), address and map pin, and social media links. Each value has a Verified toggle. The public site shows only verified values, so the details seen on old flyers stay hidden until someone confirms them.

**Reports**

| Report | Shows |
| --- | --- |
| Daily, weekly, monthly sales | Revenue, order count and average order value, with a chart and comparison to the previous period |
| Best-selling products | Top dishes by quantity and revenue for any date range |
| Order reports | Orders by status, delivery vs takeaway, cancellations and reasons, busiest hours |
| Revenue reports | Revenue by category, payment method and delivery zone, discounts given, delivery fees |

All reports can be exported to CSV / Excel. They are built from order snapshots, so later menu price changes never alter past figures.

## 7. Scope note: two briefs

The project instructions focus on the website, ordering, WhatsApp and admin. The 15-phase brief in the folder adds table reservations, order tracking, online payment, email and WhatsApp notifications, and the AI chatbot. The roadmap below includes all of it, but in order of business value so a usable ordering site exists early.

## 8. Roadmap

| Phase | Delivers | Depends on |
| --- | --- | --- |
| 1. Planning (this doc) | Architecture, roadmap, integrations list | Done |
| 2. Foundation | Next.js project, Tailwind theme, EN/AR routing with RTL, Supabase project, migrations, sample seed, CI with type check, lint and tests | A GitHub repo and a Supabase project |
| 3. Public site and menu | Homepage, menu with search and filters, dish detail, about, gallery, contact and map, SEO basics | Menu import approved by the owner for live data |
| 4. Cart and checkout | Variations, extras, notes, server-priced cart, delivery or pickup, delivery zones and fees from settings, Pending orders, confirmation page | Delivery policy from the owner |
| 5. WhatsApp ordering | Formatted WhatsApp order message using the configured number | Confirmed WhatsApp number |
| 6. Admin dashboard | Login and roles, menu and photo management, offers, orders with status updates and printable receipts, settings, verification workflow | None |
| 7. Tracking and notifications | Order tracking page, email alerts to the restaurant on new orders and reservations, optional WhatsApp Cloud API status messages | Email domain, Meta business verification |
| 8. Reservations | Booking form, capacity rules, double-booking prevention, admin approval | Table capacity and booking rules from the owner |
| 9. AI chatbot | Tool-using ordering assistant, EN and AR, staff handoff | LLM API key |
| 10. Online payment | Card payments via a Qatar-supported gateway, tested in sandbox first | Merchant account with a gateway |
| 11. SEO, performance, QA | Structured data (Restaurant schema with verified data only), sitemap, robots, Open Graph, Lighthouse and accessibility pass, full test report | Content complete |
| 12. Deployment | Production env vars, domain and SSL, monitoring, backups, setup and deployment docs | Your approval to go live, domain access |

Cash on delivery and cash on pickup ship in Phase 4, so the site can take real orders before online payment exists.

## 9. APIs and integrations

| Integration | Purpose | Notes |
| --- | --- | --- |
| Supabase | Database, auth, storage | Free tier is enough to start |
| Vercel | Hosting, preview deploys | Free or Pro tier |
| Google Maps | Map, marker, directions link | Embed and directions links work without a key; an interactive JS map or address picker needs a Maps API key restricted to the domain |
| WhatsApp click-to-chat (wa.me) | Customer sends the formatted order | No API or cost, needs only the confirmed number |
| WhatsApp Cloud API (Meta) | Automated order and booking status messages | Optional, needs Meta business verification and approved templates |
| Email (Resend or similar) | New order and reservation alerts to the restaurant, customer receipts | Needs a verified sending domain |
| LLM API (Anthropic Claude recommended) | Chatbot | Model set via env var so it can be changed |
| Payment gateway | Online card payments in QAR | Candidates that support Qatar merchants: SkipCash, Tap Payments, MyFatoorah, Dibsy, or the restaurant's bank (for example QNB / CyberSource). Choose based on the restaurant's bank |
| Upstash Redis | Rate limiting for order, chat and form APIs | Free tier |
| Cloudflare Turnstile | Bot protection on forms | Free |
| Sentry | Error monitoring | Free tier |

## 10. Environment variables

Public (safe in the browser) variables start with NEXT_PUBLIC_. Everything else stays server-only.

| Variable | Scope | Purpose |
| --- | --- | --- |
| NEXT_PUBLIC_SITE_URL | Public | Canonical URL for SEO and links |
| NEXT_PUBLIC_SUPABASE_URL | Public | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Public | Supabase anon key (RLS protects data) |
| SUPABASE_SERVICE_ROLE_KEY | Server only | Admin operations. Never sent to the browser |
| NEXT_PUBLIC_GOOGLE_MAPS_API_KEY | Public, domain-restricted | Interactive map and address picker |
| WHATSAPP_ORDER_NUMBER | Server, fallback only | Default number. The live value is edited in the admin settings |
| WHATSAPP_CLOUD_API_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_WEBHOOK_VERIFY_TOKEN | Server only | Optional automated WhatsApp messages |
| RESEND_API_KEY, EMAIL_FROM, RESTAURANT_NOTIFY_EMAIL | Server only | Email notifications |
| ANTHROPIC_API_KEY, CHATBOT_MODEL | Server only | AI chatbot |
| PAYMENT_PROVIDER, PAYMENT_API_KEY, PAYMENT_SECRET, PAYMENT_WEBHOOK_SECRET | Server only | Online payment, once a gateway is chosen |
| UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN | Server only | Rate limiting |
| NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY | Public / server | Bot protection |
| SENTRY_DSN | Server | Error monitoring |
| ADMIN_BOOTSTRAP_EMAIL | Server only | First owner account, invited on setup |

Restaurant phone, WhatsApp number, hours, address, socials and delivery fees are **not** env vars. They live in the `restaurant_settings` and `branches` tables so staff can edit them from the dashboard.

## 11. What we need from the restaurant

1. Confirmed phone numbers, and which one takes WhatsApp orders.
2. Opening hours for each day, including Friday and Ramadan hours.
3. Exact street address and building or zone number.
4. Current menu and prices (I can prepare a draft spreadsheet from the photos for them to correct).
5. Delivery policy: areas covered, fee, minimum order, delivery time.
6. Logo in high resolution (vector if possible) and any brand colors.
7. Food and interior photos they own, or approval for a photo shoot.
8. Social media accounts, if any.
9. Whether they want online payment now, and which bank they use.
10. Domain name (owned or to be bought) and who will hold the accounts.

## 12. Next step

Phase 2 (foundation) can start now with sample data. It needs a GitHub repository for the code and a Supabase project, which the restaurant should own.
