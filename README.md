# Artisan store

A small full-stack shop for handmade goods. Customers browse products, manage a cart and place orders. Orders, stock and accounts are stored in PostgreSQL.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS and PostgreSQL. SQL is written by hand with `pg`, without an ORM.

## Run it locally

You need Node.js 22.12 or newer, and Docker for the database.

```bash
npm install
cp .env.example .env.local     # then set SESSION_SECRET, see the comment in the file
docker compose up -d --wait db
npm run db:setup               # creates the tables and adds the products
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If you already have PostgreSQL, skip the Docker step and set `DATABASE_URL` in `.env.local`.

To run the app and the database together in Docker instead:

```bash
docker compose --profile full up --build
```

This serves a production build, where the login cookie is marked secure. Safari does not accept such cookies on `http://localhost`, so use another browser to try signing in.

### Things to try

- **Low stock:** Brass Scissors has 2 pieces, so the cart stops at 2.
- **Sold out:** Focus Carry Pouch has none left.
- **Order status:** place an order, then run `npm run order:status -- 1001 shipped` with its number. The order page shows the new status and no longer offers to cancel.

## Tests

```bash
npm test             # everything; needs the database to be running
npm run test:unit    # cart and price rules only; no database
```

The integration tests use a real PostgreSQL database, because locks and transactions cannot be checked with mocks. They create their own `artisan_store_test` database and never touch your shop data. Set `TEST_DATABASE_URL` if your database is not the one from `docker-compose.yml`.

GitHub Actions runs lint, type checks, all tests and a production build on every pull request.

## What is covered

| Requirement | Where |
| --- | --- |
| Product catalog | `app/shop`, `lib/products.ts` |
| Cart: add, remove, change quantity | `lib/cart.ts`, `app/components/cart-provider.tsx` |
| Subtotal, shipping and total | `lib/pricing.ts` |
| Create and store orders with their items | `lib/orders.ts`, `db/migrations/003_create_orders.sql` |
| Stock limits and concurrent purchases | `createOrder` in `lib/orders.ts` |
| Server-side prices | `createOrder` in `lib/orders.ts` |
| Order statuses | `lib/order-status.ts`, `changeOrderStatus` in `lib/orders.ts` |

## How placing an order works

`POST /api/orders` receives product ids, quantities, the customer's details and the total they saw. In one transaction, the server:

1. Locks the ordered products with `SELECT ... FOR UPDATE`, always in id order.
2. Checks stock. If anything is short, it answers `409` and lists what is left.
3. Calculates the total from database prices. If it differs from what the customer saw, it answers `409` so they can check the new total first.
4. Saves the order and its items, and lowers the stock.

### Decisions

- **Row locks for concurrent purchases.** A second buyer of the last piece waits, then sees the updated stock. Locking in a fixed order prevents deadlocks between overlapping carts. A `CHECK (stock >= 0)` constraint is a second line of defence. The cost is that orders for the same product run one at a time, which is fine at this size.
- **A retry cannot order twice.** The checkout page sends an idempotency key. If the connection drops and the customer tries again, they get the order that was already created.
- **Money is whole cents.** This avoids rounding errors.
- **Order items copy the product's name and price.** Later catalog changes do not alter past orders.
- **The cart lives in the browser.** Only ids and quantities are stored there, and prices and stock are loaded from the server. This keeps guest checkout simple, but a cart does not follow a customer to another device. Adding to a cart does not reserve stock.
- **Statuses follow fixed steps.** An order goes from placed to shipped to delivered. It can be cancelled only before it ships, and that returns its items to stock.
- **Guest orders open by link.** Their ids are random, so the link acts as the key. Orders placed while signed in are visible only to that account.

### Left out

- Payment. Orders are saved without charging anyone.
- Taxes. Prices are treated as final. Shipping is a flat $8.00, and free from $100.00.
- An admin area. The `order:status` command stands in for it.
- Rate limiting and email confirmation.

## API

| Request | Response |
| --- | --- |
| `GET /api/products` | All products. Add `?ids=p1,p2` for specific ones. |
| `POST /api/orders` | `201` with `orderId`, or `200` if this checkout already created it. |

Errors have the form `{ "error": { "code", "message" } }`. The codes are `INVALID_REQUEST` (400), `OUT_OF_STOCK`, `PRICE_CHANGED` and `ALREADY_SUBMITTED` (409), and `INTERNAL_ERROR` (500).

## Project layout

```
app/              pages, API routes, server actions and components
lib/              cart, pricing, orders, products and accounts
db/migrations/    SQL migrations, applied in file name order
db/               migration runner, seed data and the order status command
tests/unit/       rules that need no database
tests/integration/  orders, API and accounts against PostgreSQL
```
