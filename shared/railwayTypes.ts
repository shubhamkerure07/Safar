export type LiveRunningStatus =
  | 'ON TIME'
  | 'RUNNING LATE'
  | 'ARRIVED'
  | 'DEPARTED'
  | 'HALTED'
  | 'NOT STARTED'
  | 'CANCELLED'
  | 'DIVERTED'
  | 'DATA UNAVAILABLE';

export type DataFreshness = 'LIVE' | 'RECENT' | 'STALE';

export type PositionSourceKind =
  | 'OBSERVED_GPS'
  | 'LAST_REPORTED_STATION'
  | 'SCHEDULE_ESTIMATE'
  | 'UNAVAILABLE';

export type DelayTrend =
  | 'RECOVERING'
  | 'HOLDING'
  | 'WORSENING'
  | 'ON_TIME'
  | 'UNAVAILABLE';

export interface StationDirectoryEntry {
  code: string;
  name: string;
  city: string;
  state: string;
  zone?: string;
  lat: number | null;
  lon: number | null;
  hi?: string;
  aliases?: string[];
  tier?: number;
}

export interface StationSearchResponse {
  query: string;
  totalMatches: number;
  stations: StationDirectoryEntry[];
  source: 'directory-index' | 'provider' | 'client-cache';
  cached: boolean;
}

export interface TrainLookupResult {
  trainNumber: string;
  trainName: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  category: string;
  daysOfRun: string;
  sampleStatusHint?: LiveRunningStatus;
}

export interface RouteStationStop {
  sequence: number;
  stationCode: string;
  stationName: string;
  state?: string;
  lat: number | null;
  lon: number | null;
  scheduledArrival: string | null;
  actualArrival: string | null;
  scheduledDeparture: string | null;
  actualDeparture: string | null;
  delayMinutes: number | null;
  platform: string | null;
  distanceKm: number;
  dayOffset: number;
  stateVisual: 'passed' | 'current' | 'upcoming' | 'disrupted';
}

export interface LiveTrainPosition {
  lat: number;
  lon: number;
  source: PositionSourceKind;
  label: string;
}

export interface LiveTrainStatusResponse {
  trainNumber: string;
  trainName: string;
  journeyDate: string;
  runningStatus: LiveRunningStatus;
  statusHeadline: string;
  currentLocationText: string;
  previousStation: {
    code: string;
    name: string;
    departedAt?: string | null;
  } | null;
  currentStation: {
    code: string;
    name: string;
  } | null;
  nextStation: {
    code: string;
    name: string;
    expectedArrival?: string | null;
    delayMinutes?: number | null;
  } | null;
  delayMinutes: number | null;
  delayTrend: DelayTrend;
  destinationStation: {
    code: string;
    name: string;
    scheduledArrival?: string | null;
    expectedArrival?: string | null;
  } | null;
  completionPercent: number | null;
  platformNumber: string | null;
  position: LiveTrainPosition | null;
  lastUpdatedIso: string | null;
  freshness: DataFreshness;
  dataMode: 'LIVE' | 'DEMO';
  providerId: 'railradar' | 'railkit' | 'demo';
  providerLabel: string;
  disclaimer: string;
  timeline: RouteStationStop[];
  routeCoordinates: [number, number][];
  isStaleFallback?: boolean;
  errorMessage?: string;
}

export interface TrainScheduleResult {
  trainNumber: string;
  trainName: string;
  fromCode: string;
  toCode: string;
  daysOfRun: string;
  stops: RouteStationStop[];
}

export interface TrainRouteGeometry {
  trainNumber: string;
  coordinates: [number, number][];
  source: 'provider-geojson' | 'station-polyline';
}

export interface StationBoardItem {
  trainNumber: string;
  trainName: string;
  scheduledTime: string;
  expectedTime: string | null;
  delayMinutes: number | null;
  platform: string | null;
  status: LiveRunningStatus;
}

export interface StationBoardResult {
  stationCode: string;
  stationName: string;
  updatedIso: string;
  dataMode: 'LIVE' | 'DEMO';
  trains: StationBoardItem[];
}

export interface RailwayDataProvider {
  readonly providerId: 'railradar' | 'railkit' | 'demo';
  readonly providerLabel: string;
  readonly isLiveConfigured: boolean;
  searchStations(query: string, limit?: number): Promise<StationSearchResponse>;
  searchTrains(query: string, limit?: number): Promise<TrainLookupResult[]>;
  getTrainSchedule(trainNumber: string): Promise<TrainScheduleResult | null>;
  getLiveTrainStatus(
    trainNumber: string,
    journeyDate?: string,
    options?: { simulate?: 'timeout' | 'stale' | 'unavailable' }
  ): Promise<LiveTrainStatusResponse>;
  getTrainRoute(trainNumber: string): Promise<TrainRouteGeometry | null>;
  getStationBoard(stationCode: string): Promise<StationBoardResult | null>;
}
