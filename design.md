# E-Commerce Admin — Design Document

## 1. Overview

**E-Commerce Admin** is a full-stack web application for managing an e-commerce store's orders and customers, along with an overview dashboard. It is organized as an npm workspaces monorepo with a React/Vite frontend and an Express/SQLite backend.

---

## 2. Architecture

### Monorepo Structure

```
e-commerce-app/
├── backend/          # Express + TypeScript + SQLite (better-sqlite3) API
├── frontend/         # React + TypeScript + Vite SPA
├── package.json      # npm workspaces root
└── design.md         # This document
```

### Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript (`tsx` in dev) |
| Database | SQLite via `better-sqlite3` |
| Testing | Vitest, React Testing Library, Supertest |

---

## 3. Backend Design (`backend/`)

### Layered Architecture

The backend follows a standard layered pattern:

- **`src/routes/`** — Express route definitions mapping HTTP endpoints to controllers.
- **`src/controllers/`** — Request parsing, validation, and HTTP response formatting.
- **`src/services/`** — Business logic and coordination between repositories.
- **`src/repositories/`** — Data access layer executing SQLite queries via `better-sqlite3`.
- **`src/db/`** — Database connection, schema initialization, and seed data.
- **`src/middleware/`** — Error handling and request middleware.
- **`src/types/`** — Shared TypeScript interfaces and DTOs.

### API Endpoints

- `GET /orders` — List orders (proxied via `/api/orders`).
- `GET /orders/:id` — Get a single order by ID (proxied via `/api/orders/:id`).
- `GET /customers` — List customers (proxied via `/api/customers`).

*(All frontend `/api/*` requests are proxied by Vite to the backend server.)*

---

## 4. Frontend Design (`frontend/`)

### Structure

- **`src/pages/`** — Top-level route views (`DashboardPage`, `OrdersPage`, `CustomersPage`).
- **`src/components/`** — Reusable UI components (sidebar navigation, tables, modals, forms, status badges).
- **`src/api/`** — Typed HTTP client functions for communicating with the backend.
- **`src/hooks/`** — Custom React hooks for data fetching and state management.
- **`src/types/`** — Frontend TypeScript types.
- **`src/utils/`** — Formatting and helper utilities.
- **`src/styles.css`** — Application styling.

### Navigation & Layout

- **Left Sidebar**: Persistent navigation (`E-Commerce Admin`) with links to **Dashboard**, **Orders**, and **Customers**.
- **Main Content Area**: Displays the active page header, action/filter bar (search, dropdown filters, "+ Add ..." CTA), and data table or summary cards.

---

## 5. Testing Strategy

- **Backend**: Integration tests using `vitest` and `supertest` against the Express app.
- **Frontend**: Component and unit tests using `vitest`, `@testing-library/react`, and `jsdom`.
- **Root script**: `npm test` runs tests across all workspaces (`npm test -ws`).
