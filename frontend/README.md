# Made in Six Season: frontend

A frontend-only demonstration of a Bangladesh-based B2B sourcing
and export marketplace.

> All companies, products, prices, statistics and transactions are **fictional sample
> data**. No supplier has been verified and no form sends information anywhere.

There is no backend, database, authentication, API key or environment variable. Visitor
actions are kept in the browser's `localStorage` and can be cleared with **Reset demo
data**.

## Run locally

Requires Node.js 20.9 or newer. Run every command from this `frontend` folder.

```bash
npm install
npm run dev          # http://localhost:3000
```

## Pages

| Area | Routes |
| ---- | ------ |
| Marketplace | `/`, `/products`, `/products/[slug]`, `/suppliers`, `/suppliers/[slug]`, `/about`, `/rfq` |
| Onboarding | `/supplier/register` |
| Buyer center | `/buyer`, `/buyer/saved-products`, `/buyer/inquiries`, `/buyer/rfqs`, `/buyer/responses`, `/buyer/profile` |
| Supplier center | `/supplier`, `/supplier/products`, `/supplier/inquiries`, `/supplier/leads`, `/supplier/company`, `/supplier/verification` |
| Admin demo | `/admin`, `/admin/suppliers`, `/admin/products`, `/admin/rfqs`, `/admin/categories`, `/admin/analytics` |
| Reference | `/design-system` (not linked from the site) |

The supplier center shows the sample company *Borsha Jute Works*; the buyer center shows
the sample importer *Northharbour Imports*.

## Checks

```bash
npm run check                      # lint, type check, production build
npx playwright install chromium    # once
npm run test:e2e                   # browser tests; run after a build
```

The browser tests cover the demo journeys on desktop and phone, automated accessibility
rules on every page and the main open states, internal links, images, and horizontal
overflow from 320 to 1920 px.

## Project layout

```
src/app          routes: (market) for the public site, (workspace) for dashboards
src/components   brand, layout, ui, market, and one folder per feature
src/data         typed sample records
src/lib          demo store, filters, validation, formatting
public/images    local, openly licensed photography
tests/e2e        Playwright tests
docs             plan, deployment, presentation guide, image credits
```

To change the sample content, edit the files in `src/data`.

## Documents

- [Deploying to Vercel](docs/DEPLOYMENT.md)
- [Client presentation guide](docs/PRESENTATION_GUIDE.md)
- [Design and implementation plan](docs/PLAN.md)
- [Image credits](docs/IMAGE_CREDITS.md)

## What a live platform would still need

Accounts and permissions, a database, document upload and review, a real verification
process, messaging and notifications, search infrastructure, supplier-owned photography,
legal pages, and security and privacy review.
