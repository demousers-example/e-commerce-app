# E-Commerce Admin (coding-assistant benchmark)

A deliberately small, incomplete full-stack app for evaluating AI coding agents.

- `backend/` – Node + Express + TypeScript + SQLite (better-sqlite3). Layers: routes → controllers → services → repositories → db.
- `frontend/` – React + TypeScript + Vite. Layers: pages → hooks → api client (`src/api`).

## Endpoints
`GET /orders` (page, pageSize, sortBy, sortDir, status, search), `GET /orders/:id`, `GET /customers`.

## Scripts (repo root)
`npm install`, `npm run build`, `npm test`, `npm run dev:backend` (API on :4000), `npm run dev:frontend` (proxies `/api`).

## Intentionally not implemented
No order details panel, no row selection, nothing in the UI calls `GET /orders/:id`, and there is no `GET /health` endpoint.
