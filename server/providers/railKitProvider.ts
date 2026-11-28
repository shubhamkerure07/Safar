import {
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

const RAILKIT_BASE = 'https://api.railkit.in/api/v1';

function mapRailKitStatus(raw?: string, delay?: number | null): LiveRunningStatus {
  const s = String(raw || '').toUpperCase();
  if (s.includes('CANCEL')) return 'CANCELLED';
  if (s.includes('DIVERT')) return 'DIVERTED';
  if (s.includes('ARRIV')) return 'ARRIVED';
  if (s.includes('HALT')) return 'HALTED';
  if (s.includes('NOT')) return 'NOT STARTED';
  if (s.includes('DEPART')) return 'DEPARTED';
  if (typeof delay === 'number' && delay > 5) return 'RUNNING LATE';
  if (delay === 0 || s.includes('ON')) return 'ON TIME';
  return 'DATA UNAVAILABLE';
}

/**
 * Server-side RailKit API adapter. Keeps RAILKIT_API_KEY strictly on the server.
 */
export class RailKitProvider implements RailwayDataProvider {
  readonly providerId = 'railkit' as const;
  readonly providerLabel = 'RailKit Live API';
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
    const cacheKey = `rk:search:${clean.toLowerCase()}`;
    const cached = sharedServerCache.getFresh<TrainLookupResult[]>(cacheKey);
    if (cached) return cached;

    try {
      const payload = await fetchJsonWithTimeout<{ data?: Record<string, unknown>[] }>(
        `${RAILKIT_BASE}/trains/search?q=${encodeURIComponent(clean)}`,
        this.headers()
      );
      const rows = Array.isArray(payload.data) ? payload.data.slice(0, limit) : [];
      const mapped = rows.map((r) => ({
        trainNumber: String(r.trainNumber ?? r.number ?? ''),
        trainName: String(r.trainName ?? r.name ?? ''),
        fromCode: String(r.source ?? ''),
        fromName: String(r.sourceName ?? ''),
        toCode: String(r.destination ?? ''),
        toName: String(r.destinationName ?? ''),
        category: String(r.type ?? 'Express'),
        daysOfRun: String(r.runsOn ?? 'Check schedule'),
      }));
      sharedServerCache.set(cacheKey, mapped, 5 * 60 * 1000);
      return mapped;
    } catch {
      return [];
    }
  }

  async getTrainSchedule(trainNumber: string): Promise<TrainScheduleResult | null> {
    const clean = trainNumber.trim();
    const cacheKey = `rk:sched:${clean}`;
    const cached = sharedServerCache.getFresh<TrainScheduleResult>(cacheKey);
    if (cached) return cached;

    const payload = await fetchJsonWithTimeout<{ data?: Record<string, unknown> }>(
      `${RAILKIT_BASE}/trains/${encodeURIComponent(clean)}/info`,
      this.headers()
    );
    const data = payload.data;
    if (!data) return null;

    const rawStops = Array.isArray(data.route) ? (data.route as Record<string, unknown>[]) : [];
    const stops: RouteStationStop[] = rawStops.map((s, idx) => {
      const code = String(s.stationCode ?? s.code ?? '').toUpperCase();
      const station = getStationByCode(code);
      return {
        sequence: idx + 1,
        stationCode: code,
        stationName: String(s.stationName ?? station?.name ?? code),
        state: station?.state ?? '',
        lat: station?.lat ?? null,
        lon: station?.lon ?? null,
        scheduledArrival: (s.arrivalTime as string | null) ?? null,
        actualArrival: null,
        scheduledDeparture: (s.departureTime as string | null) ?? null,
        actualDeparture: null,
        delayMinutes: null,
        platform: (s.platform as string | null) ?? null,
        distanceKm: Number(s.distance ?? idx * 50),
        dayOffset: Number(s.day ?? 0),
        stateVisual: 'upcoming',
      };
    });

    const result: TrainScheduleResult = {
      trainNumber: clean,
      trainName: String(data.trainName ?? `Train ${clean}`),
      fromCode: stops[0]?.stationCode ?? '',
      toCode: stops[stops.length - 1]?.stationCode ?? '',
      daysOfRun: String(data.runsOn ?? 'Daily'),
      stops,
    };
    sharedServerCache.set(cacheKey, result, 60 * 60 * 1000);
    return result;
  }

  async getTrainRoute(trainNumber: string): Promise<TrainRouteGeometry | null> {
    const schedule = await this.getTrainSchedule(trainNumber);
    if (!schedule) return null;
    return {
      trainNumber,
      coordinates: schedule.stops
        .filter((s) => s.lat !== null && s.lon !== null)
        .map((s) => [s.lat!, s.lon!] as [number, number]),
      source: 'station-polyline',
    };
  }

  async getStationBoard(stationCode: string): Promise<StationBoardResult | null> {
    const clean = stationCode.trim().toUpperCase();
    const station = getStationByCode(clean);
    const payload = await fetchJsonWithTimeout<{ data?: Record<string, unknown>[] }>(
      `${RAILKIT_BASE}/stations/${encodeURIComponent(clean)}/live`,
      this.headers()
    );
    const rows = Array.isArray(payload.data) ? payload.data : [];
    return {
      stationCode: clean,
      stationName: station?.name ?? clean,
      updatedIso: new Date().toISOString(),
      dataMode: 'LIVE',
      trains: rows.map((r) => ({
        trainNumber: String(r.trainNumber ?? ''),
        trainName: String(r.trainName ?? ''),
        scheduledTime: String(r.scheduledTime ?? ''),
        expectedTime: (r.expectedTime as string | null) ?? null,
        delayMinutes: typeof r.delayMinutes === 'number' ? r.delayMinutes : null,
        platform: (r.platform as string | null) ?? null,
        status: mapRailKitStatus(String(r.status ?? '')),
      })),
    };
  }

  async getLiveTrainStatus(
    trainNumber: string,
    journeyDate?: string
  ): Promise<LiveTrainStatusResponse> {
    const clean = trainNumber.trim();
    const dateStr = journeyDate || new Date().toISOString().slice(0, 10);
    const cacheKey = `rk:live:${clean}:${dateStr}`;

    const fresh = sharedServerCache.getFresh<LiveTrainStatusResponse>(cacheKey);
    if (fresh) return fresh;

    try {
      const payload = await fetchJsonWithTimeout<{ data?: Record<string, unknown> }>(
        `${RAILKIT_BASE}/trains/${encodeURIComponent(clean)}/live/${encodeURIComponent(dateStr)}`,
        this.headers()
      );
      const data = payload.data;
      if (!data) throw new Error('Empty live status payload from RailKit.');

      const delayMinutes = typeof data.delayMinutes === 'number' ? data.delayMinutes : null;
      const status = mapRailKitStatus(String(data.status ?? ''), delayMinutes);
      const currentCode = String(data.currentStationCode ?? '').toUpperCase();
      const station = currentCode ? getStationByCode(currentCode) : null;

      const rawRoute = Array.isArray(data.route) ? (data.route as Record<string, unknown>[]) : [];
      const timeline: RouteStationStop[] = rawRoute.map((s, idx) => {
        const code = String(s.stationCode ?? s.code ?? '').toUpperCase();
        const st = getStationByCode(code);
        return {
          sequence: idx + 1,
          stationCode: code,
          stationName: String(s.stationName ?? st?.name ?? code),
          state: st?.state ?? '',
          lat: st?.lat ?? null,
          lon: st?.lon ?? null,
          scheduledArrival: (s.scheduledArrival as string | null) ?? null,
          actualArrival: (s.actualArrival as string | null) ?? null,
          scheduledDeparture: (s.scheduledDeparture as string | null) ?? null,
          actualDeparture: (s.actualDeparture as string | null) ?? null,
          delayMinutes: typeof s.delayMinutes === 'number' ? s.delayMinutes : null,
          platform: (s.platform as string | null) ?? null,
          distanceKm: Number(s.distance ?? idx * 45),
          dayOffset: Number(s.day ?? 0),
          stateVisual: code === currentCode ? 'current' : 'upcoming',
        };
      });

      const response: LiveTrainStatusResponse = {
        trainNumber: clean,
        trainName: String(data.trainName ?? `Train ${clean}`),
        journeyDate: dateStr,
        runningStatus: status,
        statusHeadline: String(data.statusMessage ?? status),
        currentLocationText: String(
          data.currentLocation ?? station?.name ?? 'Last reported status unavailable'
        ),
        previousStation: null,
        currentStation: currentCode
          ? { code: currentCode, name: station?.name ?? currentCode }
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
          delayMinutes === null ? 'UNAVAILABLE' : delayMinutes === 0 ? 'ON_TIME' : 'HOLDING',
        destinationStation:
          timeline.length > 0
            ? {
                code: timeline[timeline.length - 1].stationCode,
                name: timeline[timeline.length - 1].stationName,
                scheduledArrival: timeline[timeline.length - 1].scheduledArrival,
                expectedArrival: timeline[timeline.length - 1].actualArrival,
              }
            : null,
        completionPercent: null,
        platformNumber: (data.platform as string | null) ?? null,
        position:
          station?.lat && station?.lon
            ? {
                lat: station.lat,
                lon: station.lon,
                source: 'LAST_REPORTED_STATION',
                label: `Last reported at ${station.name} (${station.code})`,
              }
            : null,
        lastUpdatedIso: (data.updatedAt as string | undefined) ?? new Date().toISOString(),
        freshness: 'RECENT',
        dataMode: 'LIVE',
        providerId: this.providerId,
        providerLabel: this.providerLabel,
        disclaimer: 'Live status retrieved via RailKit server integration.',
        timeline,
        routeCoordinates: timeline
          .filter((s) => s.lat !== null && s.lon !== null)
          .map((s) => [s.lat!, s.lon!] as [number, number]),
      };

      sharedServerCache.set(cacheKey, response, 45 * 1000);
      return response;
    } catch (err) {
      const stale = sharedServerCache.getStale<LiveTrainStatusResponse>(cacheKey);
      if (stale) {
        return {
          ...stale.value,
          freshness: 'STALE',
          isStaleFallback: true,
        };
      }
      throw err;
    }
  }
}
