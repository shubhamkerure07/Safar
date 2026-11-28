import type { IncomingMessage, ServerResponse } from 'node:http';
import { getRailwayProvider } from './providers/providerFactory.js';
import { getStationCount, searchStationDirectory } from './services/stationIndex.js';
import { checkRateLimit } from './utils/throttle.js';

function sendJson(res: ServerResponse, statusCode: number, body: unknown, cacheControl?: string): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (cacheControl) {
    res.setHeader('Cache-Control', cacheControl);
  }
  res.end(JSON.stringify(body));
}

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'local';
}

export async function dispatchRailwayApi(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  const rawUrl = req.url || '/';
  const url = new URL(rawUrl, 'http://localhost');
  const pathname = url.pathname;

  if (!pathname.startsWith('/api/')) {
    return false;
  }

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return true;
  }

  const clientIp = getClientIp(req);
  const isSearchEndpoint =
    pathname === '/api/stations/search' || pathname === '/api/trains/search';
  const rate = checkRateLimit(
    `${clientIp}:${isSearchEndpoint ? 'search' : 'live'}`,
    isSearchEndpoint ? 120 : 30,
    60 * 1000
  );

  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    sendJson(res, 429, {
      error: 'Too many requests. Please wait a few seconds before retrying.',
      retryAfterSeconds: rate.retryAfterSeconds,
    });
    return true;
  }

  const provider = getRailwayProvider();

  try {
    if (pathname === '/api/health') {
      sendJson(res, 200, {
        ok: true,
        providerId: provider.providerId,
        providerLabel: provider.providerLabel,
        dataMode: provider.isLiveConfigured ? 'LIVE' : 'DEMO',
        stationCount: getStationCount(),
      });
      return true;
    }

    if (pathname === '/api/stations/search') {
      const q = url.searchParams.get('q') ?? '';
      const limit = Number(url.searchParams.get('limit') ?? '20');
      const result = searchStationDirectory(q, Number.isFinite(limit) ? limit : 20);
      sendJson(res, 200, result, 'public, max-age=300');
      return true;
    }

    if (pathname === '/api/trains/search') {
      const q = url.searchParams.get('q') ?? '';
      const limit = Number(url.searchParams.get('limit') ?? '15');
      const trains = await provider.searchTrains(q, Number.isFinite(limit) ? limit : 15);
      sendJson(res, 200, {
        query: q,
        providerId: provider.providerId,
        dataMode: provider.isLiveConfigured ? 'LIVE' : 'DEMO',
        trains,
      });
      return true;
    }

    if (pathname === '/api/trains/schedule') {
      const number = url.searchParams.get('number') ?? '';
      if (!number.trim()) {
        sendJson(res, 400, { error: 'Missing required parameter: number' });
        return true;
      }
      const schedule = await provider.getTrainSchedule(number);
      if (!schedule) {
        sendJson(res, 404, { error: `Schedule not found for train ${number}` });
        return true;
      }
      sendJson(res, 200, schedule, 'public, max-age=3600');
      return true;
    }

    if (pathname === '/api/trains/live') {
      const number = url.searchParams.get('number') ?? '';
      const date = url.searchParams.get('date') ?? undefined;
      const simulate = url.searchParams.get('simulate') as
        | 'timeout'
        | 'stale'
        | 'unavailable'
        | null;

      if (!number.trim()) {
        sendJson(res, 400, { error: 'Missing required parameter: number' });
        return true;
      }

      const live = await provider.getLiveTrainStatus(number, date, {
        simulate: simulate ?? undefined,
      });
      sendJson(res, 200, live, 'no-store');
      return true;
    }

    if (pathname === '/api/stations/board') {
      const code = url.searchParams.get('code') ?? '';
      if (!code.trim()) {
        sendJson(res, 400, { error: 'Missing required parameter: code' });
        return true;
      }
      const board = await provider.getStationBoard(code);
      if (!board) {
        sendJson(res, 404, { error: `Station not found: ${code}` });
        return true;
      }
      sendJson(res, 200, board, 'no-store');
      return true;
    }

    sendJson(res, 404, { error: 'Unknown railway API endpoint' });
    return true;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to fetch railway data right now.';
    sendJson(res, 502, {
      error: message,
      runningStatus: 'DATA UNAVAILABLE',
      providerId: provider.providerId,
    });
    return true;
  }
}
