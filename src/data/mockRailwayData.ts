import {
  BookingRecord,
  CoachClassCode,
  PopularJourney,
  SearchQuery,
  Station,
  TrainClassOption,
  TrainService,
  TravelStory,
} from '../types/railway';
import { getRememberedStation } from '../services/railwayClient';

export const STATIONS: Station[] = [
  {
    code: 'SBC',
    city: 'Bengaluru',
    stationName: 'KSR Bengaluru City Jn',
    state: 'Karnataka',
    isPrimary: true,
    platformCount: 10,
    accessibilityNote:
      'Step-free subway, lifts at Platforms 1–10, wheelchair buggies near Main Entrance (Gate 1).',
  },
  {
    code: 'MYS',
    city: 'Mysuru',
    stationName: 'Mysuru Junction',
    state: 'Karnataka',
    isPrimary: true,
    platformCount: 6,
    accessibilityNote:
      'Ramped heritage main concourse, tactile guidance strips, and dedicated senior waiting lounge.',
  },
  {
    code: 'MAQ',
    city: 'Mangaluru',
    stationName: 'Mangaluru Central',
    state: 'Karnataka',
    isPrimary: true,
    platformCount: 5,
    accessibilityNote:
      'Ground-level Platform 1 entry, ramp foot-over-bridge to Platforms 2–5, station porter desk.',
  },
  {
    code: 'MAS',
    city: 'Chennai',
    stationName: 'MGR Chennai Central',
    state: 'Tamil Nadu',
    isPrimary: true,
    platformCount: 17,
    accessibilityNote:
      'All platforms are terminal ground-level (zero stair climbing required from main concourse).',
  },
  {
    code: 'CSMT',
    city: 'Mumbai',
    stationName: 'Mumbai CSMT',
    state: 'Maharashtra',
    isPrimary: true,
    platformCount: 18,
    accessibilityNote:
      'Ground-level long-distance Platforms 14–18 with battery carts and priority assistance desk.',
  },
  {
    code: 'NDLS',
    city: 'New Delhi',
    stationName: 'New Delhi',
    state: 'Delhi',
    isPrimary: true,
    platformCount: 16,
    accessibilityNote:
      'Escalators & lifts on Ajmeri Gate and Paharganj concourses; Braille signage on Platforms 1–16.',
  },
  {
    code: 'PUNE',
    city: 'Pune',
    stationName: 'Pune Junction',
    state: 'Maharashtra',
    isPrimary: false,
    platformCount: 6,
    accessibilityNote: 'Escalator bridge and golf-cart transfer from Platform 1.',
  },
  {
    code: 'MAO',
    city: 'Goa (Madgaon)',
    stationName: 'Madgaon Junction',
    state: 'Goa',
    isPrimary: false,
    platformCount: 4,
    accessibilityNote: 'Wide Konkan Railway concourse with step-free taxi drop-off.',
  },
];

const BASE_STATION_MAP: Record<string, Station> = Object.fromEntries(
  STATIONS.map((station) => [station.code, station])
);

export function resolveStationDisplay(code: string): Station {
  const upper = (code || '').trim().toUpperCase();
  if (BASE_STATION_MAP[upper]) return BASE_STATION_MAP[upper];

  const remembered = getRememberedStation(upper);
  if (remembered) {
    return {
      code: remembered.code,
      city: remembered.city || remembered.name,
      stationName: remembered.name,
      state: remembered.state || '',
      isPrimary: (remembered.tier ?? 3) === 1,
      platformCount: 4,
      accessibilityNote:
        'Standard Indian Railways station concourse, enquiry desk, and Rail Madad helpline (139).',
    };
  }

  return {
    code: upper,
    city: upper,
    stationName: upper,
    state: '',
    isPrimary: false,
    platformCount: 2,
    accessibilityNote: 'Indian Railways station assistance available via 139 helpline.',
  };
}

export const STATION_MAP: Record<string, Station> = new Proxy(BASE_STATION_MAP, {
  get(target, prop) {
    if (typeof prop === 'string' && prop in target) {
      return target[prop];
    }
    if (typeof prop === 'string' && /^[A-Z0-9]{1,6}$/i.test(prop)) {
      return resolveStationDisplay(prop);
    }
    return undefined;
  },
});

export const POPULAR_JOURNEYS: PopularJourney[] = [
  {
    id: 'blr-mys',
    fromCode: 'SBC',
    toCode: 'MYS',
    title: 'Bengaluru to Mysuru',
    subtitle: 'Palace gardens, heritage boulevards & effortless 2-hour rail',
    duration: '2h 00m',
    startingFare: 265,
    trainsPerDay: 14,
    image: '/images/route-mysuru.jpg',
    tag: 'Fast Day Express',
  },
  {
    id: 'bom-maq',
    fromCode: 'CSMT',
    toCode: 'MAQ',
    title: 'Mumbai to Mangaluru',
    subtitle: 'Cross the emerald Konkan viaducts, rivers & coastal palm valleys',
    duration: '14h 15m',
    startingFare: 545,
    trainsPerDay: 6,
    image: '/images/route-konkan.jpg',
    tag: 'Scenic Konkan Line',
  },
  {
    id: 'blr-mas',
    fromCode: 'SBC',
    toCode: 'MAS',
    title: 'Bengaluru to Chennai',
    subtitle: 'Morning Shatabdi & Vande Bharat departures across the Deccan',
    duration: '4h 30m',
    startingFare: 320,
    trainsPerDay: 11,
    image: '/images/route-chennai.jpg',
    tag: 'Business Corridor',
  },
  {
    id: 'bom-ndls',
    fromCode: 'CSMT',
    toCode: 'NDLS',
    title: 'Mumbai to New Delhi',
    subtitle: 'Overnight Rajdhani & superfast links with full AC sleeping cabins',
    duration: '15h 40m',
    startingFare: 760,
    trainsPerDay: 9,
    image: '/images/route-delhi.jpg',
    tag: 'Overnight Flagship',
  },
];

