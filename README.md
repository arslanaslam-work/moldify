# Moldify

**AI-powered customizable e-commerce website builder for small businesses.**
Restaurants, clothing brands, bakeries, crochet & handmade sellers, beauty and
electronics stores can launch their own store — with its own look — without code.

Team: **Byte Brothers** · Web Technologies semester project

---

## Development stages

| # | Stage | Status |
|---|-------|--------|
| 1 | Project foundation (React + Express + MongoDB + JWT) | ✅ Done |
| 2 | UI/UX design system, landing, auth pages, onboarding | ✅ Done |
| 3 | Authentication & store registration, settings, public store pages | ✅ Done |
| 4 | AI Design Assistant (Gemini free tier + design-library fallback) + design editor | ✅ Done |
| 5 | Unique storefronts (9 page templates), AI redesign with review/undo, text & photo editing | ✅ Done |
| 6 | Public storefronts for every business: products, product pages, cart, COD checkout, orders, custom requests | ✅ Done |
| 7 | Business dashboard (orders, sales, bestsellers, low stock), inventory tools, category management, store search & sort | ✅ Done |
| 8 | Full review, security hardening, deployment preparation (Render + Atlas + Cloudinary) | ✅ Done |

---

## Tech stack

| Layer | Tools |
|-------|-------|
| Frontend | React 19 (Vite), React Router, Lucide React, plain CSS + CSS variables |
| Backend | Node.js, Express 5, REST API |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT + bcrypt (`bcryptjs`) |
| Uploads | Multer (local disk now, Cloudinary for deployment) |
| AI | Google Gemini API (free tier) — from Stage 4 |

---

## Installation (local)

**You need:** Node.js 20 or newer (22 recommended) · npm · a free MongoDB Atlas
cluster (see *Database setup*) · optionally a free Gemini API key and a free
Cloudinary account.

```bash
# 1. Install everything (root, server and client)
npm run install:all

# 2. Create the backend settings file and fill it in (see "Environment variables")
cp server/.env.example server/.env        # Windows: copy server\.env.example server\.env

# 3. Start the API (port 5000) and the website (port 5173) together
npm run dev
```

- Website: http://localhost:5173
- API health check: http://localhost:5000/api/health (should say `"database": "connected"`)

Other scripts: `npm run dev:server`, `npm run dev:client`, `npm run build`
(production build of the website), `npm start` (production server).

## Environment variables

Only the backend has secrets. They live in `server/.env` locally and in the
host's dashboard when deployed. **Never commit `.env`** (it is in `.gitignore`).

| Variable | Required | Example / default | What it does |
|----------|----------|-------------------|--------------|
| `MONGO_URI` | ✅ | `mongodb+srv://moldify_user:<password>@cluster0.ronwnb3.mongodb.net/moldify?retryWrites=true&w=majority` | Atlas connection string (database `moldify`) |
| `JWT_SECRET` | ✅ | 48+ random characters | Signs login tokens. **Must be 32+ characters in production** (the server refuses to start otherwise) |
| `NODE_ENV` | deploy | `development` / `production` | `production` turns on the safety checks and serves the built website |
| `PORT` | – | `5000` | Hosts like Render set this automatically |
| `CLIENT_URL` | deploy | `https://moldify.onrender.com` | Allowed site address(es) for CORS, comma separated |
| `JWT_EXPIRES_IN` | – | `7d` | How long a login lasts |
| `BCRYPT_SALT_ROUNDS` | – | `10` | Password hashing strength |
| `UPLOAD_PROVIDER` | deploy | `local` (dev) / `cloudinary` (deploy) | Where images are stored |
| `CLOUDINARY_CLOUD_NAME` `CLOUDINARY_API_KEY` `CLOUDINARY_API_SECRET` | with cloudinary | from Cloudinary → Settings → API Keys | Image storage (free plan) |
| `GEMINI_API_KEY` | – | from https://aistudio.google.com/apikey | AI designs. Without it the assistant uses Moldify's design library |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS` | – | `gemini-3.5-flash` · `gemini-3.1-flash-lite,gemini-2.5-flash` | Free-tier models, tried in order |
| `AI_DAILY_LIMIT` | – | `15` | AI generations per store per day |
| `ORDER_RATE_LIMIT`, `UPLOAD_RATE_LIMIT` | – | `12`, `120` | Requests per connection per 10 minutes |

Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

