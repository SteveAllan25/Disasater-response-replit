# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Kenya Disaster Response & Early Warning Decision Support System (KE-DRESS).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, Recharts, React-Leaflet (Leaflet maps), React Hook Form, Shadcn UI
- **ML Prediction**: Rule-based risk scoring engine (Flood, Drought, Landslide, Storm detection) in Express

## Project: KE-DRESS

AI-powered disaster response and early warning decision support system for Kenyan communities.

### Features
- **Dashboard**: Real-time stats, disaster frequency bar chart, weather panel, county risk watchlist
- **Interactive Map**: Leaflet map of Kenya with color-coded high-risk zones (red/orange/green circles) and incident pins
- **Active Alerts**: Live alerts from 47 Kenyan counties with recommended actions, emergency contacts, and acknowledge functionality
- **Incident Reporting**: Community incident report form with all 47 Kenya counties, hazard types, severity, GPS coordinates
- **Decision Support (AI)**: Risk prediction form (Random Forest-inspired rule engine) + evacuation routes panel
- **REST API**: `/predict`, `/report`, `/reports`, `/alerts`, `/evacuation-routes`, `/weather`, `/dashboard/stats`, `/high-risk-zones`

### Database Tables
- `predictions` — ML risk predictions per county
- `reports` — Community incident reports
- `alerts` — Active warning alerts with emergency contacts
- `evacuation_routes` — Pre-defined safe evacuation paths

### Seeding
Run `pnpm --filter @workspace/scripts run seed-disaster-data` to seed the database with realistic Kenyan disaster scenario data.

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (backend)
│   └── disaster-response/  # React + Vite web app (frontend, preview path: /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
│   └── src/seed-disaster-data.ts  # Database seeder
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/disaster-response` (`@workspace/disaster-response`)

React + Vite frontend. Serves at `/` (root preview path).

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/`.
- Routes: predict.ts, reports.ts, alerts.ts, evacuation-routes.ts, weather.ts, dashboard.ts, high-risk-zones.ts, health.ts

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.
- Schema: predictions.ts, reports.ts, alerts.ts, evacuation-routes.ts
- `pnpm --filter @workspace/db run push` — apply schema changes to DB

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`). Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client.

### `scripts` (`@workspace/scripts`)

Utility scripts. Run via `pnpm --filter @workspace/scripts run <script>`.
