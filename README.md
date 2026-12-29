# GreenNest

GreenNest is a plant nursery storefront and gardening-service demo built with React, Vite and SQLite.

## Open the project in VS Code

Open the `green-nest` folder in VS Code and open its terminal. Use Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Open the address printed in the terminal, usually http://localhost:5173. If the server is already running, stop it with Control + C before starting it again.

## Explore the pages

| Page | Local address |
| --- | --- |
| Storefront and filters | http://localhost:5173/#collection |
| Product details and reviews | http://localhost:5173/#/product/1 |
| Wishlist | http://localhost:5173/#/wishlist |
| Shopping cart | http://localhost:5173/#/cart |
| Gardener booking | http://localhost:5173/#/booking |
| Orders and bookings | http://localhost:5173/#/activity/orders |
| Customer updates | http://localhost:5173/#/activity/updates |
| Profile preview | http://localhost:5173/#/profile |
| Vendor dashboard | http://localhost:5173/#/vendor |
| Admin dashboard | http://localhost:5173/#/admin |
| Partner application | http://localhost:5173/#/partner-application |

Add a plant to the cart to start the demo checkout. The checkout page is available at http://localhost:5173/#/checkout once the cart contains an item.

## Try city and partner support

Choose Ahmedabad, Bengaluru or Hyderabad using Shopping city. The storefront and gardener booking options follow that city. The cart must contain products from one city.

Submit a sample nursery or gardener application on the Partner application page. Include the operating area, business description and whether registration evidence is available. Do not enter private documents or registration numbers. In Admin dashboard, open Applications and select Review. Record the manual checklist and approve, reject or request changes with a note. The applicant can edit and resubmit from the same browser. Approved partners appear in the Vendor dashboard’s Partner workspace selector. A nursery can add listings and manage its orders. A gardener can edit service prices and time slots and manage bookings. Use sample names and details throughout.

## Data and demo limits

The Vite development server and standalone Node server supply the API. Catalog changes, reviews, demo orders, stock, bookings, customer updates, partner applications and dashboard changes are stored in `server/data/greennest.sqlite`. Connected browsers refresh shared data about every five seconds. The cart, wishlist, sample profile, activity IDs and update read state stay in the browser. Updates appear in the app for activity created in that browser.

Partner approval records a manual review checklist in the local demo. GreenNest does not independently verify business evidence. Partner workspaces are shared sample views. Login and signup are visual previews. The profile is a sample stored in the browser. Orders and bookings are demos, delivery details are not saved, and payments are not processed. This is a local learning project. The standalone build does not provide real accounts or a public production deployment.

The database is created on first use. Earlier browser-only demo records are not imported automatically. To start with fresh demo data, stop the server and remove the database file only if you want to discard its records.

## Run checks

```sh
npm test
npm run lint
npm run build
npm run performance
```

## Run the standalone build

From the project folder run

```sh
npm run build
npm start
```

Open http://127.0.0.1:3000. The standalone Node server serves the built pages and local API without Vite. Stop it with Control + C. You can also use `npm run preview` for a Vite build preview.

The optional `PORT` and `HOST` environment values select the listening address. `GREENNEST_DATA_FILE` selects the SQLite file location. By default the server uses `server/data/greennest.sqlite`. Keep the data file when restarting to retain demo records. Node 22 may print an experimental SQLite warning.

The standalone build is for local evaluation. Public deployment still needs the account and role-access requirements in the project brief.

See [TESTING.md](./TESTING.md) for a manual walkthrough, [PRD.md](./PRD.md) for product requirements and [TECHNICAL.md](./TECHNICAL.md) for the architecture and API.

See [PERFORMANCE.md](./PERFORMANCE.md) for local timing results, bundle budgets and the limits of the measurements.
