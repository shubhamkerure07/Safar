# SAFAR — Requirements Specification

## Brand & Design System
- **REQ-01 (Brand & Palette):** Render custom SAFAR geometric railway emblem + wordmark, tagline `"Train travel, made simple."`, and strict palette (`#152A3A`, `#E97845`, `#FAF9F6`, `#FFFFFF`, `#75818A`, `#202D38`) using `Manrope` and `Inter` fonts and `lucide-react` icons (no random emojis).

## Homepage & Navigation
- **REQ-02 (Global Header):** Include SAFAR logo, `Trains`, `My bookings`, `Help`, interactive `Language selector` (EN / HI), global `Simple Mode` toggle, and `Sign in` flow, collapsing cleanly into a one-hand accessible mobile drawer at `390 x 844`.
- **REQ-03 (Hero & Search Panel):** Full-bleed scenic Indian railway hero with `"Every journey begins with confidence."` headline, supporting text, and prominent search panel (`One-way` / `Return` tabs, `From`, `To`, `Swap stations`, `Departure date`, conditional `Return date`, `Passenger selection`, `Search trains` button) featuring Bengaluru, Mysuru, Mangaluru, Chennai, Mumbai, and New Delhi.
- **REQ-04 (Homepage Editorial Sections):** Include spacious, uncrowded sections for `Popular journeys`, `Recently searched routes`, `Travel inspiration`, `Why book with SAFAR`, and `Accessibility highlights`.

## Search Results & Comparison
- **REQ-05 (Search Results & Filters):** Display clean train cards (name, number, departure/arrival, duration, station names/codes, available classes, fare, availability status chips) with easy comparison (`Compare trains` drawer + inline class pills) and working filters (`Departure time`, `Arrival time`, `Price`, `Journey duration`, `Class`) plus a designed empty state.

## Complete 7-Screen Booking & Post-Booking Journey
- **REQ-06 (Screen A — Train & Class Selection):** Interactive route timeline, coach class cards (`SL`, `3A`, `2A`, etc.) with transparent fare summary and inline `Explain My Ticket` triggers.
- **REQ-07 (Screen B — Passenger Information):** Multi-passenger form (name, age, gender, berth preference, accessibility assistance) adapting cleanly to Simple Mode.
- **REQ-08 (Screen C — Payment Selection & Confirmation):** UPI / Card / Net Banking / Wallet selection with Payment Safety state clarity and interactive simulation choices (Instant Confirmation, Waitlist Path, Payment Failure / Pending Gateway).
- **REQ-09 (Screen D — Waitlist State):** Dedicated Waitlist screen showing WL rank, confirmation outlook, auto-refund rules, and 1-click confirmed alternatives.
- **REQ-10 (Screen E — Payment Failure & Recovery):** Dedicated Payment Safety recovery screen contrasting Pending vs Failed states, 10-minute seat hold reassurance, and instant Retry / Switch Method actions.
- **REQ-11 (Screen F — Confirmed Digital Ticket):** Premium boarding pass with PNR, coach/berth, QR code, fare breakdown, printable summary, and Explain My Ticket shortcut.
- **REQ-12 (Screen G — Journey Assistance):** Station platform & coach position guide, boarding accessibility info, arrival countdown/checklist, and calm help actions.

## Accessibility & Verification
- **REQ-13 (Simple Mode):** App-wide toggle increasing font scale, touch targets (`>= 52px`), contrast, and simplifying copy across all views.
- **REQ-14 (Explain My Ticket):** Contextual drawer/modal explaining `WL`, `RAC`, `SL`, `3A`, `2A` (plus `CC`, `EC`, `CNF`) in plain language with visual berth diagrams.
- **REQ-15 (Payment Safety):** Unified visual grammar distinguishing Successful Payment, Pending Booking, and Failed Payment across Payment, Recovery, My Bookings, and Help.
- **REQ-16 (Responsive & Functional Quality):** Zero TypeScript/build errors, verified interactive E2E flows on both `390 x 844` mobile and `1440 x 900` desktop viewports with zero horizontal overflow.
