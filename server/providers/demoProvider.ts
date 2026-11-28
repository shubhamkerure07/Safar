import {
  LiveTrainStatusResponse,
  RailwayDataProvider,
  RouteStationStop,
  StationBoardResult,
  StationSearchResponse,
  TrainLookupResult,
  TrainRouteGeometry,
  TrainScheduleResult,
} from '../../shared/railwayTypes.js';
import {
  DEMO_TRAINS,
  DemoTrainDefinition,
  hydrateStopCoordinates,
  shiftClock,
} from '../services/demoTrainsData.js';
import { getStationByCode, searchStationDirectory } from '../services/stationIndex.js';

const DEMO_DISCLAIMER =
  'DEMO MODE — Simulated railway status & schedule timing for prototype evaluation. Not live Indian Railways telemetry.';

function findDemoTrain(trainNumber: string): DemoTrainDefinition | null {
  const clean = trainNumber.trim().toUpperCase();
  return DEMO_TRAINS.find((t) => t.trainNumber.toUpperCase() === clean) ?? null;
}

function buildTimeline(train: DemoTrainDefinition): RouteStationStop[] {
  const hydrated = hydrateStopCoordinates(train.stops);
  const delay = train.delayMinutes;

  return hydrated.map((stop, idx) => {
    if (
      train.runningStatus === 'CANCELLED' ||
      (train.disruptedFromIndex !== undefined && idx >= train.disruptedFromIndex)
    ) {
      return {
        ...stop,
        delayMinutes: delay,
        stateVisual: 'disrupted',
      };
    }

    if (train.runningStatus === 'DATA UNAVAILABLE' || train.currentStopIndex < 0) {
      return {
        ...stop,
        delayMinutes: null,
        stateVisual: 'upcoming',
      };
    }

    if (idx < train.currentStopIndex) {
      return {
        ...stop,
        actualArrival: shiftClock(stop.scheduledArrival, delay),
        actualDeparture: shiftClock(stop.scheduledDeparture, delay),
        delayMinutes: delay,
        stateVisual: 'passed',
      };
    }

    if (idx === train.currentStopIndex) {
      const hasDepartedCurrent = Boolean(train.betweenNextStop);
      return {
        ...stop,
        actualArrival: shiftClock(stop.scheduledArrival, delay),
        actualDeparture: hasDepartedCurrent
          ? shiftClock(stop.scheduledDeparture, delay)
          : null,
        delayMinutes: delay,
        stateVisual: 'current',
      };
    }

    return {
      ...stop,
      actualArrival: shiftClock(stop.scheduledArrival, delay),
      actualDeparture: shiftClock(stop.scheduledDeparture, delay),
      delayMinutes: delay,
      stateVisual: 'upcoming',
    };
  });
}

function computeDemoPosition(
  train: DemoTrainDefinition,
  timeline: RouteStationStop[]
): LiveTrainStatusResponse['position'] {
  if (
    train.positionSource === 'UNAVAILABLE' ||
    train.runningStatus === 'CANCELLED' ||
    train.runningStatus === 'DATA UNAVAILABLE'
  ) {
    return null;
  }

  const idx = Math.max(0, Math.min(timeline.length - 1, train.currentStopIndex));
  const currentStop = timeline[idx];
  const nextStop = timeline[idx + 1];

  if (!currentStop || currentStop.lat === null || currentStop.lon === null) {
    return null;
  }

  if (train.betweenNextStop && nextStop && nextStop.lat !== null && nextStop.lon !== null) {
    const ratio = train.positionSource === 'OBSERVED_GPS' ? 0.52 : 0.35;
    const lat = Number((currentStop.lat + (nextStop.lat - currentStop.lat) * ratio).toFixed(5));
    const lon = Number((currentStop.lon + (nextStop.lon - currentStop.lon) * ratio).toFixed(5));
    return {
      lat,
      lon,
      source: train.positionSource,
      label:
        train.positionSource === 'OBSERVED_GPS'
          ? 'Demo GPS Position (Simulated)'
          : train.positionSource === 'SCHEDULE_ESTIMATE'
          ? `Estimated between ${currentStop.stationCode} & ${nextStop.stationCode} (Demo)`
          : `Last reported departing ${currentStop.stationCode} (Demo)`,
    };
  }

  return {
    lat: currentStop.lat,
    lon: currentStop.lon,
    source: 'LAST_REPORTED_STATION',
    label: `Last reported at ${currentStop.stationName} (${currentStop.stationCode}) · Demo`,
  };
}

