# Indian Railway Data Provider & Dataset Research (SAFAR 2.0)

## 1. Official NTES / CRIS (`enquiry.indianrail.gov.in/ntes/`)
- **Access Model:** Public web/mobile consumer apps and 139 helpline only; **no open/free public REST API**.
- **Terms of Service:** Automated scraping/programmatic extraction is prohibited under CRIS Terms of Use and blocked via bot controls.
- **Commercial Path:** Requires formal **TIES (Train Information Enquiry Services)** registration and paid B2B agreements with IRCTC/CRIS (setup + per-hit fees, no raw sub-licensing).
- **Decision:** Do NOT scrape NTES. Document compliance boundary cleanly.

## 2. RailRadar (`railradar.in` / `api.railradar.in`)
- **Auth:** Server-side API key (`RAILRADAR_API_KEY`).
- **Key Endpoints:**
  - `GET /v1/trains/{number}/live` (running status, coordinates, delay, next station)
  - `GET /v1/trains/{number}` (full schedule)
  - `GET /v1/trains/{number}/route` (GeoJSON route geometry)
  - `GET /v1/trains/between/{from}/{to}`
  - `GET /v1/stations/{code}/live`
  - `GET /v1/lookup/...`
- **Pricing & Quotas:**
  - Free (Personal/Testing): `₹0/mo`, `100 req/month`, `10 req/min`
  - Developer: `₹999/mo + GST`, `30,000 req/month`, `30 req/min`
  - Growth: `₹2,999/mo + GST`, `100,000 req/month`, `60 req/min`
- **Data Freshness:** Crowdsourced GPS telemetry + network schedule hybrid; returns envelope `{ success, data, meta: { timestamp, source } }`.

## 3. RailKit (`railkit.in` / `railkit` npm SDK)
- **Auth:** Server-side API key (`RAILKIT_API_KEY`) via REST header or `configure(process.env.RAILKIT_API_KEY)`.
- **Key Endpoints:**
  - `GET /api/v1/trains/:trainNumber/live/:date`
  - `GET /api/v1/trains/:trainNumber/info`
  - `GET /api/v1/stations/:stnCode/live`
  - `GET /api/v1/trains/between/...`
- **Pricing & Quotas:**
  - Free: `₹0/mo`, `50 req/month` (`100 req / 10 min`, SDK access)
  - Pro: `~₹59/mo`, `5,000 req/month`; Advance: `~₹89/mo`, `10,000 req/month`; SCALE: `~₹149/mo`, `20,000 req/month` (Live Train Map endpoint).

## 4. Maintained Station Dataset (`github.com/datameet/railways`)
- **Dataset:** `stations.json` GeoJSON FeatureCollection (~8,000+ Indian railway stations with `code`, `name`, `state`, `zone`, `address`, `[lon, lat]`), plus `trains.json` / `schedules.json`.
- **Integration Architecture:**
  - Pre-build / server-loaded compact indexed directory (`data/indian-stations.json`) normalized from DataMeet open railway station records + verified Hindi names & alternative historical city aliases (`Bangalore/Bengaluru`, `Bombay/Mumbai`, `Calcutta/Kolkata`, `Madras/Chennai`, `Trivandrum/Thiruvananthapuram`, `Baroda/Vadodara`, `Benares/Varanasi`, etc.).
  - Deduplicated by canonical uppercase `code`, indexed by prefix, exact code, trigram/token, and aliases for instant `<15ms` search.
  - All API secrets stay strictly on the server (`/api/*` Vercel Serverless Functions + Vite dev middleware) with TTL caching, per-IP throttling, timeouts, and transparent **DEMO MODE** fallback when `RAILRADAR_API_KEY` / `RAILKIT_API_KEY` are not configured.
