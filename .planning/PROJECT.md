# SAFAR — Rail Europe-Inspired Indian Railway Booking Experience

## Vision
**SAFAR** (*"Train travel, made simple."*) reimagines Indian railway discovery and ticket booking with the calm, spacious, search-first editorial clarity of modern international travel platforms, combined with domain-accurate Indian Railways functionality and an accessibility-first product foundation.

## Core Identity
- **Brand:** SAFAR
- **Tagline:** Train travel, made simple.
- **Visual Direction:** Editorial minimalism, generous whitespace, photography-led storytelling, crisp typographic hierarchy (`Manrope` display + `Inter` UI/tabular numerals), subtle hairline borders (`#E5E7EB` / `#DDE2E6`), soft elevation, and calm status clarity.
- **Color System:**
  - Deep Midnight Navy: `#152A3A`
  - Warm Terracotta: `#E97845`
  - Cream White: `#FAF9F6`
  - Pure White: `#FFFFFF`
  - Muted Grey: `#75818A`
  - Dark Text: `#202D38`

## Competitive Advantage (Accessibility & Trust)
1. **Simple Mode:** Integrated global accessibility mode scaling typography, touch targets (`>= 52px`), contrast, and simplified plain-language copy without stripping core functionality.
2. **Explain My Ticket:** Contextual, plain-language guide decoding Indian rail codes (`WL`, `RAC`, `SL`, `3A`, `2A`, `CC`, `EC`, `CNF`) inline wherever passengers encounter them.
3. **Payment Safety:** Crystal-clear distinction between **Successful Payment**, **Pending Booking**, and **Failed Payment**, eliminating duplicate-payment anxiety and clarifying refund/retry guarantees.

## Scope & Constraints
- Frontend-only interactive prototype in **React + TypeScript + Tailwind CSS + Lucide Icons**.
- 100% local deterministic mock data (zero paid APIs, zero real payments, clear demo/indicative status disclaimer).
- Mobile-first engineering targeting `390 x 844` with zero horizontal overflow, paired with refined `1280px+` desktop presentation.
- Preserves all 7 core booking & post-booking screens:
  - A. Train selection & class selection
  - B. Passenger information
  - C. Payment selection & confirmation
  - D. Waitlist state
  - E. Payment failure & recovery
  - F. Confirmed digital ticket
  - G. Journey assistance