The frontend needs no secrets. `client/.env.example` only holds `VITE_API_URL=/api`,
which is correct for local development and for both deployment options below.

## Database setup (MongoDB Atlas, free M0)

Moldify uses the existing cluster **cluster0.ronwnb3.mongodb.net**, database
**moldify**, user **moldify_user**.

1. **Database Access** → make sure `moldify_user` exists with *Read and write to
   any database* (or to `moldify`). Use *Edit → Edit Password* if you need to set
   a new password; copy it somewhere safe.
2. **Network Access** → *Add IP Address*:
   - local development: *Add current IP address*;
   - Render's free plan has no fixed IP, so for the deployed site add
     **`0.0.0.0/0`** (allow from anywhere). Access is still protected by the
     username and password.
3. **Connect → Drivers** shows the connection string. Put it in `MONGO_URI`,
   replacing `<db_password>` with the real password. Special characters in the
   password must be URL-encoded (`@` → `%40`, `#` → `%23`, `/` → `%2F`, `:` → `%3A`).
4. Keep `/moldify` before the `?` so data goes into the `moldify` database.

Collections (`users`, `stores`, `themes`, `products`, `orders`, `inventorylogs`,
`customrequests`) and their indexes are created automatically by Mongoose on
first use — there is nothing to import. Check the connection at
`/api/health` → `"database": "connected"`.

### Pages
| URL | Page |
|-----|------|
| `/` | Landing page |
| `/register` | Create an owner account → goes to onboarding |
| `/login` | Log in → dashboard (or onboarding if no store yet) |
| `/onboarding` | 5-step business setup, creates the store |
| `/dashboard` | Owner dashboard — total orders, total sales, products, low stock, 14-day sales chart, recent orders, bestsellers, low-stock alerts with restock |
| `/dashboard/ai` | **AI Design Assistant** — brief, 3 designs, preview, compare, apply, library |
| `/dashboard/design` | **Design editor** — fine-tune colours, fonts, layout, sections, style |
| `/dashboard/products` | **Products** — photos, prices, variations, stock or made-to-order, details, featured, hide; low-stock / sold-out filters, stock changes + history, category rename/merge/remove |
| `/dashboard/orders` | **Orders** — COD orders (confirm → out for delivery → delivered / cancel) and **custom requests** |
| `/dashboard/settings` | Business profile, contact & location, checkout & delivery, store link & visibility, account |
| `/store/:slug` | **Public store website** — anyone can visit, no account needed |
| `/store/:slug/p/:product` | Product page — photos, variations, quantity, add to cart |
| `/store/:slug/cart` | Cart (kept per store in the browser) |
| `/store/:slug/checkout` | Cash on Delivery checkout |
| `/store/:slug/order/:orderNumber` | Order confirmation / status (needs the phone number used at checkout) |
| `/store/:slug/custom-order` | Custom order / quote request (when the store takes custom orders) |

---

## Folder structure

```
moldify/
├── package.json              # install:all, dev, build, render-build, start
├── render.yaml               # Render Blueprint (one free web service)
├── README.md
├── server/                   # Express REST API + serves the built website in production
│   ├── .env.example          # copy to .env (never committed)
│   ├── uploads/              # local images (development only)
│   └── src/
│       ├── server.js         # connect to MongoDB, then listen
│       ├── app.js            # security headers (Helmet/CSP), CORS, body sanitising, routes, website
│       ├── config/           # env.js (checks), db.js (Atlas), upload.js (image checks, local/Cloudinary)
│       ├── data/             # categories, design options, starter themes
│       ├── models/           # User, Store, Theme, Product, InventoryLog, Order, CustomRequest
│       │   └── schemas/designSchema.js
│       ├── routes/           # index + auth, stores, themes, uploads, public, ai, design,
│       │                     #   products, orders, dashboard, health
│       ├── controllers/      # one per route group
│       ├── services/
│       │   ├── ai/           # Gemini designer + design assistant (quotas, fallback)
│       │   ├── design/       # sanitize, analyse, fallback library, default design per store
│       │   └── orders/       # placeOrder (store-scoped, prices from DB, stock-safe)
│       ├── middleware/       # protect/optionalAuth, loadMyStore, validate, sanitizeBody, rate limits, errors
│       ├── validators/       # auth, store, product, order, ai
│       └── utils/            # ApiError, token (JWT), images
└── client/                   # React (Vite)
    ├── .env.example          # VITE_API_URL=/api
    ├── vercel.json           # only for the optional Vercel deployment
    ├── public/               # favicon
    └── src/
        ├── main.jsx, App.jsx
        ├── api/              # client.js (fetch + JWT) and one file per API group
        ├── context/          # AuthContext (user + store)
        ├── routes/           # AppRoutes (lazy-loaded owner pages), ProtectedRoute, GuestRoute, ScrollToTop
        ├── pages/
        │   ├── landing/  auth/  onboarding/
        │   ├── dashboard/    # Dashboard, AiDesigner, Customize, Products, Orders, Settings
        │   ├── storefront/   # PublicStore (layout), StoreHome, ProductPage, CartPage,
        │   │                 #   CheckoutPage, OrderPage, CustomOrderPage
        │   └── dev/          # template gallery (development only)
        ├── components/
        │   ├── storefront/   # Storefront renderer, storeData, primitives, sections, templates/ (9)
        │   ├── ai/  customize/  products/  dashboard/  settings/
        │   ├── landing/  onboarding/  layout/  ui/
        ├── data/             # categories + wording, sample content, showcase
        ├── hooks/            # useAuth, useForm, useMediaQuery, …
        ├── styles/           # tokens, components, storefront, templates, pages
        └── utils/            # design, fonts, cart, contact links, storage, constants
```

