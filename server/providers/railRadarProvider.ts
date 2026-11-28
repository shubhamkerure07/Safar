import {
  DataFreshness,
  LiveRunningStatus,
  LiveTrainStatusResponse,
  RailwayDataProvider,
  RouteStationStop,
  StationBoardResult,
  StationSearchResponse,
  TrainLookupResult,
  TrainRouteGeometry,
  TrainScheduleResult,
} from '../../shared/railwayTypes.js';
import { getStationByCode, searchStationDirectory } from '../services/stationIndex.js';
import { sharedServerCache } from '../utils/cache.js';
import { fetchJsonWithTimeout } from '../utils/httpClient.js';

const RAILRADAR_BASE = 'https://api.railradar.in/v1';

interface RailRadarEnvelope<T> {
  success?: boolean;
  data?: T;
  meta?: {
    timestamp?: string;
    source?: string;
  };
  error?: { message?: string };
}

function classifyFreshness(isoTimestamp?: string | null): DataFreshness {
  if (!isoTimestamp) return 'STALE';
  const ageMs = Date.now() - new Date(isoTimestamp).getTime();
  if (Number.isNaN(ageMs)) return 'STALE';
  if (ageMs <= 3 * 60 * 1000) return 'LIVE';
  if (ageMs <= 15 * 60 * 1000) return 'RECENT';
  return 'STALE';
}

function mapStatus(raw?: string, delayMinutes?: number | null): LiveRunningStatus {
  const normalized = String(raw || '').toUpperCase();
  if (normalized.includes('CANCEL')) return 'CANCELLED';
  if (normalized.includes('DIVERT')) return 'DIVERTED';
  if (normalized.includes('ARRIV')) return 'ARRIVED';
  if (normalized.includes('HALT') || normalized.includes('STOP')) return 'HALTED';
  if (normalized.includes('NOT') && normalized.includes('START')) return 'NOT STARTED';
  if (normalized.includes('DEPART')) return 'DEPARTED';
  if (typeof delayMinutes === 'number' && delayMinutes > 5) return 'RUNNING LATE';
  if (normalized.includes('RUN') || normalized.includes('ON_TIME') || delayMinutes === 0) {
    return 'ON TIME';
  }
  return 'DATA UNAVAILABLE';
}

/**
 * Server-side RailRadar API adapter. Uses RAILRADAR_API_KEY exclusively from server env.
 */
