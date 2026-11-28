# SAFAR — Execution Roadmap (Updated for SAFAR 2.0)

## Milestone 1 (Complete): SAFAR Core Booking & Accessibility Redesign
- Phases 1–4: Foundation, Homepage, Search, Screens A–G, Simple Mode, Explain My Ticket, Payment Safety, Desktop & Mobile Verification.

## Milestone 2 (Active): SAFAR 2.0 — All-India Stations & Live Train Tracking

### Phase 5: Nationwide Indian Railway Station Dataset & Search Engine
- Ingest DataMeet open Indian railway station dataset (`stations.json`) into a compact normalized JSON directory (`server/data/indianStations.json` & build artifact) enriched with alternative city spellings and Hindi names for major hubs.
- Implement server-side station search index + `/api/stations/search` endpoint + client `stationSearchService` (debounce, cache, loading/error/empty states).

### Phase 6: Server-Side RailwayDataProvider Abstraction & API Routes
- Define shared contracts (`RailwayDataProvider`, live status enums, freshness badges, delay intelligence, route geometry).
- Implement `RailRadarAdapter`, `RailKitAdapter`, and honest labelled `DemoRailwayProvider` with server-side TTL cache, throttling, timeouts, and Vercel `/api/*` handlers + local Vite dev API middleware.

### Phase 7: Track Your Train UI, Leaflet Map, Timeline & Upgraded Station Search
- Upgrade existing `SearchWidget` / `StationField` and `mockRailwayData` station lookups to use the nationwide station search service without breaking booking flows.
- Build `TrackTrainPage`, `LiveTrackingMap` (Leaflet + OpenStreetMap + Recenter + Freshness badge), `RouteTimeline` (Green/Orange/Grey/Red), `DelayIntelligenceCard`, Favourites, and Recent Tracking History.
- Integrate prominent `Track Train` header nav & homepage card/tab while keeping Rail Europe-inspired calm editorial quality and `Simple Mode` support.

### Phase 8: End-to-End Verification, API Failure/Stale Tests & Final Review
- Run `npx tsc --noEmit`, `npm run build`, server API unit/integration checks, and Playwright E2E on `1440×900` and `390×844` testing nationwide stations (`SBC`, `MYS`, `MAQ`, `MAS`, `NDLS`, `MMCT`, `HWH`, `SC`, `ERS`, Hindi/alias queries), live tracking, simulated API failure, stale data handling, Leaflet map rendering, timeline states, and all preserved booking flows.
