import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Calendar,
  ChevronDown,
  Loader2,
  MapPin,
  Minus,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { StationDirectoryEntry } from '../../../shared/railwayTypes';
import { COPY } from '../../data/i18n';
import { getOffsetIsoDate, resolveStationDisplay } from '../../data/mockRailwayData';
import { rememberStation, searchStationsApi } from '../../services/railwayClient';
import { Language, PassengerCount, SearchQuery, TripType } from '../../types/railway';

interface SearchWidgetProps {
  query: SearchQuery;
  onChange: (next: SearchQuery) => void;
  onSubmit: (query: SearchQuery) => void;
  language: Language;
  simpleMode: boolean;
  compact?: boolean;
}

interface StationFieldProps {
  label: string;
  valueCode: string;
  excludeCode: string;
  onSelect: (code: string) => void;
  testId: string;
  simpleMode: boolean;
  language: Language;
}

const StationField: React.FC<StationFieldProps> = ({
  label,
  valueCode,
  excludeCode,
  onSelect,
  testId,
  simpleMode,
  language,
}) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<StationDirectoryEntry[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedStation = resolveStationDisplay(valueCode);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  // Debounced nationwide station directory query with AbortController + caching
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setLoading(true);
    setErrorText(null);

    const timer = window.setTimeout(async () => {
      try {
        const res = await searchStationsApi(searchTerm, 25, controller.signal);
        setResults(res.stations);
        setTotalMatches(res.totalMatches);
        setLoading(false);
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setErrorText(
          err instanceof Error ? err.message : 'Unable to search Indian stations right now.'
        );
        setLoading(false);
      }
    }, searchTerm.trim() ? 180 : 0);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, searchTerm, retryTick]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        data-testid={testId}
        onClick={() => {
          setSearchTerm('');
          setOpen((prev) => !prev);
        }}
        className="w-full text-left rounded-2xl border border-safar-border bg-safar-cream/65 hover:bg-white hover:border-safar-navy/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-safar-terracotta px-4 py-3 transition safar-touch"
      >
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-safar-muted safar-muted-text">
          {label}
        </span>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-display text-base sm:text-lg font-bold text-safar-navy truncate">
              {selectedStation ? selectedStation.city : 'Select station'}
            </p>
            {!simpleMode && selectedStation && (
              <p className="text-xs text-safar-muted truncate">
                {selectedStation.stationName} ({selectedStation.code})
              </p>
            )}
          </div>
          <span className="shrink-0 rounded-lg bg-white border border-safar-border px-2 py-0.5 text-xs font-bold text-safar-navy">
            {selectedStation?.code ?? '---'}
          </span>
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 sm:min-w-[330px] z-30 mt-2 rounded-2xl border border-safar-border bg-white shadow-elevated p-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-safar-border bg-safar-cream px-3 py-2 mb-2">
            <MapPin className="w-4 h-4 text-safar-terracotta shrink-0" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search any Indian station, code or city..."
              aria-label={`Search ${label}`}
              data-testid={`${testId}-search`}
              className="w-full bg-transparent text-sm text-safar-ink placeholder:text-safar-muted focus:outline-none"
            />
            {loading && <Loader2 className="w-4 h-4 animate-spin text-safar-terracotta shrink-0" />}
          </div>

          <div className="px-2 pb-1.5 flex items-center justify-between text-[11px] text-safar-muted">
            <span>
              {searchTerm.trim()
                ? `${totalMatches} matching Indian stations`
                : '8,990+ stations across India'}
            </span>
            <span>Code · City · Hindi</span>
          </div>

          {errorText ? (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorText}</span>
              </div>
              <button
                type="button"
                onClick={() => setRetryTick((t) => t + 1)}
                className="rounded-lg bg-white border border-rose-300 px-2.5 py-1 font-semibold text-rose-900"
              >
                Retry search
              </button>
            </div>
          ) : (
            <ul className="max-h-64 overflow-y-auto space-y-1" role="listbox">
              {results.map((station) => {
                const isDisabled = station.code === excludeCode;
                const isSelected = station.code === valueCode;
                return (
                  <li key={station.code}>
                    <button
                      type="button"
                      disabled={isDisabled}
                      data-testid={`station-option-${station.code}`}
                      onClick={() => {
                        rememberStation(station);
                        onSelect(station.code);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                        isDisabled
                          ? 'opacity-40 cursor-not-allowed'
                          : isSelected
                          ? 'bg-safar-terracotta-tint text-safar-navy'
                          : 'hover:bg-safar-cream text-safar-ink'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-semibold text-safar-navy truncate">
                          {language === 'hi' && station.hi ? station.hi : station.name}
                          {station.tier === 1 && !simpleMode && (
                            <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide text-safar-terracotta">
                              Major Hub
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-safar-muted truncate">
                          {[station.city, station.state].filter(Boolean).join(', ')}
                          {station.hi && language !== 'hi' ? ` · ${station.hi}` : ''}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-safar-surface px-2 py-0.5 text-xs font-bold text-safar-navy">
                        {station.code}
                      </span>
                    </button>
                  </li>
                );
              })}

              {!loading && results.length === 0 && (
                <li className="px-3 py-5 text-center text-xs text-safar-muted">
                  No railway station matched &ldquo;{searchTerm}&rdquo;. Try a station code (e.g.
                  HWH, SC, ERS, MMCT) or city name.
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export const SearchWidget: React.FC<SearchWidgetProps> = ({
  query,
  onChange,
  onSubmit,
  language,
  simpleMode,
  compact = false,
}) => {
  const [paxOpen, setPaxOpen] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const paxRef = useRef<HTMLDivElement>(null);
  const t = COPY[language];
  const minDate = getOffsetIsoDate(0);

  useEffect(() => {
    if (!paxOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (paxRef.current && !paxRef.current.contains(event.target as Node)) {
        setPaxOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [paxOpen]);

  const totalPassengers =
    query.passengers.adults + query.passengers.youth + query.passengers.seniors;

  const updateTripType = (tripType: TripType) => {
    onChange({ ...query, tripType });
  };

  const handleSwap = () => {
    setSwapped((prev) => !prev);
    onChange({
      ...query,
      fromCode: query.toCode,
      toCode: query.fromCode,
    });
  };

  const updatePassenger = (key: keyof PassengerCount, delta: number) => {
    const current = query.passengers[key];
    const nextVal = Math.max(0, Math.min(6, current + delta));
    const nextCounts = { ...query.passengers, [key]: nextVal };
    if (nextCounts.adults + nextCounts.youth + nextCounts.seniors === 0) {
      nextCounts.adults = 1;
    }
    onChange({ ...query, passengers: nextCounts });
  };

  const handleDepartureChange = (nextDep: string) => {
    let nextReturn = query.returnDate;
    if (nextReturn && nextReturn < nextDep) {
      nextReturn = nextDep;
    }
    onChange({ ...query, departureDate: nextDep, returnDate: nextReturn });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(query);
  };

  const formatDateDisplay = (iso: string) => {
    if (!iso) return 'Choose date';
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className={`rounded-3xl bg-white border border-safar-border shadow-panel safar-card ${
        compact ? 'p-4 sm:p-5' : 'p-4 sm:p-6 lg:p-7'
      }`}
    >
      {/* Top Row: Trip Type Tabs + Station Quick Picks */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div
          className="inline-flex rounded-full bg-safar-surface p-1 border border-safar-border/70"
          role="tablist"
          aria-label="Trip type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={query.tripType === 'one-way'}
            onClick={() => updateTripType('one-way')}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition ${
              query.tripType === 'one-way'
                ? 'bg-safar-navy text-white shadow-sm'
                : 'text-safar-ink hover:text-safar-navy'
            }`}
          >
            {t.search.oneWay}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={query.tripType === 'return'}
            onClick={() => updateTripType('return')}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition ${
              query.tripType === 'return'
                ? 'bg-safar-navy text-white shadow-sm'
                : 'text-safar-ink hover:text-safar-navy'
            }`}
          >
            {t.search.returnTrip}
          </button>
        </div>

        {!simpleMode && !compact && (
          <div className="hidden md:flex items-center gap-1.5 text-xs text-safar-muted">
            <span>Quick routes:</span>
            <button
              type="button"
              onClick={() => onChange({ ...query, fromCode: 'SBC', toCode: 'MYS' })}
              className="rounded-full bg-safar-cream px-2.5 py-1 font-medium text-safar-navy hover:bg-safar-terracotta-tint transition"
            >
              Bengaluru → Mysuru
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...query, fromCode: 'CSMT', toCode: 'MAQ' })}
              className="rounded-full bg-safar-cream px-2.5 py-1 font-medium text-safar-navy hover:bg-safar-terracotta-tint transition"
            >
              Mumbai → Mangaluru
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...query, fromCode: 'HWH', toCode: 'NDLS' })}
              className="rounded-full bg-safar-cream px-2.5 py-1 font-medium text-safar-navy hover:bg-safar-terracotta-tint transition"
            >
              Howrah → New Delhi
            </button>
          </div>
        )}
      </div>

      {/* Main Search Fields Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Stations + Swap Group */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 sm:gap-2.5 items-center">
          <StationField
            label={t.search.from}
            valueCode={query.fromCode}
            excludeCode={query.toCode}
            onSelect={(fromCode) => onChange({ ...query, fromCode })}
            testId="station-from-trigger"
            simpleMode={simpleMode}
            language={language}
          />

          <div className="flex justify-center my-0 z-10">
            <button
              type="button"
              onClick={handleSwap}
              aria-label={t.search.swapLabel}
              data-testid="swap-stations-btn"
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-safar-border bg-white text-safar-navy shadow-card hover:border-safar-terracotta hover:text-safar-terracotta transition safar-touch"
            >
              <ArrowLeftRight
                className={`w-4 h-4 transition-transform duration-300 ${
                  swapped ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          <StationField
            label={t.search.to}
            valueCode={query.toCode}
            excludeCode={query.fromCode}
            onSelect={(toCode) => onChange({ ...query, toCode })}
            testId="station-to-trigger"
            simpleMode={simpleMode}
            language={language}
          />
        </div>

        {/* Dates Group */}
        <div
          className={`lg:col-span-3 grid gap-2.5 ${
            query.tripType === 'return' ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          <label className="relative block rounded-2xl border border-safar-border bg-safar-cream/65 hover:bg-white hover:border-safar-navy/40 px-4 py-3 cursor-pointer transition safar-touch">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-safar-muted safar-muted-text">
              {t.search.departure}
            </span>
            <div className="mt-1 flex items-center justify-between gap-1">
              <span className="font-display text-sm sm:text-base font-bold text-safar-navy truncate">
                {formatDateDisplay(query.departureDate)}
              </span>
              <Calendar className="w-4 h-4 text-safar-terracotta shrink-0" />
            </div>
            <input
              type="date"
              min={minDate}
              value={query.departureDate}
              onChange={(e) => handleDepartureChange(e.target.value)}
              aria-label={t.search.departure}
              data-testid="departure-date-input"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </label>

          {query.tripType === 'return' && (
            <label className="relative block rounded-2xl border border-safar-border bg-safar-cream/65 hover:bg-white hover:border-safar-navy/40 px-4 py-3 cursor-pointer transition safar-touch">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-safar-muted safar-muted-text">
                {t.search.returnDate}
              </span>
              <div className="mt-1 flex items-center justify-between gap-1">
                <span className="font-display text-sm sm:text-base font-bold text-safar-navy truncate">
                  {formatDateDisplay(query.returnDate)}
                </span>
                <Calendar className="w-4 h-4 text-safar-terracotta shrink-0" />
              </div>
              <input
                type="date"
                min={query.departureDate || minDate}
                value={query.returnDate}
                onChange={(e) => onChange({ ...query, returnDate: e.target.value })}
                aria-label={t.search.returnDate}
                data-testid="return-date-input"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </label>
          )}
        </div>

        {/* Passengers Popover */}
        <div ref={paxRef} className="lg:col-span-2 relative">
          <button
            type="button"
            onClick={() => setPaxOpen((prev) => !prev)}
            data-testid="passengers-trigger"
            className="w-full h-full text-left rounded-2xl border border-safar-border bg-safar-cream/65 hover:bg-white hover:border-safar-navy/40 px-4 py-3 transition safar-touch"
          >
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-safar-muted safar-muted-text">
              {t.search.passengers}
            </span>
            <div className="mt-1 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 min-w-0">
                <Users className="w-4 h-4 text-safar-navy shrink-0" />
                <span className="font-display text-sm sm:text-base font-bold text-safar-navy truncate">
                  {totalPassengers} {totalPassengers === 1 ? 'Traveller' : 'Travellers'}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-safar-muted shrink-0" />
            </div>
          </button>

          {paxOpen && (
            <div className="absolute right-0 left-0 sm:left-auto sm:w-72 z-30 mt-2 rounded-2xl border border-safar-border bg-white shadow-elevated p-4 space-y-3">
              {(
                [
                  { key: 'adults', label: t.search.adults, sub: 'Standard fare' },
                  { key: 'youth', label: t.search.youth, sub: 'Half / child berth' },
                  { key: 'seniors', label: t.search.seniors, sub: 'Lower berth priority' },
                ] as const
              ).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-safar-navy">{item.label}</p>
                    <p className="text-[11px] text-safar-muted">{item.sub}</p>
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updatePassenger(item.key, -1)}
                      aria-label={`Decrease ${item.label}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-safar-border bg-safar-cream text-safar-navy hover:bg-safar-surface"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold tabular-nums text-safar-navy">
                      {query.passengers[item.key]}
                    </span>
                    <button
                      type="button"
                      onClick={() => updatePassenger(item.key, 1)}
                      aria-label={`Increase ${item.label}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-safar-border bg-safar-cream text-safar-navy hover:bg-safar-surface"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setPaxOpen(false)}
                className="w-full rounded-xl bg-safar-navy py-2 text-xs font-semibold text-white hover:bg-safar-navy-soft transition"
              >
                {t.search.done}
              </button>
            </div>
          )}
        </div>

        {/* Submit CTA */}
        <div className="lg:col-span-2 flex flex-col justify-end">
          <button
            type="submit"
            data-testid="search-trains-btn"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-5 py-3.5 text-base font-bold text-white shadow-sm hover:bg-safar-terracotta-dark active:scale-[0.99] transition safar-touch"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>{simpleMode ? t.search.simpleCta : t.search.cta}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
