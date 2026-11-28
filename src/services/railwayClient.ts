import {
  LiveTrainStatusResponse,
  StationBoardResult,
  StationDirectoryEntry,
  StationSearchResponse,
  TrainLookupResult,
  TrainScheduleResult,
} from '../../shared/railwayTypes';

const CACHE_STORAGE_KEY = 'safar:station-search-cache:v2';
const STATION_CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedStationSearch {
  expiresAt: number;
  response: StationSearchResponse;
}

const memoryStationQueryCache = new Map<string, CachedStationSearch>();
const knownStationsByCode = new Map<string, StationDirectoryEntry>();
let localFallbackDirectory: StationDirectoryEntry[] | null = null;
let localFallbackPromise: Promise<StationDirectoryEntry[]> | null = null;

function hydrateKnownStations(stations: StationDirectoryEntry[]): void {
  for (const station of stations) {
    if (station.code) {
      knownStationsByCode.set(station.code.toUpperCase(), station);
    }
  }
}

function readPersistentStationCache(key: string): StationSearchResponse | null {
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, CachedStationSearch>;
    const hit = parsed[key];
    if (!hit || Date.now() > hit.expiresAt) return null;
    hydrateKnownStations(hit.response.stations);
    return { ...hit.response, source: 'client-cache', cached: true };
  } catch {
    return null;
  }
}

function writePersistentStationCache(key: string, response: StationSearchResponse): void {
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, CachedStationSearch>) : {};
    const keys = Object.keys(parsed);
    if (keys.length > 40) {
      delete parsed[keys[0]];
    }
    parsed[key] = {
      expiresAt: Date.now() + STATION_CACHE_TTL_MS,
      response,
    };
    window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota issues
  }
}

async function loadFallbackStationDirectory(): Promise<StationDirectoryEntry[]> {
  if (localFallbackDirectory) return localFallbackDirectory;
  if (!localFallbackPromise) {
    localFallbackPromise = fetch('/data/indian-stations.json')
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load fallback station dataset.');
        return res.json() as Promise<StationDirectoryEntry[]>;
      })
      .then((list) => {
        localFallbackDirectory = list;
        hydrateKnownStations(list);
        return list;
      });
  }
  return localFallbackPromise;
}