## Deployment (free hosting)

**Recommended: one free Render web service** that serves both the website and
the API from the same address, plus **MongoDB Atlas M0** (database) and
**Cloudinary Free** (images). Same address = no CORS setup and no proxy.

| Piece | Free service | Why |
|-------|--------------|-----|
| Website + API | Render — Web Service, Free plan | Runs Node; builds the React app and serves it from Express |
| Database | MongoDB Atlas — M0 Free | 512 MB, already set up |
| Images | Cloudinary — Free plan | Render's free disk is wiped on every restart/deploy |
| AI (optional) | Google AI Studio — Gemini free tier | Without a key, designs come from the built-in library |

### 1. Put the code on GitHub
Create a repository and push the `moldify/` folder. Check `.env` files are **not**
included (`git status` must not list them).

### 2. Create a Cloudinary account
cloudinary.com → sign up (free) → **Settings → API Keys**: copy *Cloud name*,
*API key* and *API secret*.

### 3. Create the Render service
**Option A — Blueprint (uses `render.yaml`):** Render dashboard → **New →
Blueprint** → connect the GitHub repo → Render reads `render.yaml` and asks for
the secret values: `MONGO_URI`, `CLIENT_URL`, `CLOUDINARY_*`, `GEMINI_API_KEY`
(may stay empty). `JWT_SECRET` is generated automatically.

**Option B — by hand:** **New → Web Service** → connect the repo, then:

| Setting | Value |
|---------|-------|
| Root directory | *(leave empty — the repo root)* |
| Runtime | Node |
| Build command | `npm run render-build` |
| Start command | `npm start` |
| Instance type | Free |
| Health check path | `/api/health` |
| Environment | `NODE_ENV=production`, `NODE_VERSION=22`, `MONGO_URI`, `JWT_SECRET` (48+ random chars), `CLIENT_URL`, `UPLOAD_PROVIDER=cloudinary`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, optional `GEMINI_API_KEY` |

`render-build` installs the server, installs and builds the client
(`client/dist`), and `npm start` runs Express, which serves `/api/*` and the
website (any other URL returns the app, so refreshing `/store/your-shop/cart` works).

### 4. Finish
1. When the first deploy is live, copy the address (e.g.
   `https://moldify.onrender.com`) into `CLIENT_URL` and save (Render redeploys).
2. In Atlas → Network Access make sure `0.0.0.0/0` is allowed.
3. Open `https://<your-app>.onrender.com/api/health` → `"database": "connected"`.
4. Register, create a store, upload a logo, add a product, publish, then open
   `/store/<your-link>` in a private window and place a test order.

### Optional: website on Vercel, API on Render
1. Deploy the API to Render as above (it also serves the site — you can ignore that).
2. In `client/vercel.json` replace `YOUR-RENDER-SERVICE` with your Render
   service name.
3. Vercel → **New Project** → import the repo → **Root directory: `client`**,
   framework *Vite*, build `npm run build`, output `dist`. No environment
   variables are needed: `vercel.json` forwards `/api` and `/uploads` to Render,
   so the browser still talks to one address.
4. Add the Vercel address to `CLIENT_URL` on Render.

