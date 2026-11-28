import {
  DelayTrend,
  LiveRunningStatus,
  PositionSourceKind,
  RouteStationStop,
} from '../../shared/railwayTypes.js';
import { getStationByCode } from './stationIndex.js';

export interface DemoTrainStopSeed {
  code: string;
  schedArr: string | null;
  schedDep: string | null;
  distanceKm: number;
  dayOffset: number;
  platform: string | null;
}

export interface DemoTrainDefinition {
  trainNumber: string;
  trainName: string;
  category: string;
  daysOfRun: string;
  runningStatus: LiveRunningStatus;
  delayMinutes: number | null;
  delayTrend: DelayTrend;
  currentStopIndex: number; // -1 if not started or unavailable
  betweenNextStop?: boolean;
  positionSource: PositionSourceKind;
  disruptedFromIndex?: number;
  statusHeadline: string;
  locationNote: string;
  stops: DemoTrainStopSeed[];
}

export const DEMO_TRAINS: DemoTrainDefinition[] = [
  {
    trainNumber: '12007',
    trainName: 'Mysuru Shatabdi Express',
    category: 'Shatabdi',
    daysOfRun: 'Daily except Wed',
    runningStatus: 'RUNNING LATE',
    delayMinutes: 25,
    delayTrend: 'RECOVERING',
    currentStopIndex: 2,
    betweenNextStop: true,
    positionSource: 'LAST_REPORTED_STATION',
    statusHeadline: 'Running 25 min late · Recovering time after Katpadi',
    locationNote: 'Last reported departing KSR Bengaluru City (SBC), en route to Mandya (MDY)',
    stops: [
      { code: 'MAS', schedArr: null, schedDep: '06:00', distanceKm: 0, dayOffset: 0, platform: '4' },
      { code: 'KPD', schedArr: '07:43', schedDep: '07:45', distanceKm: 130, dayOffset: 0, platform: '2' },
      { code: 'SBC', schedArr: '10:45', schedDep: '11:00', distanceKm: 362, dayOffset: 0, platform: '5' },
      { code: 'MDY', schedArr: '12:12', schedDep: '12:14', distanceKm: 455, dayOffset: 0, platform: '1' },
      { code: 'MYS', schedArr: '13:05', schedDep: null, distanceKm: 501, dayOffset: 0, platform: '2' },
    ],
  },
  {
    trainNumber: '20607',
    trainName: 'Chennai–Mysuru Vande Bharat Express',
    category: 'Vande Bharat',
    daysOfRun: 'Mon, Tue, Thu, Fri, Sat, Sun',
    runningStatus: 'ON TIME',
    delayMinutes: 0,
    delayTrend: 'ON_TIME',
    currentStopIndex: 2,
    betweenNextStop: true,
    positionSource: 'SCHEDULE_ESTIMATE',
    statusHeadline: 'Running on schedule',
    locationNote: 'Departed KSR Bengaluru City (SBC) on time · Approaching Mandya',
    stops: [
      { code: 'MAS', schedArr: null, schedDep: '05:50', distanceKm: 0, dayOffset: 0, platform: '3' },
      { code: 'KPD', schedArr: '07:23', schedDep: '07:25', distanceKm: 130, dayOffset: 0, platform: '1' },
      { code: 'SBC', schedArr: '10:20', schedDep: '10:25', distanceKm: 362, dayOffset: 0, platform: '7' },
      { code: 'MDY', schedArr: '11:36', schedDep: '11:38', distanceKm: 455, dayOffset: 0, platform: '1' },
      { code: 'MYS', schedArr: '12:25', schedDep: null, distanceKm: 501, dayOffset: 0, platform: '1' },
    ],
  },
  {
    trainNumber: '12627',
    trainName: 'Karnataka Superfast Express',
    category: 'Superfast',
    daysOfRun: 'Daily',
    runningStatus: 'RUNNING LATE',
    delayMinutes: 18,
    delayTrend: 'RECOVERING',
    currentStopIndex: 3,
    betweenNextStop: true,
    positionSource: 'LAST_REPORTED_STATION',
    statusHeadline: 'Running 18 min late · Gradually making up time',
    locationNote: 'Passed Pune Jn (PUNE) · En route to Bhopal Jn (BPL)',
    stops: [
      { code: 'SBC', schedArr: null, schedDep: '19:20', distanceKm: 0, dayOffset: 0, platform: '1' },
      { code: 'TK', schedArr: '20:28', schedDep: '20:30', distanceKm: 70, dayOffset: 0, platform: '2' },
      { code: 'ASK', schedArr: '21:55', schedDep: '22:00', distanceKm: 166, dayOffset: 0, platform: '1' },
      { code: 'PUNE', schedArr: '10:15', schedDep: '10:25', distanceKm: 840, dayOffset: 1, platform: '3' },
      { code: 'BPL', schedArr: '01:05', schedDep: '01:15', distanceKm: 1680, dayOffset: 2, platform: '2' },
      { code: 'NDLS', schedArr: '09:00', schedDep: null, distanceKm: 2380, dayOffset: 2, platform: '4' },
    ],
  },
  {
    trainNumber: '12951',
    trainName: 'Mumbai Central–New Delhi Rajdhani',
    category: 'Rajdhani',
    daysOfRun: 'Daily',
    runningStatus: 'ON TIME',
    delayMinutes: 0,
    delayTrend: 'ON_TIME',
    currentStopIndex: 2,
    betweenNextStop: true,
    positionSource: 'OBSERVED_GPS',
    statusHeadline: 'On time · Smooth overnight Rajdhani run',
    locationNote: 'Cleared Vadodara Jn (BRC) · Next scheduled halt Ratlam Jn (RTM)',
    stops: [
      { code: 'MMCT', schedArr: null, schedDep: '17:00', distanceKm: 0, dayOffset: 0, platform: '5' },
      { code: 'ST', schedArr: '19:43', schedDep: '19:48', distanceKm: 263, dayOffset: 0, platform: '1' },
      { code: 'BRC', schedArr: '21:16', schedDep: '21:26', distanceKm: 392, dayOffset: 0, platform: '2' },
      { code: 'RTM', schedArr: '00:35', schedDep: '00:38', distanceKm: 654, dayOffset: 1, platform: '4' },
      { code: 'KOTA', schedArr: '03:15', schedDep: '03:25', distanceKm: 920, dayOffset: 1, platform: '2' },
      { code: 'NDLS', schedArr: '08:32', schedDep: null, distanceKm: 1386, dayOffset: 1, platform: '3' },
    ],
  },
  {
    trainNumber: '12840',
    trainName: 'Chennai–Howrah Mail',
    category: 'Mail Express',
    daysOfRun: 'Daily',
    runningStatus: 'DEPARTED',
    delayMinutes: 14,
    delayTrend: 'HOLDING',
    currentStopIndex: 2,
    betweenNextStop: true,
    positionSource: 'LAST_REPORTED_STATION',
    statusHeadline: 'Departed Visakhapatnam (VSKP) · 14 min behind schedule',
    locationNote: 'Departed Visakhapatnam Jn (VSKP) · Next major stop Bhubaneswar (BBS)',
    stops: [
      { code: 'MAS', schedArr: null, schedDep: '19:15', distanceKm: 0, dayOffset: 0, platform: '6' },
      { code: 'BZA', schedArr: '01:55', schedDep: '02:05', distanceKm: 431, dayOffset: 1, platform: '4' },
      { code: 'VSKP', schedArr: '07:50', schedDep: '08:10', distanceKm: 781, dayOffset: 1, platform: '1' },
      { code: 'BBS', schedArr: '14:25', schedDep: '14:35', distanceKm: 1224, dayOffset: 1, platform: '3' },
      { code: 'HWH', schedArr: '22:10', schedDep: null, distanceKm: 1662, dayOffset: 1, platform: '9' },
    ],
  },
  {
    trainNumber: '12723',
    trainName: 'Telangana Express',
    category: 'Superfast',
    daysOfRun: 'Daily',
    runningStatus: 'ARRIVED',
    delayMinutes: 0,
    delayTrend: 'ON_TIME',
    currentStopIndex: 4,
    betweenNextStop: false,
    positionSource: 'LAST_REPORTED_STATION',
    statusHeadline: 'Arrived at final destination New Delhi (NDLS)',
    locationNote: 'Arrived at New Delhi (NDLS) Platform 6 on schedule',
    stops: [
      { code: 'HYB', schedArr: null, schedDep: '06:25', distanceKm: 0, dayOffset: 0, platform: '1' },
      { code: 'SC', schedArr: '06:45', schedDep: '06:55', distanceKm: 9, dayOffset: 0, platform: '4' },
      { code: 'NGP', schedArr: '15:10', schedDep: '15:20', distanceKm: 583, dayOffset: 0, platform: '2' },
      { code: 'BPL', schedArr: '21:15', schedDep: '21:25', distanceKm: 973, dayOffset: 0, platform: '1' },
      { code: 'NDLS', schedArr: '07:40', schedDep: null, distanceKm: 1677, dayOffset: 1, platform: '6' },
    ],
  },
  {
    trainNumber: '12625',
    trainName: 'Kerala Superfast Express',
    category: 'Superfast',
    daysOfRun: 'Daily',
    runningStatus: 'HALTED',
    delayMinutes: 9,
    delayTrend: 'HOLDING',
    currentStopIndex: 2,
    betweenNextStop: false,
    positionSource: 'LAST_REPORTED_STATION',
    statusHeadline: 'Currently halted at Coimbatore Jn (CBE) · 9 min late',
    locationNote: 'Stopped at Coimbatore Jn (CBE) Platform 2',
    stops: [
      { code: 'TVC', schedArr: null, schedDep: '12:20', distanceKm: 0, dayOffset: 0, platform: '1' },
      { code: 'ERS', schedArr: '16:15', schedDep: '16:25', distanceKm: 220, dayOffset: 0, platform: '3' },
      { code: 'CBE', schedArr: '19:47', schedDep: '19:55', distanceKm: 410, dayOffset: 0, platform: '2' },
      { code: 'BZA', schedArr: '11:20', schedDep: '11:30', distanceKm: 1295, dayOffset: 1, platform: '5' },
      { code: 'NGP', schedArr: '21:45', schedDep: '21:55', distanceKm: 1962, dayOffset: 1, platform: '1' },
      { code: 'NDLS', schedArr: '13:15', schedDep: null, distanceKm: 3036, dayOffset: 2, platform: '8' },
    ],
  },
  {
    trainNumber: '10111',
    trainName: 'Konkan Kanya Express',
    category: 'Mail Express',
    daysOfRun: 'Daily',
    runningStatus: 'NOT STARTED',
    delayMinutes: 0,
    delayTrend: 'ON_TIME',
    currentStopIndex: -1,
    betweenNextStop: false,
    positionSource: 'SCHEDULE_ESTIMATE',
    statusHeadline: 'Not started yet · Scheduled departure 23:05 from Mumbai CSMT',
    locationNote: 'Rake scheduled for Mumbai CSMT (CSMT) Platform 15',
    stops: [
      { code: 'CSMT', schedArr: null, schedDep: '23:05', distanceKm: 0, dayOffset: 0, platform: '15' },
      { code: 'RN', schedArr: '05:15', schedDep: '05:20', distanceKm: 420, dayOffset: 1, platform: '2' },
      { code: 'MAO', schedArr: '09:10', schedDep: '09:20', distanceKm: 580, dayOffset: 1, platform: '1' },
      { code: 'MAQ', schedArr: '13:30', schedDep: null, distanceKm: 892, dayOffset: 1, platform: '1' },
    ],
  },
  {
    trainNumber: '16515',
    trainName: 'Yesvantpur–Karwar Vistadome Express',
    category: 'Superfast',
    daysOfRun: 'Mon, Wed, Fri',
    runningStatus: 'DIVERTED',
    delayMinutes: 45,
    delayTrend: 'WORSENING',
    currentStopIndex: 1,
    betweenNextStop: true,
    disruptedFromIndex: 2,
    positionSource: 'LAST_REPORTED_STATION',
    statusHeadline: 'Diverted route advisory · 45 min delay expected',
    locationNote: 'Running via diversion between Arsikere (ASK) and Mangaluru (MAQ)',
    stops: [
      { code: 'YPR', schedArr: null, schedDep: '07:00', distanceKm: 0, dayOffset: 0, platform: '3' },
      { code: 'TK', schedArr: '08:02', schedDep: '08:04', distanceKm: 64, dayOffset: 0, platform: '1' },
      { code: 'ASK', schedArr: '09:25', schedDep: '09:30', distanceKm: 160, dayOffset: 0, platform: '2' },
      { code: 'MAQ', schedArr: '16:15', schedDep: null, distanceKm: 446, dayOffset: 0, platform: '3' },
    ],
  },
  {
    trainNumber: '16589',
    trainName: 'Rani Chennamma Express',
    category: 'Mail Express',
    daysOfRun: 'Daily',
    runningStatus: 'CANCELLED',
    delayMinutes: null,
    delayTrend: 'UNAVAILABLE',
    currentStopIndex: 0,
    disruptedFromIndex: 0,
    positionSource: 'UNAVAILABLE',
    statusHeadline: 'Service cancelled for selected journey date',
    locationNote: 'Operational track maintenance between Bengaluru and Hubballi',
    stops: [
      { code: 'SBC', schedArr: null, schedDep: '21:15', distanceKm: 0, dayOffset: 0, platform: null },
      { code: 'TK', schedArr: '22:25', schedDep: '22:27', distanceKm: 70, dayOffset: 0, platform: null },
      { code: 'ASK', schedArr: '23:55', schedDep: '00:00', distanceKm: 166, dayOffset: 1, platform: null },
      { code: 'UBL', schedArr: '05:45', schedDep: null, distanceKm: 469, dayOffset: 1, platform: null },
    ],
  },
  {
    trainNumber: '12133',
    trainName: 'Mumbai–Mangaluru Superfast Express',
    category: 'Superfast',
    daysOfRun: 'Daily',
    runningStatus: 'RUNNING LATE',
    delayMinutes: 32,
    delayTrend: 'WORSENING',
    currentStopIndex: 1,
    betweenNextStop: true,
    positionSource: 'LAST_REPORTED_STATION',
    statusHeadline: 'Running 32 min late on Konkan corridor',
    locationNote: 'Departed Ratnagiri (RN) · Approaching Madgaon (MAO)',
    stops: [
      { code: 'CSMT', schedArr: null, schedDep: '22:02', distanceKm: 0, dayOffset: 0, platform: '16' },
      { code: 'RN', schedArr: '04:05', schedDep: '04:10', distanceKm: 420, dayOffset: 1, platform: '1' },
      { code: 'MAO', schedArr: '07:55', schedDep: '08:05', distanceKm: 580, dayOffset: 1, platform: '2' },
      { code: 'MAQ', schedArr: '12:10', schedDep: null, distanceKm: 892, dayOffset: 1, platform: '2' },
    ],
  },
  {
    trainNumber: '12301',
    trainName: 'Howrah–New Delhi Rajdhani Express',
    category: 'Rajdhani',
    daysOfRun: 'Daily except Fri',
    runningStatus: 'ON TIME',
    delayMinutes: 0,
    delayTrend: 'ON_TIME',
    currentStopIndex: 2,
    betweenNextStop: true,
    positionSource: 'OBSERVED_GPS',
    statusHeadline: 'On time · Approaching Kanpur Central',
    locationNote: 'Passed Prayagraj Jn (PRYJ) on time · Next stop Kanpur Central (CNB)',
    stops: [
      { code: 'HWH', schedArr: null, schedDep: '16:50', distanceKm: 0, dayOffset: 0, platform: '9' },
      { code: 'PNBE', schedArr: '23:10', schedDep: '23:15', distanceKm: 532, dayOffset: 0, platform: '1' },
      { code: 'PRYJ', schedArr: '04:40', schedDep: '04:43', distanceKm: 817, dayOffset: 1, platform: '2' },
      { code: 'CNB', schedArr: '06:35', schedDep: '06:40', distanceKm: 1011, dayOffset: 1, platform: '3' },
      { code: 'NDLS', schedArr: '10:05', schedDep: null, distanceKm: 1451, dayOffset: 1, platform: '1' },
    ],
  },
  {
    trainNumber: '22691',
    trainName: 'Bengaluru–Hazrat Nizamuddin Rajdhani',
    category: 'Rajdhani',
    daysOfRun: 'Daily',
    runningStatus: 'DATA UNAVAILABLE',
    delayMinutes: null,
    delayTrend: 'UNAVAILABLE',
    currentStopIndex: -1,
    positionSource: 'UNAVAILABLE',
    statusHeadline: 'Live arrival & running telemetry currently unavailable',
    locationNote: 'Live telemetry feed not reported for this departure yet',
    stops: [
      { code: 'SBC', schedArr: null, schedDep: '20:00', distanceKm: 0, dayOffset: 0, platform: '8' },
      { code: 'SC', schedArr: '06:50', schedDep: '07:05', distanceKm: 678, dayOffset: 1, platform: '1' },
      { code: 'NGP', schedArr: '15:55', schedDep: '16:00', distanceKm: 1252, dayOffset: 1, platform: '2' },
      { code: 'BPL', schedArr: '21:15', schedDep: '21:20', distanceKm: 1642, dayOffset: 1, platform: '1' },
      { code: 'NZM', schedArr: '05:30', schedDep: null, distanceKm: 2368, dayOffset: 2, platform: '4' },
    ],
  },
];

export function shiftClock(clock: string | null, addMinutes: number | null): string | null {
  if (!clock || addMinutes === null) return clock;
  const parts = clock.split(':').map(Number);
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return clock;
  }
  const total = (parts[0] * 60 + parts[1] + addMinutes + 1440) % 1440;
  const h = String(Math.floor(total / 60)).padStart(2, '0');
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function hydrateStopCoordinates(stops: DemoTrainStopSeed[]): RouteStationStop[] {
  return stops.map((stop, idx) => {
    const station = getStationByCode(stop.code);
    return {
      sequence: idx + 1,
      stationCode: stop.code,
      stationName: station?.name ?? stop.code,
      state: station?.state ?? '',
      lat: station?.lat ?? null,
      lon: station?.lon ?? null,
      scheduledArrival: stop.schedArr,
      actualArrival: null,
      scheduledDeparture: stop.schedDep,
      actualDeparture: null,
      delayMinutes: null,
      platform: stop.platform,
      distanceKm: stop.distanceKm,
      dayOffset: stop.dayOffset,
      stateVisual: 'upcoming',
    };
  });
}