function localClientSearch(
  list: StationDirectoryEntry[],
  rawQuery: string,
  limit: number
): StationSearchResponse {
  const query = rawQuery.trim();
  const q = query.toLowerCase();
  if (!q) {
    const featured = ['SBC', 'MYS', 'MAQ', 'MAS', 'NDLS', 'MMCT', 'HWH', 'SC', 'ERS'];
    const stations = featured
      .map((code) => list.find((s) => s.code === code))
      .filter((s): s is StationDirectoryEntry => Boolean(s));
    return {
      query: '',
      totalMatches: list.length,
      stations: stations.slice(0, limit),
      source: 'client-cache',
      cached: true,
    };
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const scored: { item: StationDirectoryEntry; score: number }[] = [];

  for (const s of list) {
    const codeL = s.code.toLowerCase();
    const nameL = s.name.toLowerCase();
    const cityL = s.city.toLowerCase();
    const stateL = (s.state || '').toLowerCase();
    const hiL = (s.hi || '').toLowerCase();
    const aliasesL = (s.aliases || []).map((a) => a.toLowerCase());
    const blob = `${codeL} ${nameL} ${cityL} ${stateL} ${hiL} ${aliasesL.join(' ')}`;

    if (!tokens.every((t) => blob.includes(t))) continue;

    let score = 400 + (s.tier === 1 ? 180 : s.tier === 2 ? 90 : 0);
    if (codeL === q) score = 1000;
    else if (codeL.startsWith(q)) score = 860 - (s.tier ?? 3) * 10;
    else if (cityL === q || aliasesL.includes(q)) score = 820 - (s.tier ?? 3) * 10;
    else if (nameL.startsWith(q) || cityL.startsWith(q)) score = 740 - (s.tier ?? 3) * 10;
    scored.push({ item: s, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
  return {
    query,
    totalMatches: scored.length,
    stations: scored.slice(0, limit).map((x) => x.item),
    source: 'client-cache',
    cached: true,
  };
}

export function rememberStation(station: StationDirectoryEntry): void {
  knownStationsByCode.set(station.code.toUpperCase(), station);
}

export function getRememberedStation(code: string): StationDirectoryEntry | null {
  return knownStationsByCode.get(code.trim().toUpperCase()) ?? null;
}

export async function searchStationsApi(
  query: string,
  limit = 20,
  signal?: AbortSignal
): Promise<StationSearchResponse> {
  const cacheKey = `${query.trim().toLowerCase()}:${limit}`;
  const memHit = memoryStationQueryCache.get(cacheKey);
  if (memHit && Date.now() <= memHit.expiresAt) {
    hydrateKnownStations(memHit.response.stations);
    return { ...memHit.response, source: 'client-cache', cached: true };
  }

  const diskHit = readPersistentStationCache(cacheKey);
  if (diskHit) {
    memoryStationQueryCache.set(cacheKey, {
      expiresAt: Date.now() + STATION_CACHE_TTL_MS,
      response: diskHit,
    });
    return diskHit;
  }

  try {
    const res = await fetch(
      `/api/stations/search?q=${encodeURIComponent(query)}&limit=${limit}`,
      { signal }
    );
    if (!res.ok) {
      throw new Error(`Station search failed (${res.status})`);
    }
    const data = (await res.json()) as StationSearchResponse;
    hydrateKnownStations(data.stations);
    memoryStationQueryCache.set(cacheKey, {
      expiresAt: Date.now() + STATION_CACHE_TTL_MS,
      response: data,
    });
    writePersistentStationCache(cacheKey, data);
    return data;
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') {
      throw err;
    }
    const fallbackList = await loadFallbackStationDirectory();
    const fallbackRes = localClientSearch(fallbackList, query, limit);
    hydrateKnownStations(fallbackRes.stations);
    return fallbackRes;
  }
}

export async function searchTrainsApi(
  query: string,
  limit = 15,
  signal?: AbortSignal
): Promise<{
  trains: TrainLookupResult[];
  dataMode: 'LIVE' | 'DEMO';
  providerId: string;
}> {
  const res = await fetch(
    `/api/trains/search?q=${encodeURIComponent(query)}&limit=${limit}`,
    { signal }
  );
  if (!res.ok) {
    throw new Error(`Unable to search trains (${res.status}).`);
  }
  return (await res.json()) as {
    trains: TrainLookupResult[];
    dataMode: 'LIVE' | 'DEMO';
    providerId: string;
  };
}

export async function fetchLiveTrainStatusApi(
  trainNumber: string,
  journeyDate?: string,
  simulate?: 'timeout' | 'stale' | 'unavailable'
): Promise<LiveTrainStatusResponse> {
  const params = new URLSearchParams({ number: trainNumber.trim() });
  if (journeyDate) params.set('date', journeyDate);
  if (simulate) params.set('simulate', simulate);

  const res = await fetch(`/api/trains/live?${params.toString()}`);
  const payload = (await res.json().catch(() => ({}))) as Partial<LiveTrainStatusResponse> & {
    error?: string;
  };

  if (!res.ok) {
    throw new Error(
      payload.error || `Unable to retrieve live running status (HTTP ${res.status}).`
    );
  }

  return payload as LiveTrainStatusResponse;
}

export async function fetchTrainScheduleApi(
  trainNumber: string
): Promise<TrainScheduleResult> {
  const res = await fetch(
    `/api/trains/schedule?number=${encodeURIComponent(trainNumber.trim())}`
  );
  if (!res.ok) {
    throw new Error(`Schedule unavailable (${res.status})`);
  }
  return (await res.json()) as TrainScheduleResult;
}

export async function fetchStationBoardApi(
  stationCode: string
): Promise<StationBoardResult> {
  const res = await fetch(
    `/api/stations/board?code=${encodeURIComponent(stationCode.trim())}`
  );
  if (!res.ok) {
    throw new Error(`Station board unavailable (${res.status})`);
  }
  return (await res.json()) as StationBoardResult;
}

export async function fetchProviderHealthApi(): Promise<{
  ok: boolean;
  providerId: string;
  providerLabel: string;
  dataMode: 'LIVE' | 'DEMO';
  stationCount: number;
}> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    throw new Error('Health endpoint unavailable');
  }
  return (await res.json()) as {
    ok: boolean;
    providerId: string;
    providerLabel: string;
    dataMode: 'LIVE' | 'DEMO';
    stationCount: number;
  };
}
