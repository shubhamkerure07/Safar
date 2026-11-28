import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  History,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  TrainFront,
} from 'lucide-react';
import {
  LiveRunningStatus,
  LiveTrainStatusResponse,
  TrainLookupResult,
} from '../../../shared/railwayTypes';
import {
  fetchLiveTrainStatusApi,
  searchTrainsApi,
} from '../../services/railwayClient';
import { DelayIntelligenceCard } from './DelayIntelligenceCard';
import { LiveTrackingMap } from './LiveTrackingMap';
import { RouteTimeline } from './RouteTimeline';

interface TrackTrainPageProps {
  initialTrainNumber?: string;
  initialJourneyDate?: string;
  simpleMode?: boolean;
}

interface SavedTrainItem {
  trainNumber: string;
  trainName: string;
}

const FAV_STORAGE_KEY = 'safar:fav-trains:v1';
const HISTORY_STORAGE_KEY = 'safar:recent-tracks:v1';

const QUICK_SAMPLE_TRAINS: { number: string; label: string }[] = [
  { number: '12007', label: '12007 · Mysuru Shatabdi (Late)' },
  { number: '12951', label: '12951 · Mumbai Rajdhani (On Time)' },
  { number: '12840', label: '12840 · Howrah Mail (Departed)' },
  { number: '12625', label: '12625 · Kerala Express (Halted)' },
  { number: '10111', label: '10111 · Konkan Kanya (Not Started)' },
  { number: '16515', label: '16515 · Vistadome (Diverted)' },
  { number: '16589', label: '16589 · Rani Chennamma (Cancelled)' },
  { number: '22691', label: '22691 · Rajdhani (Unavailable)' },
];

