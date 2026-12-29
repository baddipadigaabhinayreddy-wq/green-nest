# GreenNest submission review

GreenNest is a local plant marketplace and gardening-service application built with React, Node.js and SQLite. This package is a working prototype for mentor review. It does not yet meet every requirement in the project brief.

## Run the project

Use Node.js 22.13 or newer. From the project folder run

```sh
npm install
npm run build
npm start
```

Open http://127.0.0.1:3000. Keep the terminal running while using the app. Press Control + C to stop it.

For development, use `npm run dev`. Run `npm test`, `npm run lint` and `npm run performance` for the automated checks.

## Requirements checklist

The original [Unified Mentor instructions](https://projects.unifiedmentor.com/project_instructions?id=29838) are the reference for this checklist.

| Requirement | Current evidence |
| --- | --- |
| Responsive catalog, search, filters and care details | Implemented in the local app. See screenshots 01 and 02. |
| Cart and ordering | Demo checkout records orders and updates stock in SQLite. Delivery details are not saved and payments are not processed. See 07 and 08. |
| Gardener selection and scheduling | Local booking supports services, dates, times and status changes. See 03. |
| User history, feedback and updates | Available for activity created in the same browser. Reviews and status updates use the local database. |
| Nursery and gardener management | Partner application, manual review checklist, listings, service prices and slots, requests and demo earnings are available in shared workspaces. See 04 and 06. |
| Admin dashboard | Local catalog visibility, application reviews, order and booking monitoring, complaints and reports. See 05. |
| User registration and login | Visual previews only. Real accounts are unfinished. |
| Role-based access | Shared demo workspaces only. Role-based access is unfinished. |
| Verified gardeners | The app records manual review decisions. It does not independently verify business evidence. |
| Multiple cities and vendors | Sample data and city-specific browsing for Ahmedabad, Bengaluru and Hyderabad. |
| Page load and concurrent bookings | Local timing observations and a single-process test of 12 simultaneous requests for one slot are documented in PERFORMANCE.md. Broader capacity and deployed-device performance remain untested. |
| PRD and technical documentation | See PRD.md and TECHNICAL.md. |
| Deployment-ready build | A standalone Node server runs the built app locally. Public deployment and the account/access requirements remain unfinished. |

The suggested technology stack in the brief is optional. This implementation uses Node's built-in SQLite rather than the suggested database options.

## Three-minute demonstration

1. Open the storefront and change Shopping city. Show the categories, search and filters.
2. Open Monstera Deliciosa to show care information and add it to the cart.
3. Open the cart and continue to demo checkout. Use sample details if completing an order.
4. Open Book a gardener, choose a service and inspect available dates and times.
5. Open Vendor dashboard and show the partner workspace selector. Open Admin dashboard and show Applications, Catalog and Reports.
6. Open Partner application to explain the manual review and resubmission flow. State the current account and deployment limitations.

## Screenshot guide

- [01 Storefront](screenshots/01-storefront.jpg)
- [02 Product details](screenshots/02-product-details.jpg)
- [03 Gardener booking](screenshots/03-gardener-booking.jpg)
- [04 Vendor dashboard](screenshots/04-vendor-dashboard.jpg)
- [05 Admin dashboard](screenshots/05-admin-dashboard.jpg)
- [06 Partner application](screenshots/06-partner-application.jpg)
- [07 Shopping cart](screenshots/07-shopping-cart.jpg)
- [08 Demo checkout](screenshots/08-demo-checkout.jpg)

Screenshots use a separate local preview with sample data. No live submission has been made. Ask your mentor whether a prototype with the listed gaps is acceptable before submitting it as complete.
