export type Language = 'en' | 'hi';

export type TripType = 'one-way' | 'return';

export type CoachClassCode = 'SL' | '3A' | '2A' | 'CC' | 'EC' | '1A';

export type AvailabilityKind = 'available' | 'rac' | 'waitlist' | 'sold_out';

export type PaymentStatusKind = 'successful' | 'pending' | 'failed';

export type BookingScreenStep =
  | 'train-class'
  | 'passengers'
  | 'payment'
  | 'waitlist'
  | 'payment-recovery'
  | 'ticket'
  | 'assistance';

export type AppView = 'home' | 'results' | 'booking' | 'bookings' | 'help' | 'track';

export interface Station {
  code: string;
  city: string;
  stationName: string;
  state: string;
  isPrimary: boolean;
  platformCount: number;
  accessibilityNote: string;
}

export interface TrainClassOption {
  code: CoachClassCode;
  name: string;
  simpleName: string;
  fare: number;
  availabilityKind: AvailabilityKind;
  availabilityLabel: string;
  simpleAvailabilityLabel: string;
  seatsLeft?: number;
  waitlistPosition?: number;
  confirmationChance?: number;
  amenities: string[];
  coachPrefix: string;
}

export interface RouteStop {
  stationCode: string;
  stationName: string;
  arrivalTime: string;
  departureTime: string;
  dayOffset: number;
  platform: string;
  distanceKm: number;
}

export interface TrainService {
  id: string;
  number: string;
  name: string;
  category: 'Vande Bharat' | 'Shatabdi' | 'Rajdhani' | 'Superfast' | 'Mail Express';
  fromCode: string;
  toCode: string;
  departureTime: string;
  arrivalTime: string;
  nextDayArrival?: boolean;
  durationMinutes: number;
  durationLabel: string;
  distanceKm: number;
  stopsCount: number;
  daysOfRun: string;
  punctualityPercent: number;
  classes: TrainClassOption[];
  stops: RouteStop[];
  accessibilityFeatures: string[];
  coachOrder: string[];
  recommendedCoachIndex: number;
}

export interface PassengerCount {
  adults: number;
  youth: number;
  seniors: number;
}

export interface SearchQuery {
  tripType: TripType;
  fromCode: string;
  toCode: string;
  departureDate: string;
  returnDate: string;
  passengers: PassengerCount;
}

export type BerthPreference =
  | 'No preference'
  | 'Lower'
  | 'Middle'
  | 'Upper'
  | 'Side Lower'
  | 'Window';

export interface PassengerDetail {
  id: string;
  category: 'Adult' | 'Youth' | 'Senior';
  fullName: string;
  age: string;
  gender: 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say';
  berthPreference: BerthPreference;
  needsAssistance: boolean;
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet';

export type PaymentSimulationOutcome = 'success' | 'failed' | 'pending';

export type TicketLifecycleState =
  | 'confirmed'
  | 'rac'
  | 'waitlist'
  | 'pending_payment'
  | 'payment_failed';

export interface BookingRecord {
  id: string;
  pnr: string;
  createdAt: string;
  train: TrainService;
  selectedClass: TrainClassOption;
  returnTrain?: TrainService;
  returnClass?: TrainClassOption;
  searchQuery: SearchQuery;
  passengers: PassengerDetail[];
  contactEmail: string;
  contactPhone: string;
  totalFare: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatusKind;
  ticketState: TicketLifecycleState;
  coachNumber: string;
  berthAssignments: string[];
  platformNumber: string;
  transactionRef: string;
  failureReason?: string;
}

export interface PopularJourney {
  id: string;
  fromCode: string;
  toCode: string;
  title: string;
  subtitle: string;
  duration: string;
  startingFare: number;
  trainsPerDay: number;
  image: string;
  tag: string;
}

export interface TravelStory {
  id: string;
  title: string;
  corridor: string;
  readTime: string;
  summary: string;
  fromCode: string;
  toCode: string;
  image: string;
}

export interface TicketCodeExplanation {
  code: string;
  title: string;
  simpleTitle: string;
  category: 'Status' | 'Coach Class';
  canBoard: boolean;
  summary: string;
  simpleSummary: string;
  whatHappensNext: string;
  comfortDetails: string[];
  berthCountPerBay?: string;
  beddingIncluded?: boolean;
  acIncluded?: boolean;
  badgeTone: 'navy' | 'terracotta' | 'emerald' | 'amber' | 'rose';
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  preferredAssistance: boolean;
}
