# GreenNest Technical Documentation

## Architecture

The React application is served by Vite during development or by the standalone Node server in `server/production.js` after building. Both use the local API in `server/api.js`. The API uses Node’s built-in SQLite module through `server/database.js`. Shared sample catalog and service data live in `shared/catalog.js`; city and partner helpers live in `shared/market.js`; sample reviews live in `shared/reviews.js`.

The database stores a workspace document in the `workspace` table. It contains vendor settings, admin settings, orders, bookings, reviews, customer updates and a revision number. Writes use a SQLite transaction. The frontend refreshes the shared snapshot approximately every five seconds.

## Main pages

| Route | Purpose |
| --- | --- |
| `/` and `/#collection` | Storefront and product filters |
| `/#/product/:id` | Product details, care notes and reviews |
| `/#/cart` and `/#/checkout` | Cart and demo checkout |
| `/#/booking` | Service, gardener and time selection |
| `/#/activity/orders`, `/#/activity/bookings` and `/#/activity/updates` | Browser-linked activity and status updates |
| `/#/wishlist` and `/#/profile` | Browser-stored favorites and sample profile |
| `/#/vendor` and `/#/admin` | Shared demo dashboards |
| `/#/partner-application` | Sample nursery or gardener application |

## Local API

| Method and path | Purpose |
| --- | --- |
| `GET /api/state` | Return the current demo workspace snapshot |
| `POST /api/action` | Apply an action and return the updated snapshot |

The action body contains `type` and `payload`. Supported types include `vendor.save`, `admin.save`, `order.create`, `order.status`, `booking.create`, `booking.status` and `review.create`, `application.create`, `application.review`, `application.resubmit` and `order.vendorStatus`. Dashboard saves include the previous section data so a stale edit can be reported. Orders use catalog prices and update stock. Orders contain one city and track each nursery’s status and item totals. Bookings use the selected gardener’s price and slots and check whether that gardener and time are already occupied. Approved applications are included in the partner directory. Review actions record checklist results, notes and a date. Requested changes can be resubmitted, preserving earlier review notes. Older records without a city use Ahmedabad, and older products without a provider use GreenNest Nursery.

## Storage

The local database is created at `server/data/greennest.sqlite`. Browser storage holds the cart, wishlist, sample profile, update read state and references to activity created in that browser. Status changes create update records in the database. Delivery form values are not persisted. Existing browser-only records from earlier versions are not automatically imported.

## Run and verify

Use Node.js 22.13 or newer. In the project terminal run

```sh
npm install
npm run dev
```

Open the address printed in the terminal. Run `npm test`, `npm run lint` and `npm run build` to check the project. For the standalone build, run

```sh
npm run build
npm start
```

The server defaults to `http://127.0.0.1:3000`. Set `PORT`, `HOST` or `GREENNEST_DATA_FILE` to override the listening address or SQLite file location. The runtime uses the built `dist` directory plus `server` and `shared`. `npm run preview` remains available for a Vite preview. Node 22 may show an experimental SQLite warning.

## Current limitations

The API is supplied by the Vite development and preview servers or the standalone Node server. A static-only host will not provide it. The current project has visual account screens and a shared demo workspace. The in-app update feed is linked to browser activity references. There are no real account-linked notifications, payment processing or saved delivery addresses. Partner workspaces and approval are local demos. Business evidence is reviewed manually outside the app. Independent verification and real accounts are not implemented. A local test sent 12 simultaneous requests for one slot and accepted one booking. Capacity across multiple server processes and public deployment have not been validated.

## Verification

Automated tests cover the standalone server, simultaneous booking requests, order totals and stock, booking conflicts and status, dashboard edits, review persistence, product filtering and sorting, city boundaries, partner applications and per-partner booking settings. See `TESTING.md` for a manual walkthrough. The local production build and lint checks passed during the final review.
