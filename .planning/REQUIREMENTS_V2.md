# SAFAR 2.0 (Milestone 2) — Requirements Specification

## Part 1: Complete Indian Railway Station Coverage
- **REQ-201 (Nationwide Dataset):** Replace the 8-station hardcoded list with a complete maintained nationwide Indian railway station directory (ingested from DataMeet open railway dataset) covering thousands of stations across all Indian states and zones, deduplicated by station code.
- **REQ-202 (Rich Station Search & Aliasing):** Support searching by station name, exact/partial station code (`SBC`, `MYS`, `MAQ`, `MAS`, `NDLS`, `MMCT`, `HWH`, `SC`, `ERS`, etc.), partial spelling, common historical aliases (`Bangalore`, `Bombay`, `Madras`, `Calcutta`, `Trivandrum`, `Benares`), and Hindi station names where available.
- **REQ-203 (Search Infrastructure):** Provide server-side `/api/stations/search` endpoint + client `stationSearchService` with debounced autocomplete, local memory/localStorage caching, loading/error states, and graceful empty states.

## Part 2–5: Track Your Train, Live Map, Timeline & Delay Intelligence
- **REQ-204 (Track Your Train Flow):** Prominent homepage entry point & navigation view `Track Train` allowing entry by train number, train name, and optional journey date, plus favourite trains and recent tracking history saved locally.
- **REQ-205 (Live Tracking Dashboard):** Display train name/number, current running status (`ON TIME`, `RUNNING LATE`, `ARRIVED`, `DEPARTED`, `HALTED`, `NOT STARTED`, `CANCELLED`, `DIVERTED`, `DATA UNAVAILABLE`), current location, previous/next station, expected arrival, delay minutes, scheduled vs actual timings, last updated timestamp, route completion %, and platform when reliably available. Never invent live telemetry.
- **REQ-206 (Interactive Leaflet / OpenStreetMap Map):** Render railway route polyline, passed/current/upcoming station markers, next station highlight, train marker (clearly labelled **Observed GPS**, **Last Reported Station**, or **Schedule Estimate** — never falsely animating GPS), zoom/pan, Recenter button, and `LIVE` / `RECENT` / `STALE` freshness indicator.
- **REQ-207 (Vertical Route Timeline):** Station-by-station list showing scheduled vs actual arrival/departure, delay, platform, and strict visual state colors (`GREEN` passed, `ORANGE` current, `GREY` upcoming, `RED` cancelled/diverted).
- **REQ-208 (Delay Intelligence & Journey Update):** Clear `YOUR JOURNEY UPDATE` card showing current delay, recovery trend when derivable, destination ETA, or explicit `"Live arrival estimate currently unavailable"` when absent.

## Part 6–10: Provider Abstraction, Security, Design & Verification
- **REQ-209 (RailwayDataProvider Abstraction):** Clean interface (`searchStations`, `searchTrains`, `getTrainSchedule`, `getLiveTrainStatus`, `getTrainRoute`, `getStationBoard`) with server-side adapters for **RailRadar**, **RailKit**, and **DemoProvider** behind Vercel `/api/*` routes + Vite local API middleware.
- **REQ-210 (Security & Resilience):** Zero secrets in frontend JS (`VITE_*` never used for provider keys); server-side timeouts, TTL caching, request throttling, graceful failure handling, and unambiguous **DEMO MODE** labelling when live keys are unset.
- **REQ-211 (Preservation & Responsive Quality):** Preserve 100% of existing SAFAR booking, Simple Mode, Explain My Ticket, Payment Safety, My Bookings, and Help flows, verified on `1440×900` desktop and `390×844` mobile with zero console errors or horizontal overflow.