export const TRAVEL_STORIES: TravelStory[] = [
  {
    id: 'ghats-monsoon',
    title: 'Across the Sahyadris & Konkan Rivers',
    corridor: 'Mumbai → Mangaluru',
    readTime: '3 min route guide',
    summary:
      'Glide over 2,000 bridges and misty valleys between the Western Ghats and the Arabian Sea coast. Best experienced from a lower window or AC 2-Tier bay.',
    fromCode: 'CSMT',
    toCode: 'MAQ',
    image: '/images/route-konkan.jpg',
  },
  {
    id: 'royal-mysuru',
    title: 'Morning Coffee & Heritage Rail to Mysuru',
    corridor: 'Bengaluru → Mysuru',
    readTime: '2 min route guide',
    summary:
      'Skip highway traffic with smooth morning departures that glide past coconut groves and temple towns in just two calm hours.',
    fromCode: 'SBC',
    toCode: 'MYS',
    image: '/images/route-mysuru.jpg',
  },
  {
    id: 'coromandel-dawn',
    title: 'Deccan Plateau to the Coromandel Coast',
    corridor: 'Bengaluru → Chennai',
    readTime: '2 min route guide',
    summary:
      'Step off directly onto ground-level platforms in central Chennai after a calm, well-lit daytime chair car journey.',
    fromCode: 'SBC',
    toCode: 'MAS',
    image: '/images/route-chennai.jpg',
  },
];

export const DEFAULT_RECENT_SEARCHES: SearchQuery[] = [
  {
    tripType: 'one-way',
    fromCode: 'SBC',
    toCode: 'MYS',
    departureDate: getOffsetIsoDate(3),
    returnDate: getOffsetIsoDate(5),
    passengers: { adults: 1, youth: 0, seniors: 0 },
  },
  {
    tripType: 'return',
    fromCode: 'CSMT',
    toCode: 'MAQ',
    departureDate: getOffsetIsoDate(7),
    returnDate: getOffsetIsoDate(11),
    passengers: { adults: 2, youth: 0, seniors: 1 },
  },
  {
    tripType: 'one-way',
    fromCode: 'SBC',
    toCode: 'MAS',
    departureDate: getOffsetIsoDate(4),
    returnDate: getOffsetIsoDate(6),
    passengers: { adults: 1, youth: 0, seniors: 0 },
  },
];