### Free-plan limits to know
- **Render Free** sleeps after ~15 minutes without visits; the next visit takes
  about a minute to wake up. Free instances have 512 MB RAM and a monthly hours cap.
- **Atlas M0**: 512 MB storage, shared CPU — plenty for a class project.
- **Cloudinary Free**: monthly credits for storage/bandwidth; each upload is ≤ 2 MB here.
- **Gemini free tier**: per-minute and per-day request limits; Moldify caps each
  store at `AI_DAILY_LIMIT` per day and falls back to its design library when the
  quota is used up.

### Troubleshooting
| Symptom | Fix |
|---------|-----|
| Deploy log: `MongoDB connection failed` | Wrong password / not URL-encoded, or `0.0.0.0/0` missing in Atlas Network Access |
| Deploy log: `JWT_SECRET is too short` | Use 32+ random characters |
| Images disappear after a while | `UPLOAD_PROVIDER` must be `cloudinary` on Render |
| `Image could not be saved` on upload | Check the three `CLOUDINARY_*` values |
| AI page says “AI not connected” | Add `GEMINI_API_KEY` (optional — the library still works) |
| First visit very slow | Render free plan waking up — normal |

---

## The design system — two layers

1. **Moldify's own UI** uses the tokens in `client/src/styles/variables.css`
   (ink-on-white, Instrument Serif + Plus Jakarta Sans, one clay accent).
2. **Every storefront** is drawn from a **design config** object:

```js
{
  colors:     { primary, secondary, accent, background, surface, text, muted },
  typography: { headingFont, bodyFont, headingWeight, headingCase },
  layout:     { hero: 'centered'|'split'|'editorial'|'curved'|'fullBleed',
                productDisplay: 'grid'|'list'|'masonry'|'carousel',
                nav: 'minimal'|'centered'|'bold', card: 'flat'|'bordered'|'elevated' },
  buttons:    { style: 'solid'|'outline'|'pill', radius },
  radius
}
```

The same shape is stored in MongoDB (`Store.design`, `Theme.design`), produced by
the presets (and the AI in Stage 4), and rendered by
`components/storefront/StorefrontMockup.jsx` through `--sf-*` CSS variables
(`utils/design.js`). Fonts load on demand (`utils/fonts.js`).

---

## API

