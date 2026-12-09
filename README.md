# Kanso Market — Full-Stack Next.js E-Commerce Application

A full-stack, original e-commerce storefront and administration console built with **Next.js 16 (App Router)**, **TypeScript**, **React 19**, **Tailwind CSS v4**, and **MongoDB / Mongoose**.

---

## Features

### Customer Storefront
- **Editorial Storefront Homepage (`/`)**: Spotlight showcase, department cards with live product counts, featured products, and recent arrivals.
- **Catalog, Categories, Search & Filtering (`/products`, `/categories/[slug]`)**: Full-text search across title, description, category, and SKU; price min/max filtering; in-stock-only toggle; multi-criteria sorting (`featured`, `price_asc`, `price_desc`, `rating`, `newest`); and pagination.
- **Product Details & Reviews (`/products/[slug]`)**: Product gallery, specifications table, live stock indicators (`in_stock`, `low_stock`, `out_of_stock`), quantity stepper, and authenticated customer product reviews with dynamic rating aggregation.
- **Shopping Cart (`/cart` & Slide-Over Drawer)**: Persistent local cart state hydrated via `useSyncExternalStore`, free-shipping progress tracker (orders `$150+`), and itemized order calculation.
- **Wishlist (`/wishlist`)**: Server-persisted wishlist in MongoDB for signed-in customers and local browser storage fallback for guests.
- **Checkout & Order History (`/checkout`, `/orders`, `/orders/[id]`)**: Server-validated order creation with authoritative DB price lookups, atomic stock decrements (`$gte` guard), instant simulated card or pay-on-delivery checkout, and pending order cancellation with automatic stock restoration.
- **Customer Authentication & Profile (`/login`, `/register`, `/profile`)**: Signed HS256 JWT session stored in `HttpOnly`, `SameSite=Lax` cookies (`jose`), `bcryptjs` password hashing, and saved default shipping addresses.

### Admin Dashboard (`/admin`)
- **Analytics Overview (`/admin`)**: Gross/paid revenue totals, 7-day daily revenue bar chart, order fulfillment pipeline breakdown, recent orders table, and low-stock alerts.
- **Product Management (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)**: Full CRUD with SKU, slug, compare-at pricing, specs editor, featured/active toggles, and local SVG or HTTPS image support.
- **Category Management (`/admin/categories`)**: Create categories, toggle storefront visibility, and safely block deletion when products remain assigned.
- **Inventory Management (`/admin/inventory`)**: Filter healthy, low-stock, and out-of-stock SKUs with inline stock updates.
- **Order Management (`/admin/orders`)**: Search orders, filter by fulfillment stage, update order and payment statuses, and automatically restore inventory when cancelling active orders.
- **User Management (`/admin/users`)**: Search registered accounts, view order totals, promote/demote roles, and toggle account active state with self-lockout protection.

---

## Technology Stack

- **Framework**: Next.js `16.5.1` (App Router, Turbopack)
- **Language**: TypeScript `^5` (strict mode)
- **UI**: React `19.3.1`, Tailwind CSS `4.3.3`, `lucide-react`
- **Database**: MongoDB with Mongoose `^9`
- **Authentication**: `jose` (HS256 JWT in `HttpOnly` cookies) + `bcryptjs`
- **Validation**: `zod`

---

## Project Structure

```text
├── public/images/products/      # Original SVG product illustrations
├── scripts/
│   └── seed.mjs                 # Database category & optional admin seeding CLI
├── src/
│   ├── app/
│   │   ├── (auth)/              # Login & registration pages
│   │   ├── (store)/             # Customer storefront, cart, wishlist, checkout, orders, profile
│   │   ├── admin/               # Protected admin dashboard & management routes
│   │   └── api/                 # RESTful Route Handlers (auth, catalog, orders, wishlist, admin)
│   ├── components/
│   │   ├── admin/               # Admin sidebar, tables, and product form
│   │   └── store/               # Navbar, footer, cart drawer, catalog explorer, checkout, forms
│   ├── lib/
│   │   ├── services/            # Server-side catalog queries & admin analytics aggregations
│   │   ├── validators/          # Zod schemas shared across APIs and tests
│   │   ├── auth.ts              # JWT session signing, verification, and auth guards
│   │   ├── db.ts                # Cached MongoDB connection helper
│   │   ├── format.ts            # Currency, slug, stock status, and redirect helpers
│   │   └── seed.ts              # Idempotent initial catalog seeding
│   ├── models/                  # Mongoose schemas (User, Category, Product, Order, Review)
│   └── types/                   # Shared TypeScript DTO interfaces
├── tests/
│   └── core.test.ts             # Unit tests for pricing, redirects, stock helpers, and Zod schemas
├── .env.example                 # Environment variable template
└── package.json
```

---

## Environment Configuration

Copy `.env.example` to `.env.local` and configure your environment values:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/kanso-market`) |
| `AUTH_SECRET` | Yes | Random secret key (`>= 16` chars, `32+` recommended) used to sign session cookies |
| `SEED_ADMIN_NAME` | No | Display name for initial admin user created by `npm run seed` |
| `SEED_ADMIN_EMAIL` | No | Email for initial admin user created by `npm run seed` |
| `SEED_ADMIN_PASSWORD` | No | Password for initial admin user created by `npm run seed` |
| `NEXT_PUBLIC_APP_URL` | No | Public base URL (defaults to `http://localhost:3000`) |

> Never commit `.env.local` or credentials to version control.

---

## Installation & Local Development

1. **Install dependencies**

```bash
npm install
```

2. **Ensure MongoDB is running** and `.env.local` is configured.

3. **Optionally seed categories and an admin user**

```bash
npm run seed
```

*(The storefront also seeds the 5 default departments and 12 sample products automatically on first database access when the catalog is empty.)*

4. **Start the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Testing & Production Build

```bash
# Run unit tests
npm test

# Run ESLint
npm run lint

# Typecheck with TypeScript
npx tsc --noEmit

# Build production bundle
npm run build

# Start production server
npm start
```

---

## License

Released under the [MIT License](LICENSE).
