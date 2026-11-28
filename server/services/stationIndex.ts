import fs from 'node:fs';
import path from 'node:path';
import { StationDirectoryEntry, StationSearchResponse } from '../../shared/railwayTypes.js';

interface IndexedStation {
  entry: StationDirectoryEntry;
  codeLower: string;
  nameLower: string;
  cityLower: string;
  stateLower: string;
  hiLower: string;
  aliasesLower: string[];
  searchBlob: string;
}

let cachedIndex: IndexedStation[] | null = null;
let cachedByCode: Map<string, StationDirectoryEntry> | null = null;

function resolveStationsJsonPath(): string {
  const candidates = [
    path.resolve(process.cwd(), 'server/data/indian-stations.json'),
    path.resolve(process.cwd(), 'public/data/indian-stations.json'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('indian-stations.json dataset not found in server/data or public/data.');
}

function loadIndex(): IndexedStation[] {
  if (cachedIndex) return cachedIndex;

  const filePath = resolveStationsJsonPath();
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw) as StationDirectoryEntry[];

  const seenCodes = new Set<string>();
  const built: IndexedStation[] = [];
  const codeMap = new Map<string, StationDirectoryEntry>();

  for (const station of parsed) {
    const code = String(station.code || '').trim().toUpperCase();
    if (!code || seenCodes.has(code)) continue;
    seenCodes.add(code);

    const normalized: StationDirectoryEntry = {
      ...station,
      code,
      city: station.city || station.name,
      state: station.state || '',
    };

    const codeLower = code.toLowerCase();
    const nameLower = normalized.name.toLowerCase();
    const cityLower = normalized.city.toLowerCase();
    const stateLower = normalized.state.toLowerCase();
    const hiLower = (normalized.hi || '').toLowerCase();
    const aliasesLower = (normalized.aliases || []).map((a) => a.toLowerCase());

    built.push({
      entry: normalized,
      codeLower,
      nameLower,
      cityLower,
      stateLower,
      hiLower,
      aliasesLower,
      searchBlob: [codeLower, nameLower, cityLower, stateLower, hiLower, ...aliasesLower]
        .filter(Boolean)
        .join(' '),
    });
    codeMap.set(code, normalized);
  }

  cachedIndex = built;
  cachedByCode = codeMap;
  return cachedIndex;
}

export function getStationByCode(code: string): StationDirectoryEntry | null {
  loadIndex();
  return cachedByCode?.get(code.trim().toUpperCase()) ?? null;
}

export function getStationCount(): number {
  return loadIndex().length;
}

function scoreStation(item: IndexedStation, queryLower: string, tokens: string[]): number {
  if (item.codeLower === queryLower) return 1000;
  if (item.codeLower.startsWith(queryLower)) return 850 - (item.entry.tier ?? 3) * 10;
  if (item.cityLower === queryLower || item.aliasesLower.includes(queryLower)) {
    return 820 - (item.entry.tier ?? 3) * 10;
  }
  if (item.nameLower.startsWith(queryLower)) return 760 - (item.entry.tier ?? 3) * 10;
  if (item.cityLower.startsWith(queryLower)) return 720 - (item.entry.tier ?? 3) * 10;
  if (item.aliasesLower.some((a) => a.startsWith(queryLower))) {
    return 700 - (item.entry.tier ?? 3) * 10;
  }
  if (item.hiLower && item.hiLower.includes(queryLower)) {
    return 680 - (item.entry.tier ?? 3) * 10;
  }

  for (const token of tokens) {
    if (!item.searchBlob.includes(token)) return 0;
  }

  const tierBonus = item.entry.tier === 1 ? 180 : item.entry.tier === 2 ? 90 : 0;
  const wordBoundaryMatch =
    item.nameLower.includes(` ${queryLower}`) || item.cityLower.includes(` ${queryLower}`)
      ? 60
      : 0;
  return 400 + tierBonus + wordBoundaryMatch;
}

/**
 * Searches the full nationwide Indian station directory by code, name, city, state,
 * historical spelling aliases, or Hindi station name.
 */
export function searchStationDirectory(
  rawQuery: string,
  limit = 20
): StationSearchResponse {
  const index = loadIndex();
  const safeLimit = Math.max(1, Math.min(50, limit));
  const query = rawQuery.trim();

  if (!query) {
    const featuredCodes = ['SBC', 'MYS', 'MAQ', 'MAS', 'NDLS', 'MMCT', 'HWH', 'SC', 'ERS'];
    const featured = featuredCodes
      .map((code) => getStationByCode(code))
      .filter((s): s is StationDirectoryEntry => s !== null);
    return {
      query: '',
      totalMatches: index.length,
      stations: featured.slice(0, safeLimit),
      source: 'directory-index',
      cached: true,
    };
  }

  const queryLower = query.toLowerCase();
  const tokens = queryLower.split(/\s+/).filter(Boolean);
  const scored: { entry: StationDirectoryEntry; score: number }[] = [];

  for (const item of index) {
    const score = scoreStation(item, queryLower, tokens);
    if (score > 0) {
      scored.push({ entry: item.entry, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.entry.name.localeCompare(b.entry.name);
  });

  return {
    query,
    totalMatches: scored.length,
    stations: scored.slice(0, safeLimit).map((item) => item.entry),
    source: 'directory-index',
    cached: false,
  };
}
