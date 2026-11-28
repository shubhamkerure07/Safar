# SAFAR — Execution Roadmap

## Phase 1: Foundation, Design Tokens & Indian Railway Visual Assets
- **Goal:** Scaffold React + TypeScript + Tailwind + Vite architecture, typography/theme tokens, TypeScript domain models, localized copy dictionary, rich realistic Indian railway mock dataset, and bespoke Indian rail editorial photography.
- **Success Criteria:**
  - `npm run build` and `npx tsc --noEmit` succeed cleanly.
  - Design tokens (`#152A3A`, `#E97845`, `#FAF9F6`, `#FFFFFF`, `#75818A`, `#202D38`) and Simple Mode CSS variables configured.
  - Local high-resolution Indian railway images stored in `public/images/`.

## Phase 2: Header, Editorial Homepage & Search Experience
- **Goal:** Build the custom SAFAR brand header, Hero with scenic train photography, prominent search-first booking panel, Popular Journeys, Recently Searched Routes, Travel Inspiration, Why Book with SAFAR, Accessibility Highlights, and full Search Results page with 5 filter dimensions + Train Comparison.
- **Success Criteria:**
  - Complete search flow from Bengaluru / Mysuru / Mangaluru / Chennai / Mumbai / New Delhi works end-to-end (One-way and Return).
  - Station swap, date picking, passenger count, filters, sorting, train comparison, and empty states operate cleanly.

## Phase 3: Full 7-Screen Booking Flow & Accessibility Architecture
- **Goal:** Implement Screens A–G (Train & Class Selection, Passenger Info, Payment Selection, Waitlist State, Payment Failure & Recovery, Confirmed Digital Ticket, Journey Assistance) plus `My bookings`, `Help`, `Sign in`, `Simple Mode`, `Explain My Ticket`, and `Payment Safety`.
- **Success Criteria:**
  - Every booking path (Confirmed, Waitlist, Payment Failed -> Retry -> Confirmed, Pending Check) completes smoothly.
  - Simple Mode noticeably enlarges controls/typography and simplifies text across every screen.
  - Explain My Ticket explains `WL`, `RAC`, `SL`, `3A`, `2A` contextually anywhere triggered.

## Phase 4: Cross-Viewport Verification & Code Quality Review
- **Goal:** Run TypeScript check, production build, automated Playwright E2E and layout/overflow tests on both `390 x 844` mobile and `1440 x 900` desktop, visually inspect rendered screenshots, and polish any UX edge cases.
- **Success Criteria:**
  - All automated E2E booking scenarios pass on desktop and mobile (`390 x 844`) with zero horizontal overflow and zero console errors.
