# GreenNest Product Requirements Document

## Product overview

GreenNest is a responsive web marketplace concept for buying plants and gardening supplies and scheduling local gardening services. The project brief is Unified Mentor’s GreenNest – Online Nursery & Gardening Services Platform.

## Problem

Customers can find it difficult to compare local nursery stock, prices and gardener availability. Manual coordination makes orders and service scheduling hard to track.

## Goals

- Help customers discover plants, seeds, planters and tools with prices, stock and care information.
- Let customers prepare an order or choose a gardening service, gardener, date and time.
- Give vendors a place to manage listings, service slots, pricing and requests.
- Give administrators a place to review applications, manage the catalog and monitor activity.

## Users and journeys

### Customer

Choose a shopping city, browse or search its catalog, filter results and open a product’s care details. Save favorites, add products to the cart and complete a demo checkout. Alternatively, choose a gardening service and available time. View activity and in-app status updates, and submit a sample review.

### Nursery or gardener

Submit a sample partner application for a city. After admin approval, select the partner workspace to edit listing prices and stock, adjust service pricing and available time slots, review orders and bookings, and update their status. View completed demo value in the earnings report.

### Administrator

Review sample nursery and gardener applications, manage category and product visibility, monitor orders and bookings, record and update demo complaints, and inspect platform totals.

## Current scope

The current implementation is a local learning demo. Catalog, review, order, booking and dashboard changes are stored in SQLite. Cart, wishlist, sample profile and activity references stay in the browser. Customer login and signup are visual previews. Partner applications support pending, changes requested, approved and rejected review states. Administrators record a manual business review checklist and notes. Applicants can resubmit requested changes from the original browser. Approved partners appear in shared demo workspaces. Products and gardeners are associated with Ahmedabad, Bengaluru or Hyderabad. Delivery details are not stored and payments are not processed.

## Acceptance criteria

- A visitor can browse, search, filter and open product details with care instructions.
- A demo checkout records an order and reduces stock. Products in an order come from one city, and each nursery sees its own items and status.
- An approved sample partner appears in the vendor workspace selector. City selection filters products and gardeners.
- A demo booking records a service, gardener, date and time, and prevents the same gardener from taking an occupied slot.
- Vendor and admin views show shared demo records and can update supported statuses.
- A customer can view the activity references saved in the same browser.
- The interface remains usable on narrow screens.

## Measures from the brief

| Measure | Current coverage |
| --- | --- |
| Registered users | Not measured. Accounts are visual previews. |
| Listed products and services | Catalog and service counts are available from demo data. |
| Order conversion | Not measured. Visit and conversion events are not collected. |
| Booking completion | Completed bookings can be counted from status records. |
| Vendor participation | Sample applications and approved partner workspaces are available. Active vendor counts are not tracked. |

## Outstanding work

The demo includes city-specific catalogs, gardener selection and sample partner applications with admin approval or rejection. Independent verification of business evidence and real accounts remain unimplemented. Local production-preview timings were below three seconds in the measured runs. A standalone Node build runs locally, and a single-process test accepted one of 12 simultaneous requests for the same slot. Public deployment, representative device and network measurements, and broader booking capacity still need acceptance checks. See `PERFORMANCE.md`. In-app updates and separate outdoor plant and seed categories are available in the local demo.

## Exclusions

Native mobile apps, international shipping, automated irrigation and advanced plant diagnosis are outside the brief’s current scope. Online payments and subscriptions are listed as future enhancements.