export class DemoRailwayProvider implements RailwayDataProvider {
  readonly providerId = 'demo' as const;
  readonly providerLabel = 'SAFAR Demo Mode (Simulated Telemetry)';
  readonly isLiveConfigured = false;

  async searchStations(query: string, limit = 20): Promise<StationSearchResponse> {
    return searchStationDirectory(query, limit);
  }

  async searchTrains(query: string, limit = 15): Promise<TrainLookupResult[]> {
    const q = query.trim().toLowerCase();
    const list = DEMO_TRAINS.filter((t) => {
      if (!q) return true;
      return (
        t.trainNumber.toLowerCase().includes(q) ||
        t.trainName.toLowerCase().includes(q) ||
        t.stops.some((s) => s.code.toLowerCase().includes(q))
      );
    }).slice(0, limit);

    return list.map((t) => {
      const first = t.stops[0];
      const last = t.stops[t.stops.length - 1];
      return {
        trainNumber: t.trainNumber,
        trainName: t.trainName,
        fromCode: first.code,
        fromName: getStationByCode(first.code)?.name ?? first.code,
        toCode: last.code,
        toName: getStationByCode(last.code)?.name ?? last.code,
        category: t.category,
        daysOfRun: t.daysOfRun,
        sampleStatusHint: t.runningStatus,
      };
    });
  }

  async getTrainSchedule(trainNumber: string): Promise<TrainScheduleResult | null> {
    const train = findDemoTrain(trainNumber);
    if (!train) return null;
    const timeline = hydrateStopCoordinates(train.stops);
    return {
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      fromCode: train.stops[0].code,
      toCode: train.stops[train.stops.length - 1].code,
      daysOfRun: train.daysOfRun,
      stops: timeline,
    };
  }

  async getTrainRoute(trainNumber: string): Promise<TrainRouteGeometry | null> {
    const train = findDemoTrain(trainNumber);
    if (!train) return null;
    const stops = hydrateStopCoordinates(train.stops);
    const coordinates = stops
      .filter((s): s is RouteStationStop & { lat: number; lon: number } =>
        s.lat !== null && s.lon !== null
      )
      .map((s) => [s.lat, s.lon] as [number, number]);
    return {
      trainNumber: train.trainNumber,
      coordinates,
      source: 'station-polyline',
    };
  }

  async getStationBoard(stationCode: string): Promise<StationBoardResult | null> {
    const station = getStationByCode(stationCode);
    if (!station) return null;

    const matching = DEMO_TRAINS.filter((t) =>
      t.stops.some((s) => s.code === station.code)
    );
    return {
      stationCode: station.code,
      stationName: station.name,
      updatedIso: new Date().toISOString(),
      dataMode: 'DEMO',
      trains: matching.map((t) => {
        const stop = t.stops.find((s) => s.code === station.code)!;
        const sched = stop.schedDep ?? stop.schedArr ?? '00:00';
        return {
          trainNumber: t.trainNumber,
          trainName: t.trainName,
          scheduledTime: sched,
          expectedTime: shiftClock(sched, t.delayMinutes),
          delayMinutes: t.delayMinutes,
          platform: stop.platform,
          status: t.runningStatus,
        };
      }),
    };
  }