All routes are under `/api`. 🔒 = needs `Authorization: Bearer <token>`.

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/health` | API + database status |
| POST | `/auth/register` | Create owner account → `{ token, user, store: null }` (rate limited) |
| POST | `/auth/login` | Log in → `{ token, user, store }` (rate limited) |
| POST 🔒 | `/auth/logout` | Log out (the client deletes its token) |
| GET 🔒 | `/auth/me` | Current user + their store |
| PATCH 🔒 | `/auth/me` | Update name / email (email change needs `currentPassword`) |
| PATCH 🔒 | `/auth/password` | Change password → new token; all other devices are logged out |
| GET | `/stores/check-slug/:slug` | Is a store link available? |
| POST 🔒 | `/stores` | Create the owner's store (onboarding) |
| GET 🔒 | `/stores/me` | The owner's store |
| PATCH 🔒 | `/stores/me` | Update profile, contact, location, social links, hero photo (`banner`), `content { heroTitle, heroSubtitle, announcement, gallery[] }` |
| PATCH 🔒 | `/stores/me/slug` | Change the public store link |
| PATCH 🔒 | `/stores/me/publish` | `{ isPublished: true/false }` |
| GET | `/public/stores/:slug` | Public store data + visible products. Unpublished stores return `comingSoon: true` (the owner still gets a full preview) |
| GET | `/public/stores/:slug/products/:product` | One product (by its link or id) — only from that store |
| POST | `/public/stores/:slug/orders` | COD order `{ storeId, items: [{ product, quantity, options }], customer }` (rate limited) |
| GET | `/public/stores/:slug/orders/:orderNumber?phone=` | Order status for the customer (phone must match) |
| POST | `/public/stores/:slug/requests` | Custom order request `{ name, phone, details, budget, neededBy, product? }` |
| GET 🔒 | `/products` | The owner's products, categories, low-stock count |
| POST 🔒 | `/products` | Add a product (validated) |
| GET / PATCH / DELETE 🔒 | `/products/:id` | Read, edit, delete one of the owner's products |
| PATCH 🔒 | `/products/:id/stock` | `{ mode: 'add' \| 'set', amount, note }` — restock or correct stock (logged) |
| GET 🔒 | `/products/:id/inventory` | Stock history: starting stock, restocks, corrections, orders, cancellations |
| PATCH 🔒 | `/products/categories` | `{ from, to }` — rename a category, merge it into another, or remove it (`to: ''` → General) |
| GET 🔒 | `/dashboard` | Business summary: totals by status, sales, still-to-collect, average order, products, low stock, 14-day sales, recent orders, bestsellers |
| GET 🔒 | `/orders` | The owner's orders + counts by status + new requests |
| GET 🔒 | `/orders/:id` | One order |
| PATCH 🔒 | `/orders/:id/status` | `{ status }` — pending → confirmed → shipped → delivered, or cancelled (stock goes back) |
| GET 🔒 | `/orders/requests` | Custom requests |
| PATCH 🔒 | `/orders/requests/:id` | `{ status }` new / contacted / accepted / declined / done |
| GET | `/themes/presets` | Predefined themes (one per category) |
| GET 🔒 | `/ai/status` | Is Gemini configured? Generations used/left today, saved brief, design directions |
| GET 🔒 | `/ai/review` | Automatic review of the current website (weaknesses / strengths, no AI quota) |
| POST 🔒 | `/ai/generate` | `{ brief, count, exclude, mode: 'brief' \| 'redesign', directions[] }` → analysis + 3 validated designs, saved as themes |
| GET 🔒 | `/design/themes` | The store's design library |
| POST 🔒 | `/design/themes/:id/apply` | Put a saved design live `{ applyContent }` (also use its suggested headline). The previous version goes to history |
| GET 🔒 | `/design/history` | Earlier versions of the design (newest first, up to 10) |
| POST 🔒 | `/design/restore` | `{ index }` bring back an earlier version (Undo = index 0) |
| PUT 🔒 | `/design` | Save manual customizations `{ design }` (validated) |
| POST 🔒 | `/design/themes` | Save the current design to the library `{ name }` |
| DELETE 🔒 | `/design/themes/:id` | Remove a design from the library |
| POST 🔒 | `/design/presets/:key/apply` | Start over from a starter theme |
| POST 🔒 | `/uploads/image` | Upload one image (field `image`, max 2 MB) → `{ url }` |

---

## AI Design Assistant

**Setup:** create a free API key at https://aistudio.google.com/apikey and paste it
into `GEMINI_API_KEY` in `server/.env`. Restart the server. Business owners never
need their own key — the key only lives on the server.

```
GEMINI_MODEL=gemini-3.5-flash                       # free tier
GEMINI_FALLBACK_MODELS=gemini-3.1-flash-lite,gemini-2.5-flash
AI_DAILY_LIMIT=15                                   # generations per store per day
```

**How it works**

1. The owner answers a short brief: website description, category, personality,
   style, audience, colour wishes, and (optionally) their logo.
2. The browser reads the logo's main colours (`utils/logoColors.js`); the server
   also sends the logo image itself to Gemini.
3. `services/ai/geminiDesigner.js` calls Gemini with a **JSON schema** (structured
   output) listing every allowed option, so the model must return real design configs.
4. `services/design/sanitizeDesign.js` validates every field, repairs anything
   invalid, and fixes colours that would be hard to read (WCAG contrast).
   `diversify()` makes sure the variations differ in layout, not just colour.
5. Designs are saved as `Theme` documents. **Apply** copies one into
   `Store.design`, which the public store renders through CSS variables.
6. The owner can fine-tune anything in the design editor (`PUT /api/design`).

**Redesign mode (stage 5).** “Redesign my current store” first reviews the live
website (`services/design/analyzeStore.js`: starter colours, generic layout, missing
hero photo/logo, weak headline, contrast …), then sends the current design, copy,
product summary and that review to Gemini. The model must return, for each variation,
a *design direction*, a *page template*, a list of concrete changes and optional
headline copy. The server checks the template matches the direction, removes invented
claims from the copy (“since 1990”, “50% off”, “best in town”…), and makes sure the
three variations use three different page templates.

Directions: Modern & minimalist, Premium & luxurious, Creative & artistic, Editorial,
Modern commercial, Image-focused, Bold & colourful, Elegant & sophisticated,
Menu-first restaurant. The owner can pick up to three or let the assistant choose
for their category.

**Nothing goes live without approval.** Every *Apply* opens a review dialog with the
current website next to the new one (desktop and mobile), the list of changes, the
suggested headline (optional) and a warning when the store is already published.
After applying, *Undo* restores the previous version; the design editor keeps the
last 10 versions under *Version history*.

**When the AI isn't available** (no key, invalid key, quota used up, network error,
unusable answer) the assistant still returns 3 designs from Moldify's **design
library** (`services/design/fallbackDesigns.js`): 16 palettes × 11 font pairings ×
one recipe per page template, chosen by design direction for the category and
scored against the brief and the logo colours. A notice tells the
owner which source was used.

**Quota protection:** each store can run `AI_DAILY_LIMIT` AI generations per day
(resets at midnight Pacific, like Google's quotas), at most 6 requests per minute,
and after a 429 from Google the server pauses AI calls for 60 seconds.

## What a design controls

| Part | Options |
|------|---------|
| Colours | primary, secondary, accent, background, surface, text, muted |
| Typography | 16 Google Fonts for headings/body, weight, uppercase |
| Page template | classic, minimal, editorial, luxury, commercial, artistic, menu, showcase, bold — each has its own navigation, hero, product presentation and section styling |
| Hero (classic) | centered, split, editorial, curved gallery, full-bleed banner |
| Navigation (classic) | minimal, centered logo, bold bar |
| Products | grid, list, masonry, carousel, menu by category |
| Sections | order of hero, highlights, categories, featured, products, promo, gallery, story, specs comparison, marquee, about, contact |
| Content | headline, intro, announcement bar, hero photo, gallery photos (saved on the store, not in the design) |
| Visual style | background (plain/gradient/dots/blobs), image frames (rounded/square/arch/circle/polaroid), spacing, borders, decoration |
| Buttons & corners | solid/outline/pill, button radius, card/image radius |

## Storefront engine (stage 5)

One renderer is used everywhere — landing page demos, AI previews, the design
editor and the real public store — so what the owner approves is exactly what
customers see.

```
client/src/components/storefront/
  storeData.js      real store + products → one data object (samples only in previews)
  Storefront.jsx    picks the template, applies CSS variables, renders sections
  primitives.jsx    buttons, prices, product cards, logo, contact list
  sections.jsx      the 12 section types (live category filter, search, menu view…)
  templates/        classic, minimal, editorial, luxury, commercial, artistic,
                    menu, showcase, bold (each: nav + hero + section overrides)
