import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Filter,
  HelpCircle,
  Pencil,
  RotateCcw,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  TrainFront,
  X,
} from 'lucide-react';
import {
  findTrainsForRoute,
  formatReadableDate,
  STATION_MAP,
} from '../../data/mockRailwayData';
import {
  CoachClassCode,
  Language,
  SearchQuery,
  TrainClassOption,
  TrainService,
} from '../../types/railway';
import { SearchWidget } from '../home/SearchWidget';
import { CompareTrainsModal } from './CompareTrainsModal';

interface SearchResultsPageProps {
  query: SearchQuery;
  onUpdateQuery: (next: SearchQuery) => void;
  onRunSearch: (next: SearchQuery) => void;
  onSelectTrainClass: (
    train: TrainService,
    selectedClass: TrainClassOption,
    returnTrain?: TrainService,
    returnClass?: TrainClassOption
  ) => void;
  onExplainCode: (code: string) => void;
  language: Language;
  simpleMode: boolean;
}

type TimeWindow = 'all' | 'morning' | 'afternoon' | 'evening';
type DurationBucket = 'all' | 'under4' | 'under10' | 'overnight';
type SortKey = 'earliest' | 'fastest' | 'cheapest' | 'availability';

function matchesTimeWindow(timeStr: string, windowFilter: TimeWindow): boolean {
  if (windowFilter === 'all') return true;
  const hour = Number(timeStr.split(':')[0]);
  if (windowFilter === 'morning') return hour >= 5 && hour < 12;
  if (windowFilter === 'afternoon') return hour >= 12 && hour < 17;
  return hour >= 17 || hour < 5;
}

function getAvailabilityBadgeClasses(kind: TrainClassOption['availabilityKind']): string {
  switch (kind) {
    case 'available':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'rac':
      return 'bg-orange-50 text-orange-800 border-orange-200';
    case 'waitlist':
      return 'bg-amber-50 text-amber-900 border-amber-300';
    default:
      return 'bg-safar-surface text-safar-muted border-safar-border';
  }
}

