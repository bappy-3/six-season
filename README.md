# Made in Six Season

Frontend-only demonstration of a Bangladesh-based B2B sourcing and export marketplace.
**All companies, products, prices, statistics and transactions are fictional sample data.**

There is no backend, database, authentication, API key or environment variable. Visitor
actions are kept in the browser's `localStorage` and can be cleared with **Reset demo
data** in the footer.

## Run locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

## Checks

```bash
npm run check        # lint, type check and production build
npx playwright install chromium
npm run test:e2e     # browser tests, run after a build
```

## Layout

```
src/app          routes
src/components   brand, layout, ui and marketplace components
src/data         typed sample records
src/lib          demo store, formatting, search
public/images    local, openly licensed photography
docs             plan and image credits
```