styles/sections.css, styles/templates.css
```

Layouts respond to the **width of the storefront** (CSS container queries), so a
small preview, a tablet and a phone all get the right layout. Order buttons open
WhatsApp with a prefilled message when the store has a phone number; the full cart
and cash-on-delivery checkout come with the products/orders stages.

During development, `http://localhost:5173/__templates?t=editorial&c=clothing`
renders any template with sample content (this route is not included in production builds).

## Authentication & security

- Passwords hashed with bcrypt (pre-save hook); never returned by the API.
- JWT in the `Authorization: Bearer` header, valid for `JWT_EXPIRES_IN` (7 days).
- Tokens are HS256 only and carry a version number; changing the password raises
  it, so every older token (other devices) stops working immediately. This
  device gets a fresh token.
- Login/register are rate limited (20 attempts / 15 min per IP in production).
- Login uses the same error for “no account” and “wrong password”.
- Every `/stores/me…` route only reads/writes the logged-in owner’s own store.
- If the server rejects a token, the frontend logs out and shows the reason on the login page.
- Every request body is cleaned: keys starting with `$` or containing `.` are
  removed (no MongoDB operator injection) and every validator checks types, so
  bad input gets a clear 400 — never a crash.
- Uploads: max 2 MB, JPG/PNG/WEBP checked by the file's real content (a renamed
  HTML file is rejected), random file names, rate limited.
- Helmet security headers with a strict Content-Security-Policy (only Google
  Fonts and Cloudinary images are allowed from outside).
- In production the server refuses to start with a short `JWT_SECRET` or
  incomplete Cloudinary settings.
- Owner data is always filtered by the owner's store (`loadMyStore`); public
  endpoints return a fixed list of fields.

## Public storefronts & ordering (stage 6)

**Every business gets its own website** at `/store/<its-link>`: its own name,
logo, photos, products, categories, contact details and saved design. Visitors
need no account; the owner opens it from **View store** in the dashboard.