  async getLiveTrainStatus(
    trainNumber: string,
    journeyDate?: string,
    options?: { simulate?: 'timeout' | 'stale' | 'unavailable' }
  ): Promise<LiveTrainStatusResponse> {
    const dateStr = journeyDate || new Date().toISOString().slice(0, 10);

    if (options?.simulate === 'timeout') {
      throw new Error('Simulated upstream railway telemetry timeout (no fake status shown).');
    }

    const train = findDemoTrain(trainNumber);

    if (!train || options?.simulate === 'unavailable') {
      return {
        trainNumber: trainNumber.trim(),
        trainName: train?.trainName ?? `Train ${trainNumber.trim()}`,
        journeyDate: dateStr,
        runningStatus: 'DATA UNAVAILABLE',
        statusHeadline: 'Live arrival estimate currently unavailable',
        currentLocationText:
          train
            ? 'Telemetry feed unavailable in this test state.'
            : 'Train not found in local demo dataset. Configure RailRadar or RailKit server key for nationwide live train lookups.',
        previousStation: null,
        currentStation: null,
        nextStation: null,
        delayMinutes: null,
        delayTrend: 'UNAVAILABLE',
        destinationStation: null,
        completionPercent: null,
        platformNumber: null,
        position: null,
        lastUpdatedIso: null,
        freshness: 'STALE',
        dataMode: 'DEMO',
        providerId: this.providerId,
        providerLabel: this.providerLabel,
        disclaimer: DEMO_DISCLAIMER,
        timeline: train ? hydrateStopCoordinates(train.stops) : [],
        routeCoordinates: train
          ? hydrateStopCoordinates(train.stops)
              .filter((s) => s.lat !== null && s.lon !== null)
              .map((s) => [s.lat!, s.lon!] as [number, number])
          : [],
      };
    }

    const timeline = buildTimeline(train);
    const routeCoordinates = timeline
      .filter((s) => s.lat !== null && s.lon !== null)
      .map((s) => [s.lat!, s.lon!] as [number, number]);

    const idx = train.currentStopIndex;
    const prevStop = idx > 0 ? timeline[idx - 1] : idx === 0 && train.betweenNextStop ? timeline[0] : null;
    const currStop = idx >= 0 && idx < timeline.length ? timeline[idx] : null;
    const nextStop =
      idx >= 0 && idx + 1 < timeline.length
        ? timeline[idx + 1]
        : idx === -1
        ? timeline[0]
        : null;
    const destStop = timeline[timeline.length - 1] ?? null;

    const totalDist = destStop?.distanceKm || 1;
    const coveredDist =
      idx < 0
        ? 0
        : train.betweenNextStop && nextStop
        ? (currStop?.distanceKm ?? 0) + (nextStop.distanceKm - (currStop?.distanceKm ?? 0)) * 0.45
        : currStop?.distanceKm ?? 0;

    const completionPercent =
      train.runningStatus === 'CANCELLED' || train.runningStatus === 'DATA UNAVAILABLE'
        ? null
        : train.runningStatus === 'ARRIVED'
        ? 100
        : Math.min(99, Math.max(0, Math.round((coveredDist / totalDist) * 100)));

    const isSimulatedStale = options?.simulate === 'stale';
    const lastUpdatedIso = isSimulatedStale
      ? new Date(Date.now() - 22 * 60 * 1000).toISOString()
      : new Date().toISOString();

    return {
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      journeyDate: dateStr,
      runningStatus: train.runningStatus,
      statusHeadline: train.statusHeadline,
      currentLocationText: train.locationNote,
      previousStation: prevStop
        ? {
            code: prevStop.stationCode,
            name: prevStop.stationName,
            departedAt: prevStop.actualDeparture ?? prevStop.scheduledDeparture,
          }
        : null,
      currentStation: currStop
        ? {
            code: currStop.stationCode,
            name: currStop.stationName,
          }
        : null,
      nextStation: nextStop
        ? {
            code: nextStop.stationCode,
            name: nextStop.stationName,
            expectedArrival: shiftClock(nextStop.scheduledArrival ?? nextStop.scheduledDeparture, train.delayMinutes),
            delayMinutes: train.delayMinutes,
          }
        : null,
      delayMinutes: train.delayMinutes,
      delayTrend: train.delayTrend,
      destinationStation: destStop
        ? {
            code: destStop.stationCode,
            name: destStop.stationName,
            scheduledArrival: destStop.scheduledArrival,
            expectedArrival:
              train.runningStatus === 'CANCELLED' || train.runningStatus === 'DATA UNAVAILABLE'
                ? null
                : shiftClock(destStop.scheduledArrival, train.delayMinutes),
          }
        : null,
      completionPercent,
      platformNumber: currStop?.platform ?? nextStop?.platform ?? null,
      position: computeDemoPosition(train, timeline),
      lastUpdatedIso,
      freshness: isSimulatedStale ? 'STALE' : 'RECENT',
      dataMode: 'DEMO',
      providerId: this.providerId,
      providerLabel: this.providerLabel,
      disclaimer: isSimulatedStale
        ? `${DEMO_DISCLAIMER} (Simulated stale timestamp: 22 mins old.)`
        : DEMO_DISCLAIMER,
      timeline,
      routeCoordinates,
      isStaleFallback: isSimulatedStale,
    };
  }
}
