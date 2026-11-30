# Design system rollout: audit and checklist

Scope: extend the home page's visual language to every page. Frontend only. No change to
business logic, data, routes or behaviour: `src/lib` and `src/data` stay untouched.

Method: every route and the main overlays were captured at 1440 px and 390 px, and the
source was searched for repeated and conflicting styles.

## Route inventory

| Area | Route | Main component | Phase | Done |
| ---- | ----- | -------------- | ----- | ---- |
| Public | `/` | `components/home/*` | reference | [x] |
| Public | `/products` | `products/product-listing` | 4 | [x] |
| Public | `/products/[slug]` | `products/product-detail` | 4 | [x] |
| Public | `/suppliers` | `suppliers/supplier-directory` | 4 | [x] |
| Public | `/suppliers/[slug]` | `suppliers/supplier-profile` | 4 | [x] |
| Public | `/about` | `app/(market)/about` | 4 | [x] |
| Public | `/rfq` | `forms/rfq-flow`, `forms/wizard` | 4 | [x] |
| Reference | `/design-system` | `app/(market)/design-system` | 4 | [x] |
| Buyer | `/buyer` | `buyer/overview` | 5 | [x] |
| Buyer | `/buyer/saved-products` | `buyer/saved-products` | 5 | [x] |
| Buyer | `/buyer/inquiries` | `workspace/inquiry-workspace` | 5 | [x] |
| Buyer | `/buyer/rfqs` | `buyer/rfqs` | 5 | [x] |
| Buyer | `/buyer/responses` | `buyer/responses` | 5 | [x] |
| Buyer | `/buyer/profile` | `buyer/profile` | 5 | [x] |
| Supplier | `/supplier` | `supplier/overview` | 6 | [x] |
| Supplier | `/supplier/products` | `supplier/products`, `supplier/product-editor` | 6 | [x] |
| Supplier | `/supplier/inquiries` | `workspace/inquiry-workspace` | 6 | [x] |
| Supplier | `/supplier/leads` | `supplier/leads` | 6 | [x] |
| Supplier | `/supplier/company` | `supplier/company` | 6 | [x] |
| Supplier | `/supplier/verification` | `supplier/verification` | 6 | [x] |
| Admin | `/admin` | `admin/overview` | 7 | [x] |
| Admin | `/admin/suppliers` | `admin/suppliers` | 7 | [x] |
| Admin | `/admin/products` | `admin/products` | 7 | [x] |
| Admin | `/admin/rfqs` | `admin/rfqs` | 7 | [x] |
| Admin | `/admin/categories` | `admin/categories` | 7 | [x] |
| Admin | `/admin/analytics` | `admin/analytics`, `charts/*` | 7 | [x] |
| Onboarding | `/supplier/register` | `forms/registration-wizard` | 8 | [x] |
| System | not found | `app/not-found` | 8 | [x] |
| System | error | `app/error` | 8 | [x] |

Overlays: product editor, send quotation, supplier application, request drawer, reset
confirmation, notifications, mobile menus, toasts and form errors.

### Authentication

**There are no authentication pages.** The project is a demonstration without accounts or
sign-in, and the brief says to keep existing routes and permissions, so none are created.
Phase 8 covers the supplier registration flow (the only account-like journey) and the
system pages instead.

## Shared components

| Group | Files |
| ----- | ----- |
| Layout | `layout/site-header`, `site-footer`, `search-bar`, `category-menu`; `workspace/shell`, `top-bar`, `notifications` |
| Controls | `ui/button`, `ui/form`, `ui/pagination`, `ui/filter-chip`, `ui/filter-group`, `workspace/ui` (segmented control) |
| Content | `workspace/ui` (page header, panel, figures), `workspace/data-table`, `market/*` cards |
| Feedback | `ui/dialog`, `ui/toast`, `ui/empty-state`, `ui/page-skeleton`, `ui/badge` |

## Findings

| # | Finding | Evidence | Fixed in |
| - | ------- | -------- | -------- |
| 1 | No named type roles (fixed). Headings use about 30 different class combinations | `h1`–`h4` class survey | 2 |
| 2 | Headings are bold across the app but semibold on the home page (fixed) | 78 uses of `font-bold` | 2 |
| 3 | The same bordered white box is rebuilt by hand about 25 times (shared `surface` added) | `rounded-md border border-grey-200 bg-white` | 3 |
| 4 | Public pages and dashboards each build their own page title block | `PageHeader` is workspace only | 3 |
| 5 | Control heights vary: 32, 36, 40, 44 and 48 px with no rule (fixed) | buttons, filters, segmented control | 2, 3 |
| 6 | Segmented control and view toggle use a black selected state found nowhere else (fixed) | `workspace/ui`, listing toolbar | 3 |
| 7 | Icons drawn at an off-scale 18 px in 17 places (fixed) | `size-4.5` | 3 |
| 8 | Decorative icons remain: dashboard figures, empty states, response list, location lines | visual audit | 3–7 |
| 9 | Bug: the reset confirmation title turns amber, inheriting from the notice it opens from (fixed) | `ui/dialog` | 3 |
| 10 | No route loading state (fixed) | no `loading.tsx` | 3 |
| 11 | Dashboards stack three bars (title, figures, demo notice) before content (fixed) | `workspace/top-bar` | 3 |
| 12 | Filter panels are headed by a heavy black rule; toolbars sit in grey boxes (fixed) | listing and directory | 4 |
| 13 | Product and supplier detail pages use boxed grids and coloured side bars (fixed) | detail pages | 4 |
| 14 | Dashboard pages are walls of bordered panels with ruled headers (fixed) | buyer, supplier, admin | 5–7 |
| 15 | Error and not-found pages carry none of the identity (fixed) | system pages | 8 |

## Phases

Each phase is one branch and pull request, stacked on the previous one.

| Phase | Branch | Scope |
| ----- | ------ | ----- |
| 1 | `ds-1-audit` | This audit |
| 2 | `ds-2-tokens` | Design tokens and typography |
| 3 | `ds-3-components` | Shared components |
| 4 | `ds-4-marketplace` | Public marketplace pages |
| 5 | `ds-5-buyer` | Buyer center |
| 6 | `ds-6-supplier` | Supplier center |
| 7 | `ds-7-admin` | Admin |
| 8 | `ds-8-onboarding` | Supplier registration and system pages |
| 9 | `ds-9-review` | Responsive, accessibility and consistency review |
