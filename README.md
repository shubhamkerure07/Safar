# SAFAR — Train Travel, Made Simple

**SAFAR** is a Rail Europe–inspired, accessibility-first Indian railway booking prototype built with **React**, **TypeScript**, **Tailwind CSS**, and **Lucide Icons**. It pairs calm, spacious, search-first international travel UX with Indian Railways–authentic booking journeys, plain-language ticket guidance, and three-state payment protection.

> **Interactive Prototype Notice:** SAFAR uses local simulated railway schedules, seat availability, and mock payment outcomes. It is not affiliated with IRCTC or Indian Railways and does not process live inventory or real payments.

---

## Key Highlights

- **Search-First Editorial Homepage:** Scenic Western Ghats hero (`"Every journey begins with confidence."`), One-way / Return tabs, station autocomplete across major Indian hubs (**Bengaluru**, **Mysuru**, **Mangaluru**, **Chennai**, **Mumbai**, **New Delhi**), animated station swap, passenger selector, Popular Journeys, Recently Searched Routes, Travel Inspiration, and Accessibility Highlights.
- **Calm Search & Comparison:** Clean train cards with departure/arrival timelines, availability chips, inline `Explain` triggers, 5 filter dimensions (`Coach Class`, `Departure Time`, `Arrival Time`, `Maximum Price`, `Journey Duration`), sorting, and a side-by-side **Compare Trains** modal.
- **Complete 7-Screen Booking Experience (Screens A–G):**
  - **A. Train & Class Selection** — Route stops timeline, coach cards (`SL`, `3A`, `2A`, `CC`, `EC`, `1A`), and transparent fare breakdown.
  - **B. Passenger Information** — Multi-traveller details, berth preferences, senior lower-berth priority, and wheelchair/buggy assistance toggle.
  - **C. Payment Selection & Confirmation** — UPI, Card, Net Banking, and Wallet options with interactive outcome testing.
  - **D. Waitlist State** — Clear WL queue rank, historical confirmation likelihood, 4-hour charting auto-refund guarantee, and 1-click switching to confirmed corridor alternatives.
  - **E. Payment Failure & Recovery** — Seat hold countdown timer, clear non-deduction assurance, verify bank status, safe retry, and switch payment method.
  - **F. Confirmed Digital Ticket** — Editorial boarding pass with PNR, QR visual, coach/berth allocations, and Print / Save PDF support.
  - **G. Journey Assistance** — Departure platform, interactive train coach-position bar, station accessibility notes, and pre-boarding checklist.
- **Built-In Accessibility & Trust Features:**
  - **Simple Mode:** Global header toggle scaling typography, touch targets (`>= 52px`), borders, contrast, and plain-language labels across the entire app.
  - **Explain My Ticket:** Interactive drawer decoding `WL`, `RAC`, `SL`, `3A`, `2A`, `CC`, `EC`, and `CNF` with berth-layout illustrations and boarding rules.
  - **Payment Safety:** Consistent 3-state grammar separating **Successful Payment**, **Pending Booking (Do Not Pay Twice)**, and **Failed Payment (Money Safe)** across Checkout, Recovery, My Bookings, and Help.
- **Mobile-First (`390×844`) & Desktop (`1440×900`) Verified:** Responsive layouts with zero horizontal overflow and bundled self-hosted `Inter` and `Manrope` fonts.

---

## Brand & Visual System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Deep Midnight Navy | `#152A3A` | Primary brand identity, headers, navigation, typography |
| Warm Terracotta | `#E97845` | Primary search & booking CTAs, active accents |
| Cream White | `#FAF9F6` | Page background & calm surface warmth |
| Pure White | `#FFFFFF` | Elevated cards, inputs, boarding passes |
| Muted Grey | `#75818A` | Secondary labels & metadata |
| Dark Ink | `#202D38` | Body copy |

---

## Tech Stack

- **Frontend:** React 18, TypeScript 5.7, Vite 6
- **Styling & Icons:** Tailwind CSS 3.4, `lucide-react`
- **Typography:** Self-hosted `@fontsource/manrope` & `@fontsource/inter`
- **Verification:** Playwright (`playwright-core` with local headless Chrome) across `1440×900` and `390×844`

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Run TypeScript type check
npm run typecheck

# Build production bundle
npm run build
```

---

## Project Structure

```text
safar/
├── public/images/                # Local Indian railway photography assets
├── src/
│   ├── components/
│   │   ├── booking/              # Stepper + Screens A through G
│   │   ├── common/               # SafarLogo, ExplainTicketDrawer, PaymentSafetyBadge, SignInModal
│   │   ├── home/                 # HeroSearchSection, SearchWidget, HomepageSections
│   │   ├── layout/               # Header, Footer
│   │   ├── pages/                # MyBookingsPage, HelpCenterPage
│   │   └── search/               # SearchResultsPage, CompareTrainsModal
│   ├── data/                     # i18n dictionary, mockRailwayData, ticketGlossary
│   ├── types/                    # Domain TypeScript interfaces
│   ├── App.tsx                   # Application state & booking lifecycle routing
│   ├── index.css                 # Tailwind base + Simple Mode accessibility styles
│   └── main.tsx                  # Font imports & React root
├── index.html
├── package.json
└── tailwind.config.js
```

---

## License

This project is licensed under the [MIT License](LICENSE).
