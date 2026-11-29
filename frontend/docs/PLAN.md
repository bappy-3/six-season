# Made in Six Season — implementation plan

Frontend-only demonstration of a Bangladesh B2B sourcing and export marketplace.
No backend, database, authentication or environment variables. All records are sample data.
The application lives in the repository's `frontend` folder.

## Delivery

One branch and pull request per phase, stacked: each branch starts from the previous one.
Merge in order (1 to 9).

| Phase | Branch | Scope |
| ----- | ------ | ----- |
| 1 | `phase-1-foundation` | Tooling, design tokens, brand, shared layout, UI primitives, cards, sample data |
| 2 | `phase-2-homepage` | Homepage |
| 3 | `phase-3-products` | Product marketplace and product detail |
| 4 | `phase-4-suppliers` | Supplier directory and profiles |
| 5 | `phase-5-rfq-registration` | RFQ, inquiry, supplier registration wizard |
| 6 | `phase-6-dashboards` | Buyer and supplier dashboards |
| 7 | `phase-7-admin` | Admin dashboard and moderation |
| 8 | `phase-8-polish` | Review, tests, accessibility, deployment notes |
| 9 | `phase-9-frontend-folder` | Application moved into `frontend/` |

## Stack

Next.js (App Router), React, TypeScript, Tailwind CSS v4, Lucide icons. UI primitives are
written in the repository, so there is no component-library dependency. Playwright and
axe-core are used for browser and accessibility checks during development only.

## Design direction

**Subject.** An export sourcing desk for Bangladeshi factories. The vocabulary is trade
paperwork: minimum order quantity, FOB price, lead time, port of loading.

**The one memorable idea.** Bangladesh counts six seasons, and the marketplace has six
export categories. The brand mark is a ring of six segments around a solid disc.
Everything else stays quiet.

### Colour

| Token | Hex | Use |
| ----- | --- | --- |
| Palash red | `#A3141F` | Primary actions, brand |
| Delta green | `#006A4E` | Secondary actions, trust states |
| Deep green | `#06382B` | Utility bar, footer |
| Ink | `#191E24` | Text |
| Mist grey | `#F4F5F6` | Page background bands |
| Jute amber | `#8A5A0B` | Sample-data and review notices only |

### Type

Archivo (variable weight and width). Headings are set slightly wide (`wdth` 110), which
recalls freight lettering; body text uses the normal width. Figures are tabular.
Scale: 12, 13, 14, 16, 18, 22, 28, 36, 46 px.

### Shape and space

- 4 px spacing base. Container 1280 px. Gutters 16 / 24 / 32 px.
- Radius follows hierarchy: controls 4 px, cards 6 px, overlays 10 px.
- Cards are separated by borders. Shadows are reserved for floating layers.

### Layout

Dense and left-aligned, like a trade catalogue.

```
| utility bar: sample-data notice                  buyer / supplier / admin |
| logo   [scope v][ search .......................][Search]  saved  [RFQ]  |
| [All categories]  Products  Suppliers  RFQ  About          Sell with us   |
```

Product cards read as a short trade sheet: photo, name, price range, MOQ, lead time,
supplier and location. Buyers compare on those figures, so they are always in the same
position.

### Rejected defaults

No all-caps eyebrow labels, gradient washes, glass effects, entrance animations,
identical heavily-rounded cards, or decorative charts.

## Data

`src/data` holds typed sample records. Suppliers, products, inquiries, RFQs and
dashboards reference the same ids. Visitor actions are kept in `localStorage` by a small
store and can be reset from the interface.

## Design skills

`frontend-design` was available and applied. `ui-ux-pro-max`, `impeccable` and
`vercel-react-best-practices` were not installed; their areas (design system choices,
critique and refinement, React performance practice) are covered by manual review.

## Added beyond the brief's route list

`/rfq` (public request flow), `/buyer/responses`, `/buyer/profile`, `/supplier/leads`,
`/admin/categories`, and the unlinked `/design-system` reference page.
