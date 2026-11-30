# Design system

One identity across the marketplace, the buyer and supplier centers and the admin demo.
Layouts differ; type, colour, shape, controls and icons do not. Tokens live in
`src/app/globals.css`; the live reference is `/design-system`.

## Typography

Manrope for headings, Inter for body text. Figures are tabular.

| Role | Size / weight | Use |
| ---- | ------------- | --- |
| `type-display` | 36 to 52 px, 700 | Opening headline of a marketing page |
| `type-section` | 28 to 36 px, 600 | Sections of a marketing page |
| `type-page` | 28 px, 600 | Page titles everywhere |
| `type-heading` | 23 px, 600 | Major blocks within a page |
| `type-subheading` | 19 px, 600 | Smaller blocks |
| `type-title` | 16 px, 600 | Panels, cards, list entries |
| `type-lead` | 16 px, 400, secondary | The sentence under a title |
| body | 14 px, 400 | Default |
| `text-sm` | 13 px | Labels (500) and supporting text |
| `text-xs` | 12 px | Metadata |

Weights: 400 body, 500 labels and card names, 600 headings and emphasis. 700 is used
only for the display headline and the logo.

## Colour

| Token | Hex | Use |
| ----- | --- | --- |
| `green-700` | `#075B46` | Primary brand colour and primary actions |
| `green-900` | `#063B30` | Sidebars, dark bands, footer |
| `accent-500` | `#D62839` | Flag red, the secondary brand colour |
| `ink` | `#17251F` | Main text |
| `grey-500` | `#5E6C65` | Secondary text |
| `canvas` | `#F8F8F5` | Page background in dashboards and tonal bands |
| `surface` | `#FFFFFF` | Panels, controls, menus |
| `line` | `#E8EBE7` | Dividers |
| `line-strong` | `#D3D9D3` | Control borders |
| `danger-700` | `#9F1A29` | Errors and destructive actions, with an icon or words |
| `amber-700` | `#855709` | Sample-data and review notices |

The brief's secondary text colour, `#718078`, reaches only about 4.2:1 on white, below
the 4.5:1 needed for small text, so a darker shade is used.

Flag red appears only for: starting or sending a request for quotation; the current
place in navigation, tabs and pagination; counts, saved items and map pins; a few hover
states; and the logo and home hero accents. Never as a large background, never as text
on green.

## Space, shape and depth

- 4 px base. Common steps: 8, 12, 16, 24, 32, 48, 64, 96 px.
- Page width 1440 px; gutters 16 / 24 / 32 / 40 px.
- Radius: 6 px controls, 10 px images and rows, 14 px panels.
- Separate content with space and tone first. Borders belong to controls and data rows.
- Shadow (`shadow-float`) is for things that float: menus, dialogs, toasts.

## Controls

| Token | Height | Use |
| ----- | ------ | --- |
| `control-sm` | 36 px (40 px on touch widths) | Inside cards, tables and filters |
| `control-md` | 44 px | Standard buttons and every form field |
| `control-lg` | 48 px | Primary actions and the header |

## Icons

Lucide only, 1.75 stroke. `icon-sm` 14 px in badges, `icon-md` 16 px in controls,
`icon-lg` 20 px in navigation. An icon appears only where it names an action or a state.

## Breakpoints

`xs` 480, `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 px. Dashboards show the
sidebar from `lg`.
