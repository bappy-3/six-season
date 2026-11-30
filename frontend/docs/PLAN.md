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
| `green-700` Forest green | `#075B46` | Primary brand colour and primary actions |
| `green-900` Deep green | `#063B30` | Dark bands and footer |
| `accent-500` Flag red | `#D62839` | Secondary brand colour, after the Bangladesh flag |
| `ink` Charcoal | `#17251F` | Text |
| Secondary text | `#5E6C65` | Supporting text, dark enough for 4.5:1 contrast |
| `grey-50` Warm white | `#F8F8F5` | Page and section background |
| Subtle border | `#E8EBE7` | Dividers |
| `danger-700` | `#9F1A29` | Errors and destructive actions, always with an icon or words |
| Jute amber | `#855709` | Sample-data and review notices only |

Where flag red appears, and nowhere else:

- Starting or sending a request for quotation (`accent` button).
- The current place: navigation underline, tabs, sidebar marker, current page number.
- Counts, saved items and map pins.
- A few hover states: the quote button on a product card, section links, row arrows.
- Identity: the disc in the logo and the short stroke on the home hero's caption rule.

Red is never a large background and is not set as text on green.

### Type

Manrope for headings, Inter for body text. Figures are tabular.
Scale: 12, 13, 14, 16, 19, 23, 28, 36, 52 px. Headings are semibold; only the hero headline
is bold. It is sized from its panel (up to 50 px) so that it holds two lines on desktop.

### Shape and space

- 4 px spacing base. Container 1440 px. Gutters 16 / 24 / 32 / 40 px.
- Radius follows hierarchy: controls 6 px, images and rows 10 px, panels 14 px.
- Whitespace and tonal bands separate content. Borders are for dense data and form fields;
  shadows are for floating menus only.
- Controls: 48 px for primary actions, 44 px standard, 36 px inside cards on desktop.
- Icons: Lucide only, 1.75 stroke, 14 px in badges, 16 px in controls, 20 px in the header.
  An icon appears only where it names an action or a state.

### Layout

Left-aligned, organised like a trade catalogue with generous space between groups.

```
| utility bar: sample-data notice                  buyer / supplier / admin |
| logo   [scope v][ search .......................][Search]  saved  [RFQ]  |
| [All categories]  Products  Suppliers  RFQ  About          Sell with us   |
```

Product cards read as a short trade sheet: photo, name, price range, MOQ, lead time,
supplier and location. Buyers compare on those figures, so they are always in the same
position.

### Rejected defaults

No all-caps eyebrow labels, decorative gradients, entrance animations, identical bordered
cards or decorative charts. The one gradient is the shade that keeps the hero text
readable over its photograph.

## Data

`src/data` holds typed sample records. Suppliers, products, inquiries, RFQs and
dashboards reference the same ids. Visitor actions are kept in `localStorage` by a small
store and can be reset from the interface.

## Design skills

`frontend-design` guided the first build; `ui-ux-pro-max` and `dataviz` were added for
the home page and dashboard redesign. The project's own brief takes priority over their
default palettes and typefaces.

## Added beyond the brief's route list

`/rfq` (public request flow), `/buyer/responses`, `/buyer/profile`, `/supplier/leads`,
`/admin/categories`, and the unlinked `/design-system` reference page.
