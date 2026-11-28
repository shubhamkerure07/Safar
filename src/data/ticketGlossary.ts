import { TicketCodeExplanation } from '../types/railway';

export const TICKET_CODE_EXPLANATIONS: Record<string, TicketCodeExplanation> = {
  WL: {
    code: 'WL',
    title: 'Waitlist (WL)',
    simpleTitle: 'Waitlist — Waiting for a seat to open',
    category: 'Status',
    canBoard: false,
    summary:
      'All confirmed and RAC seats in this coach are currently booked. Your booking sits in a numbered queue (for example, WL 8 means 8 passengers ahead of you must cancel before you move up).',
    simpleSummary:
      'No seat is ready yet. You are in a waiting line. If enough people cancel before the train leaves, you get a seat. If not, you get a full refund automatically.',
    whatHappensNext:
      'The final reservation chart is prepared 4 hours before departure. If your ticket stays on Waitlist, it cancels automatically and 100% of your fare (minus tiny gateway fee rules) returns to your account — you cannot board with an unconfirmed e-ticket.',
    comfortDetails: [
      'Automatic upgrades move WL -> RAC -> Confirmed whenever travellers cancel.',
      'Chart updates are sent via SMS and visible in My Bookings 4 hours prior.',
      'Automatic full refund if it never clears — zero manual cancellation needed.',
    ],
    badgeTone: 'amber',
  },
  RAC: {
    code: 'RAC',
    title: 'Reservation Against Cancellation (RAC)',
    simpleTitle: 'RAC — Guaranteed entry and sitting seat',
    category: 'Status',
    canBoard: true,
    summary:
      'You ARE allowed to board the train. You get a confirmed sitting space (half of a Side Lower berth shared with another RAC traveller), and if another passenger cancels, you automatically upgrade to a full sleeping berth.',
    simpleSummary:
      'Good news: you can definitely get on the train! You have a guaranteed sitting seat, and if someone cancels, it turns into a full sleeping bed at no extra cost.',
    whatHappensNext:
      'Board at your assigned coach and seat shown on chart preparation. Many RAC passengers upgrade to a full berth before departure.',
    comfortDetails: [
      '100% guaranteed permission to board the train.',
      'Guaranteed Side Lower seat space (shared daytime seating, upgrades to full berth on cancellation).',
      'No extra payment required if upgraded to a full Confirmed berth.',
    ],
    badgeTone: 'terracotta',
  },
  SL: {
    code: 'SL',
    title: 'Sleeper Class (SL)',
    simpleTitle: 'Sleeper Class — Open-air budget sleeping berths',
    category: 'Coach Class',
    canBoard: true,
    summary:
      'The classic affordable Indian railway sleeper coach without air conditioning. Features open-window ventilation with shutters, ceiling fans, and 3-tier cushioned berths (Lower, Middle, Upper) plus Side berths.',
    simpleSummary:
      'Affordable sleeping coach with fans and windows that open (no AC). Good for short hops or cool weather. Bring your own light sheet or blanket.',
    whatHappensNext:
      'You receive a numbered coach (such as S4) and a specific berth number on confirmation.',
    comfortDetails: [
      'Openable barred windows for natural breeze + overhead ceiling fans.',
      '3 stacked berths per side; bedding and pillows are not provided.',
      'Most economical option for overnight or daytime long-distance travel.',
    ],
    berthCountPerBay: '6 main + 2 side berths per bay',
    beddingIncluded: false,
    acIncluded: false,
    badgeTone: 'navy',
  },
  '3A': {
    code: '3A',
    title: 'AC 3-Tier (3A)',
    simpleTitle: 'AC 3-Tier — Comfortable air-conditioned sleeping',
    category: 'Coach Class',
    canBoard: true,
    summary:
      'India’s most popular air-conditioned overnight coach. Sealed tinted windows keep dust and heat out, with 3 cushioned berths per bay, individual charging sockets, and fresh clean bedding provided at no extra fee.',
    simpleSummary:
      'Cool air-conditioned sleeping coach with sealed quiet windows. Clean bedsheets, pillow, and blanket are included for every passenger.',
    whatHappensNext:
      'Look for coach codes starting with B (like B1, B2, B4) on the station platform display.',
    comfortDetails: [
      'Climate-controlled air conditioning with sealed noise-reducing glass windows.',
      'Complimentary fresh bedroll (2 sheets, pillow, towel, wool blanket).',
      'Balanced comfort and value for solo travellers and families.',
    ],
    berthCountPerBay: '6 main + 2 side berths per bay',
    beddingIncluded: true,
    acIncluded: true,
    badgeTone: 'navy',
  },
  '2A': {
    code: '2A',
    title: 'AC 2-Tier (2A)',
    simpleTitle: 'AC 2-Tier — Extra quiet, spacious 2-level AC sleeping',
    category: 'Coach Class',
    canBoard: true,
    summary:
      'A quieter, more spacious air-conditioned sleeper coach with no middle berth — only Lower and Upper berths. Includes wider legroom, individual privacy curtains, personal reading lamps, and fresh linens.',
    simpleSummary:
      'Premium quiet AC sleeping coach with only Lower and Upper beds (no middle bed). Extra headroom, privacy curtains, and fresh bedding included — best for seniors and restful sleep.',
    whatHappensNext:
      'Look for coach codes starting with A (like A1, A2) near the center of the platform.',
    comfortDetails: [
      'Only 2 berths high (Lower & Upper) — generous headroom when sitting.',
      'Individual berth privacy curtains, reading lights, and power outlets.',
      'Fewer passengers per coach for calmer, quieter overnight rest.',
    ],
    berthCountPerBay: '4 main + 2 side berths per bay',
    beddingIncluded: true,
    acIncluded: true,
    badgeTone: 'emerald',
  },
  CC: {
    code: 'CC',
    title: 'AC Chair Car (CC)',
    simpleTitle: 'AC Chair Car — Reclining airline-style daytime seats',
    category: 'Coach Class',
    canBoard: true,
    summary:
      'Modern air-conditioned daytime seating coach arranged 3+2 across with reclining cushioned seats, tray tables, large panoramic windows, and overhead luggage racks — standard on Shatabdi and Vande Bharat trains.',
    simpleSummary:
      'Comfortable reclining AC chairs for daytime trips. Easy step-free boarding and wide windows.',
    whatHappensNext:
      'Look for coach codes starting with C (like C1, C5) when boarding daytime express trains.',
    comfortDetails: [
      'Ergonomic reclining chairs with tray tables and power sockets.',
      'Large panoramic glass windows ideal for scenic routes.',
      'Daytime seating only (no sleeping berths).',
    ],
    beddingIncluded: false,
    acIncluded: true,
    badgeTone: 'navy',
  },
  EC: {
    code: 'EC',
    title: 'Executive Chair Car (EC)',
    simpleTitle: 'Executive Chair Car — Wide 2+2 luxury daytime seats',
    category: 'Coach Class',
    canBoard: true,
    summary:
      'First-class daytime seating in a 2+2 layout with extra-wide reclining seats, generous legroom, rotating seats on Vande Bharat trains, and onboard meals included on select services.',
    simpleSummary:
      'Extra-wide luxury AC seats with plenty of legroom and quiet cabin service.',
    whatHappensNext:
      'Look for coach E1 or E2 near the priority boarding zone.',
    comfortDetails: [
      'Spacious 2+2 configuration with deep recline and leg rests.',
      'Priority cabin ambience with calmer noise levels.',
      'Ideal for business trips or accessible daytime comfort.',
    ],
    beddingIncluded: false,
    acIncluded: true,
    badgeTone: 'emerald',
  },
  CNF: {
    code: 'CNF',
    title: 'Confirmed (CNF)',
    simpleTitle: 'Confirmed — Your seat or bed is reserved for you',
    category: 'Status',
    canBoard: true,
    summary:
      'Your ticket is 100% confirmed with a dedicated berth or seat reserved for your full journey. Your exact coach and seat/berth number appear right on your digital ticket.',
    simpleSummary:
      'All set! Your seat or sleeping berth is fully reserved for your entire journey.',
    whatHappensNext:
      'Check your coach number and platform in Journey Assistance 30 minutes before departure.',
    comfortDetails: [
      'Full boarding rights with dedicated seat or sleeping berth.',
      'Digital ticket and government photo ID are all you need on board.',
    ],
    badgeTone: 'emerald',
  },
};

export const PRIMARY_EXPLAIN_CODES = ['WL', 'RAC', 'SL', '3A', '2A'] as const;