export class RailRadarProvider implements RailwayDataProvider {
  readonly providerId = 'railradar' as const;
  readonly providerLabel = 'RailRadar Live API';
  readonly isLiveConfigured: boolean;
  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey.trim();
    this.isLiveConfigured = this.apiKey.length > 0;
  }

  private headers(): Record<string, string> {
    return {
      'x-api-key': this.apiKey,
      Authorization: `Bearer ${this.apiKey}`,
    };
  }

  async searchStations(query: string, limit = 20): Promise<StationSearchResponse> {
    return searchStationDirectory(query, limit);
  }

  async searchTrains(query: string, limit = 15): Promise<TrainLookupResult[]> {
    const clean = query.trim();
    if (!clean) return [];
    const cacheKey = `rr:search:${clean.toLowerCase()}`;
    const cached = sharedServerCache.getFresh<TrainLookupResult[]>(cacheKey);
    if (cached) return cached;

    try {
      const payload = await fetchJsonWithTimeout<RailRadarEnvelope<Record<string, unknown>[]>>(
        `${RAILRADAR_BASE}/lookup/trains?q=${encodeURIComponent(clean)}`,
        this.headers()
      );
      const rows = Array.isArray(payload.data) ? payload.data.slice(0, limit) : [];
      const mapped: TrainLookupResult[] = rows.map((row) => ({
        trainNumber: String(row.trainNumber ?? row.number ?? ''),
        trainName: String(row.trainName ?? row.name ?? 'Indian Railways Express'),
        fromCode: String(row.fromCode ?? row.source ?? ''),
        fromName: String(row.fromName ?? row.sourceName ?? ''),
        toCode: String(row.toCode ?? row.destination ?? ''),
        toName: String(row.toName ?? row.destinationName ?? ''),
        category: String(row.category ?? 'Express'),
        daysOfRun: String(row.runningDays ?? 'Check schedule'),
      }));
      sharedServerCache.set(cacheKey, mapped, 5 * 60 * 1000);
      return mapped;
    } catch {
      return [];
    }
  }

  async getTrainSchedule(trainNumber: string): Promise<TrainScheduleResult | null> {
    const clean = trainNumber.trim();
    const cacheKey = `rr:sched:${clean}`;
    const cached = sharedServerCache.getFresh<TrainScheduleResult>(cacheKey);
    if (cached) return cached;

    const payload = await fetchJsonWithTimeout<RailRadarEnvelope<Record<string, unknown>>>(
      `${RAILRADAR_BASE}/trains/${encodeURIComponent(clean)}`,
      this.headers()
    );
    const data = payload.data;
    if (!data) return null;

    const rawStops = Array.isArray(data.route)
      ? (data.route as Record<string, unknown>[])
      : Array.isArray(data.stops)
      ? (data.stops as Record<string, unknown>[])
      : [];

    const stops: RouteStationStop[] = rawStops.map((s, idx) => {
      const code = String(s.stationCode ?? s.code ?? '').toUpperCase();
      const station = getStationByCode(code);
      return {
        sequence: idx + 1,
        stationCode: code,
        stationName: String(s.stationName ?? station?.name ?? code),
        state: station?.state ?? '',
        lat: typeof s.lat === 'number' ? s.lat : station?.lat ?? null,
        lon: typeof s.lon === 'number' ? s.lon : station?.lon ?? null,
        scheduledArrival: (s.scheduledArrival as string | null) ?? null,
        actualArrival: null,
        scheduledDeparture: (s.scheduledDeparture as string | null) ?? null,
        actualDeparture: null,
        delayMinutes: null,
        platform: (s.platform as string | null) ?? null,
        distanceKm: Number(s.distance ?? idx * 50),
        dayOffset: Number(s.day ?? 0),
        stateVisual: 'upcoming',
      };
    });

    const result: TrainScheduleResult = {
      trainNumber: String(data.trainNumber ?? clean),
      trainName: String(data.trainName ?? `Train ${clean}`),
      fromCode: stops[0]?.stationCode ?? '',
      toCode: stops[stops.length - 1]?.stationCode ?? '',
      daysOfRun: String(data.daysOfRun ?? 'Daily'),
      stops,
    };
    sharedServerCache.set(cacheKey, result, 60 * 60 * 1000);
    return result;
  }

  async getTrainRoute(trainNumber: string): Promise<TrainRouteGeometry | null> {
    const clean = trainNumber.trim();
    const cacheKey = `rr:route:${clean}`;
    const cached = sharedServerCache.getFresh<TrainRouteGeometry>(cacheKey);
    if (cached) return cached;

    try {
      const payload = await fetchJsonWithTimeout<RailRadarEnvelope<Record<string, unknown>>>(
        `${RAILRADAR_BASE}/trains/${encodeURIComponent(clean)}/route`,
        this.headers()
      );
      const rawCoords = (payload.data?.coordinates ??
        (payload.data?.geometry as Record<string, unknown> | undefined)?.coordinates) as
        | [number, number][]
        | undefined;
      if (Array.isArray(rawCoords) && rawCoords.length > 0) {
        const coords = rawCoords.map(([lon, lat]) => [lat, lon] as [number, number]);
        const geo: TrainRouteGeometry = {
          trainNumber: clean,
          coordinates: coords,
          source: 'provider-geojson',
        };
        sharedServerCache.set(cacheKey, geo, 60 * 60 * 1000);
        return geo;
      }
    } catch {
      // Fallback to hydrated stop coordinates below
    }

    const schedule = await this.getTrainSchedule(clean);
    if (!schedule) return null;
    return {
      trainNumber: clean,
      coordinates: schedule.stops
        .filter((s) => s.lat !== null && s.lon !== null)
        .map((s) => [s.lat!, s.lon!] as [number, number]),
      source: 'station-polyline',
    };
  }

  async getStationBoard(stationCode: string): Promise<StationBoardResult | null> {
    const clean = stationCode.trim().toUpperCase();
    const station = getStationByCode(clean);
    const payload = await fetchJsonWithTimeout<RailRadarEnvelope<Record<string, unknown>[]>>(
      `${RAILRADAR_BASE}/stations/${encodeURIComponent(clean)}/live`,
      this.headers()
    );
    const rows = Array.isArray(payload.data) ? payload.data : [];
    return {
      stationCode: clean,
      stationName: station?.name ?? clean,
      updatedIso: payload.meta?.timestamp ?? new Date().toISOString(),
      dataMode: 'LIVE',
      trains: rows.map((r) => ({
        trainNumber: String(r.trainNumber ?? ''),
        trainName: String(r.trainName ?? ''),
        scheduledTime: String(r.scheduledTime ?? ''),
        expectedTime: (r.expectedTime as string | null) ?? null,
        delayMinutes: typeof r.delayMinutes === 'number' ? r.delayMinutes : null,
        platform: (r.platform as string | null) ?? null,
        status: mapStatus(String(r.status ?? ''), typeof r.delayMinutes === 'number' ? r.delayMinutes : null),
      })),
    };
  }

  async getLiveTrainStatus(
    trainNumber: string,
    journeyDate?: string
  ): Promise<LiveTrainStatusResponse> {
    const clean = trainNumber.trim();
    const dateStr = journeyDate || new Date().toISOString().slice(0, 10);
    const cacheKey = `rr:live:${clean}:${dateStr}`;

    const fresh = sharedServerCache.getFresh<LiveTrainStatusResponse>(cacheKey);
    if (fresh) return fresh;

    try {
      const payload = await fetchJsonWithTimeout<RailRadarEnvelope<Record<string, unknown>>>(
        `${RAILRADAR_BASE}/trains/${encodeURIComponent(clean)}/live?date=${encodeURIComponent(dateStr)}`,
        this.headers()
      );
      const data = payload.data;
      if (!data) {
        throw new Error('Empty live status payload from RailRadar.');
      }

      const delayMinutes = typeof data.delayMinutes === 'number' ? data.delayMinutes : null;
      const status = mapStatus(String(data.status ?? ''), delayMinutes);
      const updatedIso = payload.meta?.timestamp ?? (data.lastUpdated as string | undefined) ?? null;
      const freshness = classifyFreshness(updatedIso);

      const rawTimeline = Array.isArray(data.stations)
        ? (data.stations as Record<string, unknown>[])
        : [];
      const currentCode = String(data.currentStationCode ?? '').toUpperCase();
      let passedMarker = false;

      const timeline: RouteStationStop[] = rawTimeline.map((s, idx) => {
        const code = String(s.stationCode ?? s.code ?? '').toUpperCase();
        const st = getStationByCode(code);
        const isCurr = code && code === currentCode;
        if (isCurr) passedMarker = true;
        const visual: RouteStationStop['stateVisual'] =
          status === 'CANCELLED'
            ? 'disrupted'
            : isCurr
            ? 'current'
            : !passedMarker && Boolean(s.departed || s.actualDeparture)
            ? 'passed'
            : 'upcoming';

        return {
          sequence: idx + 1,
          stationCode: code,
          stationName: String(s.stationName ?? st?.name ?? code),
          state: st?.state ?? '',
          lat: typeof s.lat === 'number' ? s.lat : st?.lat ?? null,
          lon: typeof s.lon === 'number' ? s.lon : st?.lon ?? null,
          scheduledArrival: (s.scheduledArrival as string | null) ?? null,
          actualArrival: (s.actualArrival as string | null) ?? null,
          scheduledDeparture: (s.scheduledDeparture as string | null) ?? null,
          actualDeparture: (s.actualDeparture as string | null) ?? null,
          delayMinutes: typeof s.delayMinutes === 'number' ? s.delayMinutes : null,
          platform: (s.platform as string | null) ?? null,
          distanceKm: Number(s.distanceKm ?? idx * 45),
          dayOffset: Number(s.dayOffset ?? 0),
          stateVisual: visual,
        };
      });

      const lat = typeof data.lat === 'number' ? data.lat : null;
      const lon = typeof data.lon === 'number' ? data.lon : null;
      const fallbackStation = currentCode ? getStationByCode(currentCode) : null;

      const position =
        lat !== null && lon !== null
          ? {
              lat,
              lon,
              source: 'OBSERVED_GPS' as const,
              label: 'Observed GPS telemetry via RailRadar',
            }
          : fallbackStation?.lat && fallbackStation?.lon
          ? {
              lat: fallbackStation.lat,
              lon: fallbackStation.lon,
              source: 'LAST_REPORTED_STATION' as const,
              label: `Last reported station: ${fallbackStation.name} (${fallbackStation.code})`,
            }
          : null;

      const normalized: LiveTrainStatusResponse = {
        trainNumber: String(data.trainNumber ?? clean),
        trainName: String(data.trainName ?? `Train ${clean}`),
        journeyDate: dateStr,
        runningStatus: status,
        statusHeadline: String(
          data.statusMessage ??
            (delayMinutes && delayMinutes > 0
              ? `Running ${delayMinutes} min late`
              : status === 'ON TIME'
              ? 'Running on time'
              : 'Live update received')
        ),
        currentLocationText: String(
          data.currentLocation ?? fallbackStation?.name ?? 'Location update unavailable'
        ),
        previousStation: data.previousStationCode
          ? {
              code: String(data.previousStationCode),
              name: String(data.previousStationName ?? data.previousStationCode),
              departedAt: (data.previousDeparture as string | null) ?? null,
            }
          : null,
        currentStation: currentCode
          ? {
              code: currentCode,
              name: String(data.currentStationName ?? fallbackStation?.name ?? currentCode),
            }
          : null,
        nextStation: data.nextStationCode
          ? {
              code: String(data.nextStationCode),
              name: String(data.nextStationName ?? data.nextStationCode),
              expectedArrival: (data.nextExpectedArrival as string | null) ?? null,
              delayMinutes,
            }
          : null,
        delayMinutes,
        delayTrend:
          delayMinutes === null
            ? 'UNAVAILABLE'
            : delayMinutes === 0
            ? 'ON_TIME'
            : 'HOLDING',
        destinationStation:
          timeline.length > 0
            ? {
                code: timeline[timeline.length - 1].stationCode,
                name: timeline[timeline.length - 1].stationName,
                scheduledArrival: timeline[timeline.length - 1].scheduledArrival,
                expectedArrival: timeline[timeline.length - 1].actualArrival,
              }
            : null,
        completionPercent:
          typeof data.completionPercent === 'number' ? data.completionPercent : null,
        platformNumber: (data.platform as string | null) ?? null,
        position,
        lastUpdatedIso: updatedIso,
        freshness,
        dataMode: 'LIVE',
        providerId: this.providerId,
        providerLabel: this.providerLabel,
        disclaimer: 'Live data supplied via RailRadar server integration.',
        timeline,
        routeCoordinates: timeline
          .filter((s) => s.lat !== null && s.lon !== null)
          .map((s) => [s.lat!, s.lon!] as [number, number]),
      };

      sharedServerCache.set(cacheKey, normalized, 45 * 1000);
      return normalized;
    } catch (err) {
      const stale = sharedServerCache.getStale<LiveTrainStatusResponse>(cacheKey);
      if (stale) {
        return {
          ...stale.value,
          freshness: 'STALE',
          isStaleFallback: true,
          disclaimer:
            'Showing last cached live telemetry because upstream provider did not respond.',
        };
      }
      throw err;
    }
  }
}