export const SearchResultsPage: React.FC<SearchResultsPageProps> = ({
  query,
  onUpdateQuery,
  onRunSearch,
  onSelectTrainClass,
  onExplainCode,
  language,
  simpleMode,
}) => {
  const [modifyOpen, setModifyOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // 5 Required Filter Dimensions + Sort
  const [departureWindow, setDepartureWindow] = useState<TimeWindow>('all');
  const [arrivalWindow, setArrivalWindow] = useState<TimeWindow>('all');
  const [maxPrice, setMaxPrice] = useState<number>(5500);
  const [durationFilter, setDurationFilter] = useState<DurationBucket>('all');
  const [classFilter, setClassFilter] = useState<'ALL' | CoachClassCode>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('earliest');

  // Comparison state
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Return trip leg tracking
  const [outboundSelection, setOutboundSelection] = useState<{
    train: TrainService;
    cls: TrainClassOption;
  } | null>(null);

  const isSelectingReturnLeg = query.tripType === 'return' && outboundSelection !== null;
  const activeFrom = isSelectingReturnLeg ? query.toCode : query.fromCode;
  const activeTo = isSelectingReturnLeg ? query.fromCode : query.toCode;
  const activeDate = isSelectingReturnLeg ? query.returnDate : query.departureDate;

  const rawTrains = useMemo(
    () => findTrainsForRoute(activeFrom, activeTo),
    [activeFrom, activeTo]
  );

  const filteredTrains = useMemo(() => {
    const list = rawTrains.filter((train) => {
      if (!matchesTimeWindow(train.departureTime, departureWindow)) return false;
      if (!matchesTimeWindow(train.arrivalTime, arrivalWindow)) return false;

      if (durationFilter === 'under4' && train.durationMinutes > 240) return false;
      if (durationFilter === 'under10' && train.durationMinutes > 600) return false;
      if (durationFilter === 'overnight' && train.durationMinutes < 480) return false;

      const matchingClasses = train.classes.filter((cls) => {
        if (classFilter !== 'ALL' && cls.code !== classFilter) return false;
        if (cls.fare > maxPrice) return false;
        return true;
      });
      return matchingClasses.length > 0;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'fastest') return a.durationMinutes - b.durationMinutes;
      if (sortBy === 'cheapest') {
        const minA = Math.min(...a.classes.map((c) => c.fare));
        const minB = Math.min(...b.classes.map((c) => c.fare));
        return minA - minB;
      }
      if (sortBy === 'availability') {
        const score = (t: TrainService) =>
          t.classes.some((c) => c.availabilityKind === 'available')
            ? 0
            : t.classes.some((c) => c.availabilityKind === 'rac')
            ? 1
            : 2;
        return score(a) - score(b);
      }
      return a.departureTime.localeCompare(b.departureTime);
    });
  }, [
    rawTrains,
    departureWindow,
    arrivalWindow,
    durationFilter,
    classFilter,
    maxPrice,
    sortBy,
  ]);

  const activeFilterCount =
    (departureWindow !== 'all' ? 1 : 0) +
    (arrivalWindow !== 'all' ? 1 : 0) +
    (maxPrice < 5500 ? 1 : 0) +
    (durationFilter !== 'all' ? 1 : 0) +
    (classFilter !== 'ALL' ? 1 : 0);

  const resetFilters = () => {
    setDepartureWindow('all');
    setArrivalWindow('all');
    setMaxPrice(5500);
    setDurationFilter('all');
    setClassFilter('ALL');
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleChooseClass = (train: TrainService, cls: TrainClassOption) => {
    if (query.tripType === 'return' && !outboundSelection) {
      setOutboundSelection({ train, cls });
      setCompareIds([]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (query.tripType === 'return' && outboundSelection) {
      onSelectTrainClass(outboundSelection.train, outboundSelection.cls, train, cls);
      return;
    }

    onSelectTrainClass(train, cls);
  };

  const fromStation = STATION_MAP[activeFrom];
  const toStation = STATION_MAP[activeTo];
  const totalTravellers =
    query.passengers.adults + query.passengers.youth + query.passengers.seniors;

  const comparedTrains = rawTrains.filter((train) => compareIds.includes(train.id));

  const FilterControls = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-safar-navy inline-flex items-center gap-2">
          <Filter className="w-4 h-4 text-safar-terracotta" />
          <span>Filter trains</span>
        </h3>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-safar-terracotta hover:underline inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* 1. Class */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted mb-2">
          Coach Class
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'SL', '3A', '2A', 'CC', 'EC', '1A'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setClassFilter(code)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                classFilter === code
                  ? 'bg-safar-navy text-white border-safar-navy'
                  : 'bg-safar-cream text-safar-ink border-safar-border hover:border-safar-navy/40'
              }`}
            >
              {code === 'ALL' ? 'All Classes' : code}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Departure Time */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted mb-2">
          Departure Time
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'all', label: 'Any time' },
              { id: 'morning', label: 'Morning 05–12' },
              { id: 'afternoon', label: 'Afternoon 12–17' },
              { id: 'evening', label: 'Evening 17–05' },
            ] as const
          ).map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => setDepartureWindow(slot.id)}
              className={`rounded-lg border px-2.5 py-2 text-xs font-medium text-left transition ${
                departureWindow === slot.id
                  ? 'bg-safar-navy text-white border-safar-navy'
                  : 'bg-safar-cream text-safar-ink border-safar-border hover:border-safar-navy/40'
              }`}
            >
              {slot.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Arrival Time */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted mb-2">
          Arrival Time
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'all', label: 'Any time' },
              { id: 'morning', label: 'Morning 05–12' },
              { id: 'afternoon', label: 'Afternoon 12–17' },
              { id: 'evening', label: 'Evening 17–05' },
            ] as const
          ).map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => setArrivalWindow(slot.id)}
              className={`rounded-lg border px-2.5 py-2 text-xs font-medium text-left transition ${
                arrivalWindow === slot.id
                  ? 'bg-safar-navy text-white border-safar-navy'
                  : 'bg-safar-cream text-safar-ink border-safar-border hover:border-safar-navy/40'
              }`}
            >
              {slot.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Price */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted">
            Maximum Price
          </p>
          <span className="text-xs font-bold tabular-nums text-safar-navy">
            Up to ₹{maxPrice}
          </span>
        </div>
        <input
          type="range"
          min={300}
          max={5500}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum fare price"
          className="w-full accent-safar-terracotta cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-safar-muted mt-1">
          <span>₹300</span>
          <span>₹5,500</span>
        </div>
      </div>

      {/* 5. Journey Duration */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted mb-2">
          Journey Duration
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'all', label: 'Any length' },
              { id: 'under4', label: 'Under 4 hrs' },
              { id: 'under10', label: 'Under 10 hrs' },
              { id: 'overnight', label: 'Overnight 8h+' },
            ] as const
          ).map((dur) => (
            <button
              key={dur.id}
              type="button"
              onClick={() => setDurationFilter(dur.id)}
              className={`rounded-lg border px-2.5 py-2 text-xs font-medium text-left transition ${
                durationFilter === dur.id
                  ? 'bg-safar-navy text-white border-safar-navy'
                  : 'bg-safar-cream text-safar-ink border-safar-border hover:border-safar-navy/40'
              }`}
            >
              {dur.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Route Summary Banner */}
      <div className="rounded-3xl border border-safar-border bg-white p-4 sm:p-6 shadow-card safar-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {query.tripType === 'return' && (
              <div className="inline-flex items-center gap-2 rounded-full bg-safar-terracotta-tint px-3 py-1 text-xs font-semibold text-safar-terracotta mb-2">
                <span>
                  {isSelectingReturnLeg
                    ? 'Step 2 of 2 · Choose Return Train'
                    : 'Step 1 of 2 · Choose Outbound Train'}
                </span>
              </div>
            )}

            <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-safar-navy flex flex-wrap items-center gap-2">
              <span>{fromStation?.city ?? activeFrom}</span>
              <ArrowRight className="w-5 h-5 text-safar-terracotta" />
              <span>{toStation?.city ?? activeTo}</span>
            </h1>

            <p className="text-xs sm:text-sm text-safar-muted safar-muted-text mt-1">
              {formatReadableDate(activeDate)} · {totalTravellers}{' '}
              {totalTravellers === 1 ? 'traveller' : 'travellers'} ·{' '}
              {filteredTrains.length} {filteredTrains.length === 1 ? 'train' : 'trains'} available
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onExplainCode('WL')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-safar-border bg-safar-cream px-3.5 py-2.5 text-xs font-semibold text-safar-navy hover:border-safar-navy/40 transition safar-touch"
            >
              <HelpCircle className="w-4 h-4 text-safar-terracotta" />
              <span>Explain WL / RAC / 3A</span>
            </button>

            <button
              type="button"
              onClick={() => setModifyOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-safar-navy px-4 py-2.5 text-xs font-semibold text-white hover:bg-safar-navy-soft transition safar-touch"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{modifyOpen ? 'Close edit' : 'Modify search'}</span>
            </button>
          </div>
        </div>

        {outboundSelection && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-900">
              <Check className="w-4 h-4 text-emerald-700" />
              <span>
                <strong>Outbound locked:</strong> #{outboundSelection.train.number}{' '}
                {outboundSelection.train.name} ({outboundSelection.cls.code} · ₹
                {outboundSelection.cls.fare})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOutboundSelection(null)}
              className="font-semibold text-safar-navy underline"
            >
              Change outbound train
            </button>
          </div>
        )}

        {modifyOpen && (
          <div className="mt-5 pt-5 border-t border-safar-border">
            <SearchWidget
              query={query}
              onChange={onUpdateQuery}
              onSubmit={(next) => {
                setOutboundSelection(null);
                setModifyOpen(false);
                onRunSearch(next);
              }}
              language={language}
              simpleMode={simpleMode}
              compact
            />
          </div>
        )}
      </div>

      {/* Main Split: Filters Sidebar + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 rounded-3xl border border-safar-border bg-white p-5 shadow-card safar-card">
          {FilterControls}
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-4">
          {/* Mobile Filter & Sort Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-safar-border bg-white px-4 py-3 shadow-card">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-safar-border bg-safar-cream px-3.5 py-2 text-xs font-semibold text-safar-navy safar-touch"
              >
                <SlidersHorizontal className="w-4 h-4 text-safar-terracotta" />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
              <span className="hidden sm:inline text-xs font-medium text-safar-muted">
                Click any class chip to select or compare trains side by side
              </span>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-trains" className="text-xs font-medium text-safar-muted whitespace-nowrap">
                Sort:
              </label>
              <select
                id="sort-trains"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="rounded-xl border border-safar-border bg-safar-cream px-3 py-1.5 text-xs font-semibold text-safar-navy focus:outline-none focus:ring-2 focus:ring-safar-terracotta"
              >
                <option value="earliest">Earliest departure</option>
                <option value="fastest">Fastest journey</option>
                <option value="cheapest">Lowest fare</option>
                <option value="availability">Best availability</option>
              </select>
            </div>
          </div>

          {/* Empty State */}
          {filteredTrains.length === 0 && (
            <div className="rounded-3xl border border-safar-border bg-white p-8 sm:p-12 text-center shadow-card safar-card">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-safar-cream text-safar-navy mb-4">
                <TrainFront className="w-7 h-7 text-safar-terracotta" />
              </span>
              <h2 className="font-display text-xl font-bold text-safar-navy">
                No trains match these filters
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-safar-muted safar-muted-text">
                Try relaxing your maximum price, time-of-day window, or coach class selection to
                view all departures on this corridor.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-safar-terracotta px-5 py-3 text-sm font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset all filters</span>
              </button>
            </div>
          )}

          {/* Train Cards */}
          {filteredTrains.map((train) => {
            const isCompared = compareIds.includes(train.id);
            const visibleClasses = train.classes.filter((cls) => {
              if (classFilter !== 'ALL' && cls.code !== classFilter) return false;
              if (cls.fare > maxPrice) return false;
              return true;
            });

            return (
              <article
                key={train.id}
                data-testid={`train-card-${train.number}`}
                className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card hover:shadow-elevated transition safar-card"
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-safar-border/80">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-safar-surface px-2.5 py-0.5 text-[11px] font-bold text-safar-navy">
                        #{train.number}
                      </span>
                      <span className="rounded-full bg-safar-terracotta-tint px-2.5 py-0.5 text-[11px] font-semibold text-safar-terracotta">
                        {train.category}
                      </span>
                      {!simpleMode && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {train.punctualityPercent}% on-time
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-safar-navy mt-1.5">
                      {train.name}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCompare(train.id)}
                    aria-pressed={isCompared}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      isCompared
                        ? 'border-safar-navy bg-safar-navy text-white'
                        : 'border-safar-border bg-safar-cream text-safar-navy hover:border-safar-navy/40'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                  </button>
                </div>

                {/* Journey Timeline Row */}
                <div className="py-5 grid grid-cols-[auto_1fr_auto] items-center gap-4 sm:gap-6">
                  <div>
                    <p className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-safar-navy">
                      {train.departureTime}
                    </p>
                    <p className="text-xs font-semibold text-safar-ink mt-0.5">
                      {STATION_MAP[train.fromCode]?.city ?? train.fromCode}
                    </p>
                    {!simpleMode && (
                      <p className="text-[11px] text-safar-muted">
                        {STATION_MAP[train.fromCode]?.stationName} ({train.fromCode})
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-center text-center px-1">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-safar-navy mb-1.5">
                      <Clock className="w-3.5 h-3.5 text-safar-terracotta" />
                      {train.durationLabel}
                    </span>
                    <div className="relative w-full flex items-center">
                      <span className="h-2 w-2 rounded-full bg-safar-navy shrink-0" />
                      <div className="h-[2px] flex-1 bg-safar-border relative">
                        <span className="absolute left-1/2 -top-1 -translate-x-1/2 h-2.5 w-2.5 rounded-full border-2 border-safar-terracotta bg-white" />
                      </div>
                      <span className="h-2 w-2 rounded-full bg-safar-terracotta shrink-0" />
                    </div>
                    <span className="text-[11px] text-safar-muted mt-1.5">
                      {train.stopsCount} intermediate stops · {train.distanceKm} km
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-safar-navy">
                      {train.arrivalTime}
                      {train.nextDayArrival && (
                        <sup className="ml-1 text-[11px] font-bold text-safar-terracotta">+1d</sup>
                      )}
                    </p>
                    <p className="text-xs font-semibold text-safar-ink mt-0.5">
                      {STATION_MAP[train.toCode]?.city ?? train.toCode}
                    </p>
                    {!simpleMode && (
                      <p className="text-[11px] text-safar-muted">
                        {STATION_MAP[train.toCode]?.stationName} ({train.toCode})
                      </p>
                    )}
                  </div>
                </div>

                {/* Classes Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                  {visibleClasses.map((cls) => {
                    const explainCode =
                      cls.availabilityKind === 'waitlist'
                        ? 'WL'
                        : cls.availabilityKind === 'rac'
                        ? 'RAC'
                        : cls.code;

                    return (
                      <div
                        key={cls.code}
                        className="flex flex-col justify-between rounded-2xl border border-safar-border bg-safar-cream/65 p-3.5 hover:border-safar-navy hover:bg-white transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-display text-base font-extrabold text-safar-navy">
                                {cls.code}
                              </span>
                              <button
                                type="button"
                                onClick={() => onExplainCode(explainCode)}
                                aria-label={`Explain ${cls.code} and ${cls.availabilityLabel}`}
                                className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium text-safar-muted hover:bg-safar-terracotta-tint hover:text-safar-terracotta transition"
                              >
                                <HelpCircle className="w-3.5 h-3.5" />
                                <span className="underline">Explain</span>
                              </button>
                            </div>
                            <p className="text-xs text-safar-muted safar-muted-text mt-0.5">
                              {simpleMode ? cls.simpleName : cls.name}
                            </p>
                          </div>

                          <span className="font-display text-lg font-extrabold tabular-nums text-safar-navy">
                            ₹{cls.fare}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getAvailabilityBadgeClasses(
                              cls.availabilityKind
                            )}`}
                          >
                            {simpleMode ? cls.simpleAvailabilityLabel : cls.availabilityLabel}
                          </span>

                          <button
                            type="button"
                            data-testid={`select-${train.number}-${cls.code}`}
                            onClick={() => handleChooseClass(train, cls)}
                            className="rounded-xl bg-safar-navy px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-safar-terracotta transition safar-touch"
                          >
                            {isSelectingReturnLeg ? 'Select return' : 'Select'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-safar-navy-deep/55 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-2 text-safar-muted hover:bg-safar-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterControls}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-xl bg-safar-navy py-3 text-sm font-bold text-white safar-touch"
            >
              Show {filteredTrains.length} trains
            </button>
          </div>
        </div>
      )}

      {/* Floating Comparison Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-safar-navy text-white px-4 py-3 shadow-panel flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <Scale className="w-4 h-4 text-safar-terracotta shrink-0" />
            <span>
              <strong>{compareIds.length}</strong> of 3 trains selected to compare
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="rounded-lg px-2.5 py-1.5 text-xs text-white/75 hover:text-white"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="rounded-xl bg-safar-terracotta px-4 py-2 text-xs font-bold text-white hover:bg-safar-terracotta-dark transition"
            >
              Compare now
            </button>
          </div>
        </div>
      )}

      <CompareTrainsModal
        isOpen={compareModalOpen}
        trains={comparedTrains}
        onRemoveTrain={(id) => toggleCompare(id)}
        onSelectTrain={handleChooseClass}
        onClose={() => setCompareModalOpen(false)}
      />
    </div>
  );
};
