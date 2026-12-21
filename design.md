# E-Commerce Admin — Design System

This document defines the visual design tokens, color palette, typography, layout, and component styles used in the application (sourced from `frontend/src/styles.css`).

---

## 1. Color Palette

### Surfaces & Backgrounds

| Token / Usage | Hex | Description |
|---|---|---|
| Page Background | `#f9fafb` | Light gray canvas (`body`) |
| Surface / Card / Table | `#ffffff` (`#fff`) | Crisp white for `.card` and `.grid` |
| Header Background | `#111827` | Dark slate/charcoal top bar (`header`) |

### Text & Borders

| Token / Usage | Hex | Description |
|---|---|---|
| Primary Text | `#1f2937` | Dark gray body text |
| Header Text (Active) | `#ffffff` (`#fff`) | White active nav link & title |
| Header Text (Inactive) | `#9ca3af` | Muted gray nav links |
| Border / Divider | `#e5e7eb` | Subtle gray for table rows & card borders |
| Error / Alert Text | `#b91c1c` | Crimson red (`[role='alert']`) |

### Status Badge Colors

| Status | Background Hex | Class |
|---|---|---|
| Default / Pending | `#e5e7eb` | `.badge` |
| Delivered | `#d1fae5` | `.badge-delivered` |
| Cancelled | `#fee2e2` | `.badge-cancelled` |
| Shipped | `#dbeafe` | `.badge-shipped` |
| Processing | `#fef3c7` | `.badge-processing` |

---

## 2. Typography

- **Font Family**: `system-ui, sans-serif`
- **Metric / KPI Value (`.metric`)**: `2rem`, `margin: 0`
- **Filter Labels (`.filters label`)**: `0.85rem`
- **Status Badges (`.badge`)**: `0.8rem`
- **Active Nav Link (`header a.active`)**: `font-weight: 600`
- **Sortable Table Headers (`.sort`)**: `font-weight: 600`

---

## 3. Layout & Spacing

- **Page Container (`main`)**: `max-width: 1100px`, `margin: 0 auto`, `padding: 1.5rem`
- **Header (`header`)**: `display: flex`, `align-items: center`, `gap: 2rem`, `padding: 0.75rem 1.5rem`
- **Header Nav (`header nav`)**: `display: flex`, `gap: 1rem`
- **Filter Bar (`.filters`)**: `display: flex`, `gap: 1rem`, `margin-bottom: 1rem`
- **Filter Label Stack (`.filters label`)**: `display: flex`, `flex-direction: column`, `gap: 0.25rem`
- **KPI Cards Row (`.cards`)**: `display: flex`, `gap: 1rem`
- **Pagination (`.pagination`)**: `display: flex`, `gap: 1rem`, `align-items: center`, `justify-content: flex-end`, `margin-top: 1rem`

---

## 4. Components

- **Card (`.card`)**: `#fff` background, `1rem 1.5rem` padding, `8px` border radius, `1px solid #e5e7eb` border.
- **Data Table (`.grid`)**: `100%` width, `border-collapse: collapse`, `#fff` background; cells (`th`, `td`) use `0.5rem 0.75rem` padding, `1px solid #e5e7eb` bottom border, `text-align: left`.
- **Status Badge (`.badge`)**: `0.1rem 0.5rem` padding, `999px` pill border radius.
- **Sortable Header Button (`.sort`)**: `all: unset`, `cursor: pointer`, `font-weight: 600`.