**Any kind of business.** Categories: restaurant & café, clothing, bakery,
crochet & handmade, beauty, electronics, jewellery & accessories, furniture &
home décor, stationery & gifts, fitness & wellness, services, and *something
else* — with a free-text “type of business” (e.g. *Plant nursery*) that is used
in the store's wording and by the design generator. Each category has its own
storefront wording (“Menu / Add to order” for restaurants, “Collection / Add to
bag” for jewellery, “Services / Book” for services…), product variations (sizes,
portions, flavours, materials…) and product details.

**No two stores start the same.** A new store's first design is picked from the
design library by direction for its category and the owner's own words, seeded by
the store link (`services/design/defaultDesign.js`) — two bakeries get different
layouts, palettes and fonts. The owner's saved AI or manual design always wins.

**Pages:** homepage (the design's sections), product page, cart, checkout, order
confirmation/status and custom-order request — all drawn with the store's own
navigation, colours, fonts and footer. Sections with nothing real to show (no
photos for a gallery, no product details for a comparison, no description) are
hidden instead of showing sample content.

**Cart & checkout.** The cart is saved in the customer's browser per store id, so
carts never mix between stores. At checkout the server
(`services/orders/placeOrder.js`):
1. rejects the order if the cart belongs to another store, or any product isn't a
   visible product of *this* store;
2. checks every chosen variation is a real choice of that product;
3. takes prices from the database (never from the browser);
4. reserves stock with conditional atomic updates and gives it back if anything fails;
5. adds the store's delivery fee (free over the owner's amount) and saves a COD order.

Made-to-order products (cakes, crochet, furniture, services) have no stock count.
Cancelling an order puts its stock back and records it in `InventoryLog`.

**Custom orders.** Stores in custom-work categories (bakery, handmade, jewellery,
home, stationery, services) — or any store with made-to-order products, or that
switches it on in *Settings → Checkout & delivery* — get a request form. Requests
appear under *Orders → Custom requests*.

**Privacy.** Public endpoints return a fixed list of fields: never the owner id,
SKUs, sales numbers, hidden products, AI usage or design history. Customers can
only see an order with its number **and** the phone number used at checkout.

`ORDER_RATE_LIMIT` (optional, in `server/.env`) sets how many orders/requests one
connection can send per 10 minutes (default 12 in production, 60 in development).

## Business dashboard & inventory (stage 7)

**Numbers on the dashboard** (`GET /api/dashboard`, computed from MongoDB for the
logged-in owner's store only):

| Figure | Meaning |
|--------|---------|
| Total orders | every order, with how many are new and how many were cancelled |
| Total sales | cash from **delivered** orders; “still to collect” = pending + confirmed + shipped |
| Products | all products, and how many are shown on the store |
| Low stock | sold-out + running-low products (at or below the alert level; made-to-order products are never counted) |
| Order value chart | last 14 days, by order date, cancelled orders excluded (hover a day, or switch to the table) |
| Bestsellers | top 5 by quantity from non-cancelled orders |

**Inventory.** Stock goes down automatically when an order is placed and back up
when it is cancelled; customers can't order more than is left, and sold-out
products can't be ordered. Owners restock from the low-stock alerts or a
product's *Stock* dialog (add/remove or set an exact count, with a note); every
change is recorded in `InventoryLog` and shown as a history. The alert level is
set in *Settings → Checkout, delivery & stock* (default 5).

**Categories.** Created by typing one on a product; renamed, merged or removed
from *Products → Categories*.

**Store search & sort.** Every store layout has search, sorting (featured, price,
name), an “in stock only” filter and category filters above its products.

**Ownership.** Every owner route runs `protect` + `loadMyStore` and filters by
`store: req.store._id`, so an owner can never read or change another store's
products, stock, categories, orders, requests or numbers (covered by the tests).

## Store visibility

New stores start as **drafts**. Customers who open the link see a “coming soon”
page with the business name, logo and contact details. The owner sees the full
store with a preview bar, and can publish from the dashboard, from settings or
from that bar.

## Notes

- **Uploads** are saved to `server/uploads` in development and to Cloudinary when
  deployed (`UPLOAD_PROVIDER=cloudinary`), because free hosts wipe their disk.
  Images uploaded locally are not copied to Cloudinary — upload them again on the
  live site.
- **Pricing** on the landing page uses placeholder plans and prices.
- **Payments**: only Cash on Delivery — no card details are ever collected.
- Store names on the landing page (Thread., Ember & Oak, …) are made-up examples.
