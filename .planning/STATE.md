# SAFAR — Project State

- **Current Milestone:** Milestone 2 — SAFAR 2.0 (All-India Station Search + Live Train Tracking)
- **Active Phase:** Phase 5 — Nationwide Indian Railway Station Dataset & Search Engine
- **Architecture Decisions Locked:**
  - Server API routes: Vercel Serverless `/api/*` functions + local Vite dev middleware sharing common `server/` TypeScript modules (`RailwayDataProvider`, adapters, cache, throttle)
  - Provider integration: Dual adapters (`RailRadarAdapter` + `RailKitAdapter`) selected via `RAILWAY_PROVIDER` / `RAILRADAR_API_KEY` / `RAILKIT_API_KEY` env vars on server only, falling back to clearly badged `DEMO MODE` when unconfigured
  - Map stack: `leaflet` (`1.9.4`) + OpenStreetMap tiles (clean direct Leaflet imperative wrapper or React wrapper with zero peer conflicts, crisp custom SVG markers, Recenter control, honest Observed vs Estimated labelling)
  - Station coverage: Ingested from `datameet/railways` `stations.json` + alias & Hindi enrichment