export function getOffsetIsoDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(isoDate: string): string {
  if (!isoDate) return 'Select date';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function makeClass(
  code: CoachClassCode,
  fare: number,
  availabilityKind: TrainClassOption['availabilityKind'],
  metric: number,
  confirmationChance?: number
): TrainClassOption {
  const meta: Record<
    CoachClassCode,
    { name: string; simpleName: string; amenities: string[]; prefix: string }
  > = {
    SL: {
      name: 'Sleeper Class (SL)',
      simpleName: 'Non-AC Sleeper Bed',
      amenities: ['Open Windows & Fans', 'Budget Berth', 'Charging Socket'],
      prefix: 'S',
    },
    '3A': {
      name: 'AC 3-Tier (3A)',
      simpleName: 'AC Sleeper Bed (3-level)',
      amenities: ['Air Conditioned', 'Fresh Bedding Included', 'Reading Light'],
      prefix: 'B',
    },
    '2A': {
      name: 'AC 2-Tier (2A)',
      simpleName: 'Quiet AC Bed (No Middle Bed)',
      amenities: ['Extra Spacious AC', 'Privacy Curtains', 'Fresh Bedding Included'],
      prefix: 'A',
    },
    '1A': {
      name: 'AC First Class (1A)',
      simpleName: 'Private AC Cabin',
      amenities: ['Lockable Cabin', 'Full Meal Service', 'Personal Attendant'],
      prefix: 'H',
    },
    CC: {
      name: 'AC Chair Car (CC)',
      simpleName: 'AC Reclining Seat',
      amenities: ['Air Conditioned', 'Tray Table', 'Panoramic Windows'],
      prefix: 'C',
    },
    EC: {
      name: 'Executive Chair (EC)',
      simpleName: 'Wide Luxury AC Seat',
      amenities: ['2+2 Wide Recliner', 'Meal Included', 'Priority Boarding'],
      prefix: 'E',
    },
  };

  let availabilityLabel = '';
  let simpleAvailabilityLabel = '';
  if (availabilityKind === 'available') {
    availabilityLabel = `Available · ${metric} seats`;
    simpleAvailabilityLabel = `Seats Ready (${metric} left)`;
  } else if (availabilityKind === 'rac') {
    availabilityLabel = `RAC ${metric} · Board Guaranteed`;
    simpleAvailabilityLabel = `RAC ${metric} · Can Board`;
  } else if (availabilityKind === 'waitlist') {
    availabilityLabel = `WL ${metric} · ${confirmationChance ?? 72}% chance`;
    simpleAvailabilityLabel = `Waitlist #${metric}`;
  } else {
    availabilityLabel = 'Sold Out';
    simpleAvailabilityLabel = 'No seats left';
  }

  return {
    code,
    name: meta[code].name,
    simpleName: meta[code].simpleName,
    fare,
    availabilityKind,
    availabilityLabel,
    simpleAvailabilityLabel,
    seatsLeft: availabilityKind === 'available' ? metric : undefined,
    waitlistPosition: availabilityKind === 'waitlist' ? metric : undefined,
    confirmationChance: availabilityKind === 'waitlist' ? (confirmationChance ?? 72) : undefined,
    amenities: meta[code].amenities,
    coachPrefix: meta[code].prefix,
  };
}

function buildStops(
  fromCode: string,
  toCode: string,
  depTime: string,
  arrTime: string,
  distanceKm: number,
  midCodes: { code: string; arr: string; dep: string; dist: number; day?: number }[],
  nextDay?: boolean
) {
  const fromStation = STATION_MAP[fromCode];
  const toStation = STATION_MAP[toCode];
  return [
    {
      stationCode: fromCode,
      stationName: fromStation?.stationName ?? fromCode,
      arrivalTime: 'Origin',
      departureTime: depTime,
      dayOffset: 0,
      platform: '3',
      distanceKm: 0,
    },
    ...midCodes.map((stop, idx) => ({
      stationCode: stop.code,
      stationName: STATION_MAP[stop.code]?.stationName ?? `${stop.code} Jn`,
      arrivalTime: stop.arr,
      departureTime: stop.dep,
      dayOffset: stop.day ?? 0,
      platform: String((idx % 4) + 1),
      distanceKm: stop.dist,
    })),
    {
      stationCode: toCode,
      stationName: toStation?.stationName ?? toCode,
      arrivalTime: arrTime,
      departureTime: 'End',
      dayOffset: nextDay ? 1 : 0,
      platform: '2',
      distanceKm,
    },
  ];
}

const CURATED_TRAINS: TrainService[] = [
  // Bengaluru (SBC) <-> Mysuru (MYS)
  {
    id: '20607-sbc-mys',
    number: '20607',
    name: 'Vande Bharat Express',
    category: 'Vande Bharat',
    fromCode: 'SBC',
    toCode: 'MYS',
    departureTime: '06:00',
    arrivalTime: '07:55',
    durationMinutes: 115,
    durationLabel: '1h 55m',
    distanceKm: 139,
    stopsCount: 1,
    daysOfRun: 'Mon, Tue, Thu, Fri, Sat, Sun',
    punctualityPercent: 98,
    classes: [
      makeClass('CC', 495, 'available', 38),
      makeClass('EC', 920, 'available', 14),
    ],
    stops: buildStops('SBC', 'MYS', '06:00', '07:55', 139, [
      { code: 'MDY', arr: '07:12', dep: '07:14', dist: 93 },
    ]),
    accessibilityFeatures: ['Step-free automatic doors', 'Wheelchair bay in C1', 'Audio station alerts'],
    coachOrder: ['ENG', 'C1', 'C2', 'C3', 'E1', 'C4', 'C5', 'C6', 'C7'],
    recommendedCoachIndex: 2,
  },
  {
    id: '12007-sbc-mys',
    number: '12007',
    name: 'Mysuru Shatabdi Express',
    category: 'Shatabdi',
    fromCode: 'SBC',
    toCode: 'MYS',
    departureTime: '11:00',
    arrivalTime: '13:05',
    durationMinutes: 125,
    durationLabel: '2h 05m',
    distanceKm: 139,
    stopsCount: 1,
    daysOfRun: 'Daily except Wed',
    punctualityPercent: 96,
    classes: [
      makeClass('CC', 440, 'available', 24),
      makeClass('EC', 875, 'rac', 4),
    ],
    stops: buildStops('SBC', 'MYS', '11:00', '13:05', 139, [
      { code: 'CPT', arr: '11:58', dep: '12:00', dist: 60 },
    ]),
    accessibilityFeatures: ['Ground-level platform departure', 'Onboard steward service'],
    coachOrder: ['ENG', 'E1', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
    recommendedCoachIndex: 3,
  },
  {
    id: '16535-sbc-mys',
    number: '16535',
    name: 'Golgumbaz Heritage Express',
    category: 'Mail Express',
    fromCode: 'SBC',
    toCode: 'MYS',
    departureTime: '07:45',
    arrivalTime: '10:30',
    durationMinutes: 165,
    durationLabel: '2h 45m',
    distanceKm: 139,
    stopsCount: 4,
    daysOfRun: 'Daily',
    punctualityPercent: 91,
    classes: [
      makeClass('SL', 165, 'available', 62),
      makeClass('3A', 525, 'rac', 5),
      makeClass('2A', 760, 'waitlist', 6, 84),
    ],
    stops: buildStops('SBC', 'MYS', '07:45', '10:30', 139, [
      { code: 'RMGM', arr: '08:30', dep: '08:32', dist: 45 },
      { code: 'MDY', arr: '09:30', dep: '09:32', dist: 93 },
    ]),
    accessibilityFeatures: ['Lower berth senior quota', 'Wide vestibule passage'],
    coachOrder: ['ENG', 'SLR', 'S1', 'S2', 'S3', 'S4', 'B1', 'B2', 'A1', 'SLR'],
    recommendedCoachIndex: 6,
  },
  {
    id: '16231-sbc-mys',
    number: '16231',
    name: 'Mayiladuthurai Express',
    category: 'Superfast',
    fromCode: 'SBC',
    toCode: 'MYS',
    departureTime: '18:20',
    arrivalTime: '21:10',
    durationMinutes: 170,
    durationLabel: '2h 50m',
    distanceKm: 139,
    stopsCount: 3,
    daysOfRun: 'Daily',
    punctualityPercent: 89,
    classes: [
      makeClass('SL', 180, 'available', 44),
      makeClass('3A', 540, 'available', 19),
      makeClass('2A', 790, 'available', 9),
    ],
    stops: buildStops('SBC', 'MYS', '18:20', '21:10', 139, [
      { code: 'MDY', arr: '19:58', dep: '20:00', dist: 93 },
    ]),
    accessibilityFeatures: ['Dedicated accessible coach', 'Quiet evening service'],
    coachOrder: ['ENG', 'S1', 'S2', 'S3', 'B1', 'B2', 'B3', 'A1', 'A2'],
    recommendedCoachIndex: 4,
  },

  // Bengaluru (SBC) <-> Chennai (MAS)
  {
    id: '20608-sbc-mas',
    number: '20608',
    name: 'Vande Bharat Express',
    category: 'Vande Bharat',
    fromCode: 'SBC',
    toCode: 'MAS',
    departureTime: '17:50',
    arrivalTime: '22:20',
    durationMinutes: 270,
    durationLabel: '4h 30m',
    distanceKm: 362,
    stopsCount: 2,
    daysOfRun: 'Mon, Tue, Thu, Fri, Sat, Sun',
    punctualityPercent: 97,
    classes: [
      makeClass('CC', 995, 'available', 31),
      makeClass('EC', 1880, 'available', 11),
    ],
    stops: buildStops('SBC', 'MAS', '17:50', '22:20', 362, [
      { code: 'KJM', arr: '18:08', dep: '18:10', dist: 14 },
      { code: 'KPD', arr: '20:33', dep: '20:35', dist: 232 },
    ]),
    accessibilityFeatures: ['Wheelchair-accessible toilets', 'Zero-step automatic boarding'],
    coachOrder: ['ENG', 'C1', 'C2', 'C3', 'E1', 'C4', 'C5', 'C6', 'C7'],
    recommendedCoachIndex: 2,
  },
  {
    id: '12028-sbc-mas',
    number: '12028',
    name: 'Chennai Shatabdi Express',
    category: 'Shatabdi',
    fromCode: 'SBC',
    toCode: 'MAS',
    departureTime: '06:00',
    arrivalTime: '10:55',
    durationMinutes: 295,
    durationLabel: '4h 55m',
    distanceKm: 362,
    stopsCount: 3,
    daysOfRun: 'Daily except Tue',
    punctualityPercent: 95,
    classes: [
      makeClass('CC', 895, 'available', 46),
      makeClass('EC', 1740, 'rac', 3),
    ],
    stops: buildStops('SBC', 'MAS', '06:00', '10:55', 362, [
      { code: 'BWT', arr: '06:55', dep: '06:57', dist: 70 },
      { code: 'KPD', arr: '08:50', dep: '08:52', dist: 232 },
    ]),
    accessibilityFeatures: ['Ground-level arrival at Chennai Central', 'Breakfast included'],
    coachOrder: ['ENG', 'E1', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
    recommendedCoachIndex: 2,
  },
  {
    id: '12608-sbc-mas',
    number: '12608',
    name: 'Lalbagh Superfast Express',
    category: 'Superfast',
    fromCode: 'SBC',
    toCode: 'MAS',
    departureTime: '06:20',
    arrivalTime: '12:15',
    durationMinutes: 355,
    durationLabel: '5h 55m',
    distanceKm: 362,
    stopsCount: 6,
    daysOfRun: 'Daily',
    punctualityPercent: 92,
    classes: [
      makeClass('SL', 275, 'available', 54),
      makeClass('3A', 740, 'rac', 8),
      makeClass('2A', 1080, 'waitlist', 11, 76),
    ],
    stops: buildStops('SBC', 'MAS', '06:20', '12:15', 362, [
      { code: 'KPD', arr: '10:02', dep: '10:04', dist: 232 },
      { code: 'AJJ', arr: '10:58', dep: '11:00', dist: 293 },
    ]),
    accessibilityFeatures: ['Morning sunlight views', 'Low-cost sleeper & AC coaches'],
    coachOrder: ['ENG', 'S1', 'S2', 'S3', 'B1', 'B2', 'B3', 'A1'],
    recommendedCoachIndex: 4,
  },
  {
    id: '12658-sbc-mas',
    number: '12658',
    name: 'Bengaluru Mail (Overnight)',
    category: 'Mail Express',
    fromCode: 'SBC',
    toCode: 'MAS',
    departureTime: '22:40',
    arrivalTime: '04:35',
    nextDayArrival: true,
    durationMinutes: 355,
    durationLabel: '5h 55m',
    distanceKm: 362,
    stopsCount: 5,
    daysOfRun: 'Daily',
    punctualityPercent: 94,
    classes: [
      makeClass('SL', 290, 'waitlist', 14, 64),
      makeClass('3A', 765, 'available', 22),
      makeClass('2A', 1120, 'available', 12),
    ],
    stops: buildStops(
      'SBC',
      'MAS',
      '22:40',
      '04:35',
      362,
      [{ code: 'KPD', arr: '02:20', dep: '02:22', dist: 232, day: 1 }],
      true
    ),
    accessibilityFeatures: ['Overnight sleeping cabins', 'Quiet-coach bedding kit'],
    coachOrder: ['ENG', 'S1', 'S2', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'H1'],
    recommendedCoachIndex: 5,
  },

  // Mumbai (CSMT) <-> Mangaluru (MAQ)
  {
    id: '10111-csmt-maq',
    number: '10111',
    name: 'Konkan Kanya Express',
    category: 'Mail Express',
    fromCode: 'CSMT',
    toCode: 'MAQ',
    departureTime: '23:05',
    arrivalTime: '13:30',
    nextDayArrival: true,
    durationMinutes: 865,
    durationLabel: '14h 25m',
    distanceKm: 892,
    stopsCount: 11,
    daysOfRun: 'Daily',
    punctualityPercent: 90,
    classes: [
      makeClass('SL', 545, 'available', 39),
      makeClass('3A', 1420, 'waitlist', 8, 81),
      makeClass('2A', 2040, 'available', 11),
    ],
    stops: buildStops(
      'CSMT',
      'MAQ',
      '23:05',
      '13:30',
      892,
      [
        { code: 'RN', arr: '05:15', dep: '05:20', dist: 420, day: 1 },
        { code: 'MAO', arr: '09:10', dep: '09:20', dist: 580, day: 1 },
      ],
      true
    ),
    accessibilityFeatures: ['Scenic morning Konkan stretch', 'Senior lower-berth priority'],
    coachOrder: ['ENG', 'S1', 'S2', 'S3', 'S4', 'B1', 'B2', 'B3', 'A1', 'A2'],
    recommendedCoachIndex: 8,
  },
  {
    id: '12133-csmt-maq',
    number: '12133',
    name: 'Mangaluru Superfast Express',
    category: 'Superfast',
    fromCode: 'CSMT',
    toCode: 'MAQ',
    departureTime: '22:02',
    arrivalTime: '12:10',
    nextDayArrival: true,
    durationMinutes: 848,
    durationLabel: '14h 08m',
    distanceKm: 892,
    stopsCount: 9,
    daysOfRun: 'Daily',
    punctualityPercent: 93,
    classes: [
      makeClass('SL', 565, 'rac', 10),
      makeClass('3A', 1480, 'available', 27),
      makeClass('2A', 2110, 'available', 8),
    ],
    stops: buildStops(
      'CSMT',
      'MAQ',
      '22:02',
      '12:10',
      892,
      [
        { code: 'RN', arr: '04:05', dep: '04:10', dist: 420, day: 1 },
        { code: 'MAO', arr: '07:55', dep: '08:05', dist: 580, day: 1 },
      ],
      true
    ),
    accessibilityFeatures: ['Ground-level terminal departure & arrival', 'Fresh AC bedroll'],
    coachOrder: ['ENG', 'S1', 'S2', 'S3', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2'],
    recommendedCoachIndex: 5,
  },
  {
    id: '12619-csmt-maq',
    number: '12619',
    name: 'Matsyagandha Express',
    category: 'Superfast',
    fromCode: 'CSMT',
    toCode: 'MAQ',
    departureTime: '15:20',
    arrivalTime: '06:40',
    nextDayArrival: true,
    durationMinutes: 920,
    durationLabel: '15h 20m',
    distanceKm: 892,
    stopsCount: 12,
    daysOfRun: 'Daily',
    punctualityPercent: 88,
    classes: [
      makeClass('SL', 530, 'available', 51),
      makeClass('3A', 1390, 'rac', 6),
      makeClass('2A', 1995, 'waitlist', 5, 86),
    ],
    stops: buildStops(
      'CSMT',
      'MAQ',
      '15:20',
      '06:40',
      892,
      [{ code: 'MAO', arr: '01:45', dep: '01:55', dist: 580, day: 1 }],
      true
    ),
    accessibilityFeatures: ['Golden sunset coastal departure', 'Wheelchair escort available'],
    coachOrder: ['ENG', 'S1', 'S2', 'S3', 'B1', 'B2', 'B3', 'A1'],
    recommendedCoachIndex: 4,
  },

  // Mumbai (CSMT) <-> New Delhi (NDLS)
  {
    id: '12951-csmt-ndls',
    number: '12951',
    name: 'Mumbai Rajdhani Express',
    category: 'Rajdhani',
    fromCode: 'CSMT',
    toCode: 'NDLS',
    departureTime: '17:00',
    arrivalTime: '08:32',
    nextDayArrival: true,
    durationMinutes: 932,
    durationLabel: '15h 32m',
    distanceKm: 1386,
    stopsCount: 6,
    daysOfRun: 'Daily',
    punctualityPercent: 97,
    classes: [
      makeClass('3A', 2190, 'available', 18),
      makeClass('2A', 3090, 'available', 9),
      makeClass('1A', 5120, 'waitlist', 4, 78),
    ],
    stops: buildStops(
      'CSMT',
      'NDLS',
      '17:00',
      '08:32',
      1386,
      [
        { code: 'BRC', arr: '21:40', dep: '21:50', dist: 392 },
        { code: 'KOTA', arr: '03:15', dep: '03:25', dist: 920, day: 1 },
      ],
      true
    ),
    accessibilityFeatures: ['Full onboard dinner & breakfast', 'Priority flagship punctuality'],
    coachOrder: ['ENG', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'A3', 'H1'],
    recommendedCoachIndex: 5,
  },
  {
    id: '12953-csmt-ndls',
    number: '12953',
    name: 'August Kranti Rajdhani',
    category: 'Rajdhani',
    fromCode: 'CSMT',
    toCode: 'NDLS',
    departureTime: '17:10',
    arrivalTime: '09:45',
    nextDayArrival: true,
    durationMinutes: 995,
    durationLabel: '16h 35m',
    distanceKm: 1386,
    stopsCount: 8,
    daysOfRun: 'Daily',
    punctualityPercent: 94,
    classes: [
      makeClass('3A', 2090, 'rac', 7),
      makeClass('2A', 2980, 'waitlist', 9, 74),
      makeClass('1A', 4980, 'available', 4),
    ],
    stops: buildStops(
      'CSMT',
      'NDLS',
      '17:10',
      '09:45',
      1386,
      [{ code: 'BRC', arr: '22:10', dep: '22:20', dist: 392 }],
      true
    ),
    accessibilityFeatures: ['Quiet cabin layout', 'Bedding & meal service included'],
    coachOrder: ['ENG', 'B1', 'B2', 'B3', 'A1', 'A2', 'H1'],
    recommendedCoachIndex: 4,
  },
  {
    id: '12137-csmt-ndls',
    number: '12137',
    name: 'Punjab Mail Superfast',
    category: 'Superfast',
    fromCode: 'CSMT',
    toCode: 'NDLS',
    departureTime: '19:35',
    arrivalTime: '21:25',
    nextDayArrival: true,
    durationMinutes: 1550,
    durationLabel: '25h 50m',
    distanceKm: 1542,
    stopsCount: 16,
    daysOfRun: 'Daily',
    punctualityPercent: 87,
    classes: [
      makeClass('SL', 760, 'available', 68),
      makeClass('3A', 1840, 'available', 29),
      makeClass('2A', 2650, 'rac', 4),
    ],
    stops: buildStops(
      'CSMT',
      'NDLS',
      '19:35',
      '21:25',
      1542,
      [{ code: 'PUNE', arr: '22:55', dep: '23:00', dist: 192 }],
      true
    ),
    accessibilityFeatures: ['Affordable sleeper option', 'Senior lower-berth allocation'],
    coachOrder: ['ENG', 'S1', 'S2', 'S3', 'S4', 'B1', 'B2', 'B3', 'A1'],
    recommendedCoachIndex: 5,
  },

  // Bengaluru (SBC) <-> Mangaluru (MAQ)
  {
    id: '16515-sbc-maq',
    number: '16515',
    name: 'Karwar Vistadome Express',
    category: 'Superfast',
    fromCode: 'SBC',
    toCode: 'MAQ',
    departureTime: '07:00',
    arrivalTime: '16:15',
    durationMinutes: 555,
    durationLabel: '9h 15m',
    distanceKm: 446,
    stopsCount: 7,
    daysOfRun: 'Mon, Wed, Fri',
    punctualityPercent: 93,
    classes: [
      makeClass('CC', 745, 'available', 26),
      makeClass('EC', 1480, 'available', 12),
      makeClass('SL', 310, 'rac', 9),
    ],
    stops: buildStops('SBC', 'MAQ', '07:00', '16:15', 446, [
      { code: 'HAS', arr: '10:15', dep: '10:20', dist: 180 },
      { code: 'SBHR', arr: '13:45', dep: '13:50', dist: 350 },
    ]),
    accessibilityFeatures: ['Panoramic Sakleshpur Ghats glass roof', 'Daylight hill crossing'],
    coachOrder: ['ENG', 'S1', 'S2', 'C1', 'C2', 'E1', 'E2'],
    recommendedCoachIndex: 3,
  },
  {
    id: '16585-sbc-maq',
    number: '16585',
    name: 'Panchaganga Coastal Express',
    category: 'Mail Express',
    fromCode: 'SBC',
    toCode: 'MAQ',
    departureTime: '20:30',
    arrivalTime: '06:20',
    nextDayArrival: true,
    durationMinutes: 590,
    durationLabel: '9h 50m',
    distanceKm: 446,
    stopsCount: 8,
    daysOfRun: 'Daily',
    punctualityPercent: 92,
    classes: [
      makeClass('SL', 325, 'available', 48),
      makeClass('3A', 845, 'available', 21),
      makeClass('2A', 1240, 'waitlist', 7, 79),
    ],
    stops: buildStops(
      'SBC',
      'MAQ',
      '20:30',
      '06:20',
      446,
      [{ code: 'MYS', arr: '22:55', dep: '23:05', dist: 139 }],
      true
    ),
    accessibilityFeatures: ['Overnight Western Ghats sleeper', 'Fresh bedroll in AC coaches'],
    coachOrder: ['ENG', 'S1', 'S2', 'S3', 'B1', 'B2', 'B3', 'A1'],
    recommendedCoachIndex: 4,
  },
];

/**
 * Finds trains for any pair of stations, returning curated data when available
 * and deterministic, realistic express schedules for any other Indian corridor pair.
 */
export function findTrainsForRoute(fromCode: string, toCode: string): TrainService[] {
  if (!fromCode || !toCode || fromCode === toCode) return [];

  const exact = CURATED_TRAINS.filter(
    (train) => train.fromCode === fromCode && train.toCode === toCode
  );
  if (exact.length > 0) return exact;

  // Check reverse curated routes and synthesize faithful reverse timings
  const reverseMatches = CURATED_TRAINS.filter(
    (train) => train.fromCode === toCode && train.toCode === fromCode
  );
  if (reverseMatches.length > 0) {
    return reverseMatches.map((train, idx) => {
      const reversedNum = String(Number(train.number) + 1);
      const depHour = (7 + idx * 4) % 24;
      const depMin = idx % 2 === 0 ? '15' : '40';
      const depTotal = depHour * 60 + Number(depMin);
      const arrTotal = depTotal + train.durationMinutes;
      const arrHour = Math.floor(arrTotal / 60) % 24;
      const arrMin = arrTotal % 60;
      const nextDay = arrTotal >= 24 * 60;
      const depStr = `${String(depHour).padStart(2, '0')}:${depMin}`;
      const arrStr = `${String(arrHour).padStart(2, '0')}:${String(arrMin).padStart(2, '0')}`;
      return {
        ...train,
        id: `${reversedNum}-${fromCode}-${toCode}`,
        number: reversedNum,
        fromCode,
        toCode,
        departureTime: depStr,
        arrivalTime: arrStr,
        nextDayArrival: nextDay,
        stops: buildStops(fromCode, toCode, depStr, arrStr, train.distanceKm, [], nextDay),
      };
    });
  }

  // Fallback corridor synthesis for any pair of stations across the nationwide Indian directory
  const fromStation = resolveStationDisplay(fromCode);
  const toStation = resolveStationDisplay(toCode);
  if (!fromCode || !toCode || fromCode === toCode) return [];

  const seed = (fromCode.charCodeAt(0) + toCode.charCodeAt(0)) % 5;
  const baseDist = 520 + seed * 195;
  const baseDurMins = Math.round(baseDist * 0.72);
  const longCorridor = baseDist > 850;

  const trains: TrainService[] = [
    {
      id: `2269${seed}-${fromCode}-${toCode}`,
      number: `2269${seed + 1}`,
      name: `${toStation.city} Superfast Express`,
      category: 'Superfast',
      fromCode,
      toCode,
      departureTime: '06:30',
      arrivalTime: addMinutesToClock('06:30', baseDurMins).time,
      nextDayArrival: addMinutesToClock('06:30', baseDurMins).nextDay,
      durationMinutes: baseDurMins,
      durationLabel: formatDuration(baseDurMins),
      distanceKm: baseDist,
      stopsCount: longCorridor ? 7 : 4,
      daysOfRun: 'Daily',
      punctualityPercent: 95,
      classes: [
        makeClass('SL', Math.round(baseDist * 0.55), 'available', 44),
        makeClass('3A', Math.round(baseDist * 1.48), 'available', 21),
        makeClass('2A', Math.round(baseDist * 2.15), 'available', 9),
      ],
      stops: buildStops(
        fromCode,
        toCode,
        '06:30',
        addMinutesToClock('06:30', baseDurMins).time,
        baseDist,
        [],
        addMinutesToClock('06:30', baseDurMins).nextDay
      ),
      accessibilityFeatures: ['Lower-berth priority', 'Fresh AC bedroll included'],
      coachOrder: ['ENG', 'S1', 'S2', 'S3', 'B1', 'B2', 'B3', 'A1', 'A2'],
      recommendedCoachIndex: 4,
    },
    {
      id: `1264${seed}-${fromCode}-${toCode}`,
      number: `1264${seed + 3}`,
      name: `${fromStation.city}–${toStation.city} Duronto Link`,
      category: 'Rajdhani',
      fromCode,
      toCode,
      departureTime: '14:15',
      arrivalTime: addMinutesToClock('14:15', Math.round(baseDurMins * 0.88)).time,
      nextDayArrival: addMinutesToClock('14:15', Math.round(baseDurMins * 0.88)).nextDay,
      durationMinutes: Math.round(baseDurMins * 0.88),
      durationLabel: formatDuration(Math.round(baseDurMins * 0.88)),
      distanceKm: baseDist,
      stopsCount: 2,
      daysOfRun: 'Mon, Wed, Fri, Sun',
      punctualityPercent: 96,
      classes: [
        makeClass('3A', Math.round(baseDist * 1.62), 'rac', 6),
        makeClass('2A', Math.round(baseDist * 2.34), 'waitlist', 8, 80),
        makeClass('1A', Math.round(baseDist * 3.85), 'available', 5),
      ],
      stops: buildStops(
        fromCode,
        toCode,
        '14:15',
        addMinutesToClock('14:15', Math.round(baseDurMins * 0.88)).time,
        baseDist,
        [],
        addMinutesToClock('14:15', Math.round(baseDurMins * 0.88)).nextDay
      ),
      accessibilityFeatures: ['Non-stop express comfort', 'Onboard meal options'],
      coachOrder: ['ENG', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'H1'],
      recommendedCoachIndex: 5,
    },
    {
      id: `1102${seed}-${fromCode}-${toCode}`,
      number: `1102${seed + 5}`,
      name: `${toStation.city} Overnight Mail`,
      category: 'Mail Express',
      fromCode,
      toCode,
      departureTime: '21:10',
      arrivalTime: addMinutesToClock('21:10', baseDurMins + 55).time,
      nextDayArrival: true,
      durationMinutes: baseDurMins + 55,
      durationLabel: formatDuration(baseDurMins + 55),
      distanceKm: baseDist,
      stopsCount: 9,
      daysOfRun: 'Daily',
      punctualityPercent: 89,
      classes: [
        makeClass('SL', Math.round(baseDist * 0.52), 'waitlist', 12, 68),
        makeClass('3A', Math.round(baseDist * 1.42), 'available', 16),
        makeClass('2A', Math.round(baseDist * 2.08), 'available', 7),
      ],
      stops: buildStops(
        fromCode,
        toCode,
        '21:10',
        addMinutesToClock('21:10', baseDurMins + 55).time,
        baseDist,
        [],
        true
      ),
      accessibilityFeatures: ['Evening sleeping departure', 'Dedicated accessible coach'],
      coachOrder: ['ENG', 'S1', 'S2', 'S3', 'B1', 'B2', 'B3', 'A1'],
      recommendedCoachIndex: 4,
    },
  ];

  return trains;
}

function addMinutesToClock(start: string, mins: number): { time: string; nextDay: boolean } {
  const [h, m] = start.split(':').map(Number);
  const total = h * 60 + m + mins;
  const endH = Math.floor(total / 60) % 24;
  const endM = total % 60;
  return {
    time: `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`,
    nextDay: total >= 24 * 60,
  };
}

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'bk-cnf-01',
    pnr: '452-8910432',
    createdAt: 'Booked 2 days ago',
    train: CURATED_TRAINS[0],
    selectedClass: CURATED_TRAINS[0].classes[0],
    searchQuery: {
      tripType: 'one-way',
      fromCode: 'SBC',
      toCode: 'MYS',
      departureDate: getOffsetIsoDate(2),
      returnDate: getOffsetIsoDate(4),
      passengers: { adults: 1, youth: 0, seniors: 0 },
    },
    passengers: [
      {
        id: 'p-1',
        category: 'Adult',
        fullName: 'Ananya Sharma',
        age: '31',
        gender: 'Female',
        berthPreference: 'Window',
        needsAssistance: false,
      },
    ],
    contactEmail: 'ananya.sharma@example.in',
    contactPhone: '+91 98450 11223',
    totalFare: 495,
    paymentMethod: 'upi',
    paymentStatus: 'successful',
    ticketState: 'confirmed',
    coachNumber: 'C2',
    berthAssignments: ['Seat 24 · Window'],
    platformNumber: 'Platform 3',
    transactionRef: 'SAF-TXN-904812',
  },
  {
    id: 'bk-wl-02',
    pnr: '619-3304815',
    createdAt: 'Booked yesterday',
    train: CURATED_TRAINS[8],
    selectedClass: CURATED_TRAINS[8].classes[1],
    searchQuery: {
      tripType: 'one-way',
      fromCode: 'CSMT',
      toCode: 'MAQ',
      departureDate: getOffsetIsoDate(6),
      returnDate: getOffsetIsoDate(10),
      passengers: { adults: 1, youth: 0, seniors: 1 },
    },
    passengers: [
      {
        id: 'p-2',
        category: 'Adult',
        fullName: 'Rohan Kulkarni',
        age: '38',
        gender: 'Male',
        berthPreference: 'Upper',
        needsAssistance: false,
      },
      {
        id: 'p-3',
        category: 'Senior',
        fullName: 'Meera Kulkarni',
        age: '67',
        gender: 'Female',
        berthPreference: 'Lower',
        needsAssistance: true,
      },
    ],
    contactEmail: 'rohan.k@example.in',
    contactPhone: '+91 98201 44519',
    totalFare: 2840,
    paymentMethod: 'card',
    paymentStatus: 'successful',
    ticketState: 'waitlist',
    coachNumber: 'Waitlist Queue',
    berthAssignments: ['WL 8', 'WL 9'],
    platformNumber: 'Platform 15 (Tentative)',
    transactionRef: 'SAF-TXN-773190',
  },
  {
    id: 'bk-pend-03',
    pnr: '884-1029481',
    createdAt: '12 mins ago',
    train: CURATED_TRAINS[5],
    selectedClass: CURATED_TRAINS[5].classes[0],
    searchQuery: {
      tripType: 'one-way',
      fromCode: 'SBC',
      toCode: 'MAS',
      departureDate: getOffsetIsoDate(5),
      returnDate: getOffsetIsoDate(7),
      passengers: { adults: 1, youth: 0, seniors: 0 },
    },
    passengers: [
      {
        id: 'p-4',
        category: 'Adult',
        fullName: 'Vikram Nair',
        age: '44',
        gender: 'Male',
        berthPreference: 'Window',
        needsAssistance: false,
      },
    ],
    contactEmail: 'vikram.nair@example.in',
    contactPhone: '+91 99001 77420',
    totalFare: 895,
    paymentMethod: 'netbanking',
    paymentStatus: 'pending',
    ticketState: 'pending_payment',
    coachNumber: 'Held for 10m',
    berthAssignments: ['Pending Confirmation'],
    platformNumber: 'Platform 2',
    transactionRef: 'SAF-TXN-551904',
  },
  {
    id: 'bk-fail-04',
    pnr: '701-5539120',
    createdAt: '28 mins ago',
    train: CURATED_TRAINS[11],
    selectedClass: CURATED_TRAINS[11].classes[1],
    searchQuery: {
      tripType: 'one-way',
      fromCode: 'CSMT',
      toCode: 'NDLS',
      departureDate: getOffsetIsoDate(9),
      returnDate: getOffsetIsoDate(13),
      passengers: { adults: 1, youth: 0, seniors: 0 },
    },
    passengers: [
      {
        id: 'p-5',
        category: 'Adult',
        fullName: 'Ananya Sharma',
        age: '31',
        gender: 'Female',
        berthPreference: 'Lower',
        needsAssistance: false,
      },
    ],
    contactEmail: 'ananya.sharma@example.in',
    contactPhone: '+91 98450 11223',
    totalFare: 3090,
    paymentMethod: 'upi',
    paymentStatus: 'failed',
    ticketState: 'payment_failed',
    coachNumber: 'Seat Reserved (10m hold)',
    berthAssignments: ['Retry to Issue'],
    platformNumber: 'Platform 16',
    transactionRef: 'SAF-TXN-402819',
    failureReason:
      'Your UPI app timed out while waiting for bank confirmation. No money was deducted from your account.',
  },
];