function statusChipClasses(status: LiveRunningStatus): string {
  switch (status) {
    case 'ON TIME':
    case 'ARRIVED':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'RUNNING LATE':
    case 'HALTED':
      return 'bg-amber-50 text-amber-900 border-amber-300';
    case 'DEPARTED':
      return 'bg-sky-50 text-sky-900 border-sky-200';
    case 'NOT STARTED':
      return 'bg-safar-surface text-safar-navy border-safar-border';
    case 'CANCELLED':
    case 'DIVERTED':
      return 'bg-rose-50 text-rose-800 border-rose-300';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
}

function readStoredList(key: string): SavedTrainItem[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const TrackTrainPage: React.FC<TrackTrainPageProps> = ({
  initialTrainNumber = '12007',
  initialJourneyDate,
  simpleMode = false,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [queryText, setQueryText] = useState(initialTrainNumber);
  const [journeyDate, setJourneyDate] = useState(initialJourneyDate || todayIso);
  const [suggestions, setSuggestions] = useState<TrainLookupResult[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<LiveTrainStatusResponse | null>(null);

  const [favourites, setFavourites] = useState<SavedTrainItem[]>(() =>
    readStoredList(FAV_STORAGE_KEY)
  );
  const [history, setHistory] = useState<SavedTrainItem[]>(() =>
    readStoredList(HISTORY_STORAGE_KEY)
  );

  const loadTracking = async (
    trainNum: string,
    dateStr: string,
    simulate?: 'timeout' | 'stale' | 'unavailable'
  ) => {
    const clean = trainNum.trim();
    if (!clean) {
      setErrorMsg('Please enter a train number or pick a train from suggestions.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuggestionsOpen(false);

    try {
      const data = await fetchLiveTrainStatusApi(clean, dateStr, simulate);
      setLiveStatus(data);
      setQueryText(data.trainNumber);

      setHistory((prev) => {
        const entry = { trainNumber: data.trainNumber, trainName: data.trainName };
        const next = [
          entry,
          ...prev.filter((item) => item.trainNumber !== data.trainNumber),
        ].slice(0, 5);
        try {
          window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to fetch live running status right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracking(initialTrainNumber || '12007', initialJourneyDate || todayIso);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTrainNumber, initialJourneyDate]);

  // Debounced train lookup autocomplete
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await searchTrainsApi(queryText, 8, controller.signal);
        setSuggestions(res.trains);
      } catch {
        // Ignore aborted or transient autocomplete errors
      }
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [queryText]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = suggestions.find(
      (s) =>
        s.trainNumber.toLowerCase() === queryText.trim().toLowerCase() ||
        s.trainName.toLowerCase() === queryText.trim().toLowerCase()
    );
    loadTracking(matched?.trainNumber ?? queryText, journeyDate);
  };

  const toggleFavourite = () => {
    if (!liveStatus) return;
    setFavourites((prev) => {
      const exists = prev.some((f) => f.trainNumber === liveStatus.trainNumber);
      const next = exists
        ? prev.filter((f) => f.trainNumber !== liveStatus.trainNumber)
        : [
            { trainNumber: liveStatus.trainNumber, trainName: liveStatus.trainName },
            ...prev,
          ].slice(0, 8);
      try {
        window.localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const isFavourite =
    liveStatus !== null &&
    favourites.some((f) => f.trainNumber === liveStatus.trainNumber);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Search Header Card */}
      <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-7 shadow-card safar-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-safar-terracotta-tint px-3 py-1 text-xs font-bold text-safar-terracotta">
              <TrainFront className="w-3.5 h-3.5" />
              TRACK YOUR TRAIN
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy mt-2">
              Live running status, map & station timeline
            </h1>
            <p className="text-sm text-safar-muted safar-muted-text mt-1">
              Enter a train number or train name to inspect current position, delays, and platform updates.
            </p>
          </div>

          {liveStatus && (
            <span
              data-testid="tracking-mode-badge"
              className={`self-start inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                liveStatus.dataMode === 'LIVE'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-900 border-amber-300'
              }`}
            >
              <span>
                {liveStatus.dataMode === 'LIVE'
                  ? `LIVE · ${liveStatus.providerLabel}`
                  : 'DEMO MODE · Simulated Telemetry'}
              </span>
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
          <div className="md:col-span-6 relative">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-safar-muted mb-1">
              Train Number or Name
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-safar-terracotta absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryText}
                onFocus={() => setSuggestionsOpen(true)}
                onChange={(e) => {
                  setQueryText(e.target.value);
                  setSuggestionsOpen(true);
                }}
                placeholder="e.g. 12007, Mysuru Shatabdi, Rajdhani..."
                data-testid="track-train-input"
                className="w-full rounded-2xl border border-safar-border bg-safar-cream/65 pl-10 pr-4 py-3 text-sm font-semibold text-safar-navy placeholder:font-normal placeholder:text-safar-muted focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
              />
            </div>

            {suggestionsOpen && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-2xl border border-safar-border bg-white shadow-elevated p-2 max-h-64 overflow-y-auto">
                {suggestions.map((item) => (
                  <button
                    key={item.trainNumber}
                    type="button"
                    onClick={() => {
                      setQueryText(item.trainNumber);
                      loadTracking(item.trainNumber, journeyDate);
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-safar-cream transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-safar-navy truncate">
                        #{item.trainNumber} · {item.trainName}
                      </p>
                      <p className="text-xs text-safar-muted truncate">
                        {item.fromName} ({item.fromCode}) → {item.toName} ({item.toCode})
                      </p>
                    </div>
                    {item.sampleStatusHint && (
                      <span className="shrink-0 rounded-full bg-safar-surface px-2 py-0.5 text-[10px] font-semibold text-safar-navy">
                        {item.sampleStatusHint}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-safar-muted mb-1">
              Journey Date (Optional)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-safar-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                data-testid="track-date-input"
                className="w-full rounded-2xl border border-safar-border bg-safar-cream/65 pl-10 pr-3 py-3 text-sm font-semibold text-safar-navy focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
              />
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col justify-end">
            <button
              type="submit"
              disabled={loading}
              data-testid="fetch-running-status-btn"
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-5 py-3 text-sm sm:text-base font-bold text-white hover:bg-safar-terracotta-dark disabled:opacity-60 transition safar-touch"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{loading ? 'Checking...' : 'Fetch Running Status'}</span>
            </button>
          </div>
        </form>

        {/* Favourites & Recent Tracking History */}
        {(favourites.length > 0 || history.length > 0) && (
          <div className="pt-2 border-t border-safar-border/70 flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap text-xs">
            {favourites.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-semibold text-safar-navy mr-1">
                  <Star className="w-3.5 h-3.5 text-safar-terracotta fill-safar-terracotta" />
                  Favourites:
                </span>
                {favourites.map((fav) => (
                  <button
                    key={fav.trainNumber}
                    type="button"
                    onClick={() => loadTracking(fav.trainNumber, journeyDate)}
                    className="rounded-full border border-safar-terracotta/40 bg-safar-terracotta-tint px-3 py-1 font-semibold text-safar-navy hover:bg-safar-terracotta hover:text-white transition"
                  >
                    #{fav.trainNumber} {fav.trainName.split(' ')[0]}
                  </button>
                ))}
              </div>
            )}

            {history.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-semibold text-safar-muted mr-1">
                  <History className="w-3.5 h-3.5" />
                  Recent:
                </span>
                {history.map((item) => (
                  <button
                    key={item.trainNumber}
                    type="button"
                    onClick={() => loadTracking(item.trainNumber, journeyDate)}
                    className="rounded-full border border-safar-border bg-safar-cream px-3 py-1 font-medium text-safar-ink hover:border-safar-navy/40 transition"
                  >
                    #{item.trainNumber}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick Status Showcase Chips */}
        {!simpleMode && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-safar-muted font-medium mr-1">Try trains:</span>
            {QUICK_SAMPLE_TRAINS.map((sample) => (
              <button
                key={sample.number}
                type="button"
                onClick={() => loadTracking(sample.number, journeyDate)}
                className="rounded-full border border-safar-border bg-white px-2.5 py-1 font-medium text-safar-navy hover:border-safar-terracotta transition"
              >
                {sample.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Error State (API failure / timeout) */}
      {errorMsg && (
        <div
          role="alert"
          data-testid="tracking-error-banner"
          className="rounded-3xl border-2 border-rose-300 bg-white p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-bold text-safar-navy">
                Unable to load live running status
              </h2>
              <p className="text-sm text-rose-800 mt-0.5">{errorMsg}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadTracking(queryText, journeyDate)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-safar-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-safar-navy-soft transition safar-touch shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Main Live Tracking Dashboard */}
      {liveStatus && (
        <>
          {/* Honest Demo/Stale Disclaimer Strip */}
          <div
            className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
              liveStatus.freshness === 'STALE' || liveStatus.isStaleFallback
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-safar-border bg-white text-safar-ink'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-safar-terracotta shrink-0" />
              <span>{liveStatus.disclaimer}</span>
            </div>

            {liveStatus.dataMode === 'DEMO' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="simulate-stale-btn"
                  onClick={() => loadTracking(liveStatus.trainNumber, journeyDate, 'stale')}
                  className="rounded-lg border border-safar-border bg-safar-cream px-2.5 py-1 font-semibold text-safar-navy hover:border-safar-navy/40"
                >
                  Test Stale Feed
                </button>
                <button
                  type="button"
                  data-testid="simulate-timeout-btn"
                  onClick={() => loadTracking(liveStatus.trainNumber, journeyDate, 'timeout')}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-rose-800 hover:bg-rose-100"
                >
                  Test API Timeout
                </button>
              </div>
            )}
          </div>

          {/* Primary Dashboard Card (12 key metrics) */}
          <section
            data-testid="tracking-dashboard"
            className="rounded-3xl border border-safar-border bg-white p-5 sm:p-7 shadow-elevated safar-card space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-safar-border">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-safar-navy px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                    #{liveStatus.trainNumber}
                  </span>
                  <span
                    data-testid="running-status-badge"
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${statusChipClasses(
                      liveStatus.runningStatus
                    )}`}
                  >
                    {liveStatus.runningStatus}
                  </span>
                  {liveStatus.platformNumber && (
                    <span className="rounded-full bg-safar-surface px-3 py-1 text-xs font-semibold text-safar-navy">
                      Platform {liveStatus.platformNumber}
                    </span>
                  )}
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy">
                  {liveStatus.trainName}
                </h2>
                <p className="text-sm text-safar-ink font-medium flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-safar-terracotta shrink-0 mt-0.5" />
                  <span>{liveStatus.currentLocationText}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleFavourite}
                  aria-pressed={isFavourite}
                  data-testid="favourite-train-btn"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition safar-touch ${
                    isFavourite
                      ? 'border-safar-terracotta bg-safar-terracotta text-white'
                      : 'border-safar-border bg-safar-cream text-safar-navy hover:border-safar-terracotta'
                  }`}
                >
                  <Star className={`w-4 h-4 ${isFavourite ? 'fill-white' : ''}`} />
                  <span>{isFavourite ? 'Saved' : 'Save train'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => loadTracking(liveStatus.trainNumber, journeyDate)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-safar-border bg-white px-3.5 py-2.5 text-xs font-semibold text-safar-navy hover:bg-safar-cream transition safar-touch"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {/* 4 Key Operational Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-2xl border border-safar-border bg-safar-cream/70 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted">
                  Previous Station
                </p>
                <p className="font-display text-base font-bold text-safar-navy mt-1">
                  {liveStatus.previousStation
                    ? `${liveStatus.previousStation.name} (${liveStatus.previousStation.code})`
                    : 'Not departed prior stop'}
                </p>
                {liveStatus.previousStation?.departedAt && (
                  <p className="text-xs text-safar-muted mt-0.5 tabular-nums">
                    Departed: {liveStatus.previousStation.departedAt}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-safar-terracotta/40 bg-safar-terracotta-tint/50 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-safar-terracotta">
                  Next Station & Expected Arrival
                </p>
                <p className="font-display text-base font-bold text-safar-navy mt-1">
                  {liveStatus.nextStation
                    ? `${liveStatus.nextStation.name} (${liveStatus.nextStation.code})`
                    : 'No upcoming station'}
                </p>
                <p className="text-xs font-semibold text-safar-ink mt-0.5 tabular-nums">
                  {liveStatus.nextStation?.expectedArrival
                    ? `Expected: ${liveStatus.nextStation.expectedArrival}`
                    : 'Expected time unavailable'}
                </p>
              </div>

              <div className="rounded-2xl border border-safar-border bg-safar-cream/70 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted">
                  Current Delay
                </p>
                <p className="font-display text-2xl font-extrabold text-safar-navy mt-1 tabular-nums">
                  {typeof liveStatus.delayMinutes === 'number'
                    ? liveStatus.delayMinutes > 0
                      ? `${liveStatus.delayMinutes} min late`
                      : '0 min (On Time)'
                    : 'Unavailable'}
                </p>
                <p className="text-xs text-safar-muted mt-0.5">{liveStatus.statusHeadline}</p>
              </div>

              <div className="rounded-2xl border border-safar-border bg-safar-cream/70 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted">
                  Route Completion & Platform
                </p>
                <p className="font-display text-2xl font-extrabold text-safar-navy mt-1 tabular-nums">
                  {typeof liveStatus.completionPercent === 'number'
                    ? `${liveStatus.completionPercent}%`
                    : '—'}
                </p>
                <div className="mt-2 h-2 w-full rounded-full bg-safar-border overflow-hidden">
                  <div
                    className="h-full rounded-full bg-safar-terracotta transition-all"
                    style={{ width: `${liveStatus.completionPercent ?? 0}%` }}
                  />
                </div>
                <p className="text-[11px] text-safar-muted mt-1.5 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {liveStatus.lastUpdatedIso
                    ? `Updated ${new Date(liveStatus.lastUpdatedIso).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}`
                    : 'Timestamp unavailable'}
                </p>
              </div>
            </div>
          </section>

          {/* Delay Intelligence: YOUR JOURNEY UPDATE */}
          <DelayIntelligenceCard liveStatus={liveStatus} simpleMode={simpleMode} />

          {/* Split Map & Vertical Route Timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <LiveTrackingMap liveStatus={liveStatus} simpleMode={simpleMode} />
            </div>
            <div className="lg:col-span-6">
              <RouteTimeline
                timeline={liveStatus.timeline}
                runningStatus={liveStatus.runningStatus}
                simpleMode={simpleMode}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};
