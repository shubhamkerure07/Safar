import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatReadableDate, STATION_MAP } from '../../data/mockRailwayData';
import { SearchQuery, TrainClassOption, TrainService } from '../../types/railway';

interface TrainClassSelectionProps {
  train: TrainService;
  selectedClass: TrainClassOption;
  returnTrain?: TrainService;
  returnClass?: TrainClassOption;
  searchQuery: SearchQuery;
  onChangeClass: (cls: TrainClassOption) => void;
  onContinue: () => void;
  onExplainCode: (code: string) => void;
  simpleMode: boolean;
}

export const TrainClassSelection: React.FC<TrainClassSelectionProps> = ({
  train,
  selectedClass,
  returnTrain,
  returnClass,
  searchQuery,
  onChangeClass,
  onContinue,
  onExplainCode,
  simpleMode,
}) => {
  const [stopsExpanded, setStopsExpanded] = useState(false);

  const paxCount =
    searchQuery.passengers.adults +
    searchQuery.passengers.youth +
    searchQuery.passengers.seniors;
  const outboundSubtotal = selectedClass.fare * paxCount;
  const returnSubtotal = returnClass ? returnClass.fare * paxCount : 0;
  const clarityFee = 20;
  const grandTotal = outboundSubtotal + returnSubtotal + clarityFee;

  const fromStation = STATION_MAP[train.fromCode];
  const toStation = STATION_MAP[train.toCode];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Train Overview Card */}
          <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-7 shadow-card safar-card">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="rounded-full bg-safar-terracotta-tint px-3 py-1 text-xs font-bold text-safar-terracotta">
                Screen A · Train & Class Selection
              </span>
              <span className="text-xs font-medium text-safar-muted">
                Runs: {train.daysOfRun}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy">
              #{train.number} {train.name}
            </h1>
            <p className="text-sm text-safar-muted safar-muted-text mt-1">
              {formatReadableDate(searchQuery.departureDate)} · {fromStation?.city} ({train.fromCode}
              ) to {toStation?.city} ({train.toCode})
            </p>

            {/* Stops Timeline Toggle */}
            <div className="mt-5 rounded-2xl border border-safar-border bg-safar-cream/65 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-bold tabular-nums text-safar-navy">
                    {train.departureTime} → {train.arrivalTime}
                  </p>
                  <p className="text-xs text-safar-muted">
                    {train.durationLabel} · {train.stopsCount} stops · {train.distanceKm} km
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStopsExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-safar-border bg-white px-3 py-2 text-xs font-semibold text-safar-navy hover:border-safar-navy/40 transition"
                >
                  <MapPin className="w-3.5 h-3.5 text-safar-terracotta" />
                  <span>{stopsExpanded ? 'Hide stops' : 'View route stops'}</span>
                  {stopsExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {stopsExpanded && (
                <ol className="mt-4 pt-4 border-t border-safar-border space-y-3">
                  {train.stops.map((stop, idx) => (
                    <li
                      key={`${stop.stationCode}-${idx}`}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-safar-navy" />
                        <div>
                          <p className="font-semibold text-safar-navy">
                            {stop.stationName} ({stop.stationCode})
                          </p>
                          <p className="text-safar-muted">
                            Platform {stop.platform} · {stop.distanceKm} km
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold tabular-nums text-safar-ink">
                        {stop.arrivalTime === 'Origin'
                          ? `Departs ${stop.departureTime}`
                          : stop.departureTime === 'End'
                          ? `Arrives ${stop.arrivalTime}`
                          : `${stop.arrivalTime} – ${stop.departureTime}`}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>

          {/* Class Selection List */}
          <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-7 shadow-card safar-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-safar-navy">
                  Choose your coach class
                </h2>
                <p className="text-xs sm:text-sm text-safar-muted safar-muted-text">
                  Every coach option shows real rules, bedding status, and availability upfront.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onExplainCode(selectedClass.code)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-safar-terracotta hover:underline"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Compare SL vs 3A vs 2A</span>
              </button>
            </div>

            <div className="space-y-3">
              {train.classes.map((cls) => {
                const isSelected = cls.code === selectedClass.code;
                const explainTarget =
                  cls.availabilityKind === 'waitlist'
                    ? 'WL'
                    : cls.availabilityKind === 'rac'
                    ? 'RAC'
                    : cls.code;

                return (
                  <div
                    key={cls.code}
                    role="button"
                    tabIndex={0}
                    onClick={() => onChangeClass(cls)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onChangeClass(cls);
                      }
                    }}
                    className={`rounded-2xl border-2 p-4 sm:p-5 cursor-pointer transition safar-touch ${
                      isSelected
                        ? 'border-safar-navy bg-safar-cream/90 shadow-card'
                        : 'border-safar-border bg-white hover:border-safar-navy/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-safar-navy px-2.5 py-0.5 text-xs font-bold text-white">
                            {cls.code}
                          </span>
                          <h3 className="font-display text-base sm:text-lg font-bold text-safar-navy">
                            {simpleMode ? cls.simpleName : cls.name}
                          </h3>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-safar-terracotta" />
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              cls.availabilityKind === 'available'
                                ? 'bg-emerald-50 text-emerald-800'
                                : cls.availabilityKind === 'rac'
                                ? 'bg-orange-50 text-orange-800'
                                : 'bg-amber-50 text-amber-900'
                            }`}
                          >
                            {simpleMode ? cls.simpleAvailabilityLabel : cls.availabilityLabel}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onExplainCode(explainTarget);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-safar-navy underline hover:text-safar-terracotta"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>What does {explainTarget} mean?</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-display text-xl sm:text-2xl font-extrabold tabular-nums text-safar-navy">
                          ₹{cls.fare}
                        </p>
                        <p className="text-[11px] text-safar-muted">per traveller</p>
                      </div>
                    </div>

                    {!simpleMode && (
                      <div className="mt-3 pt-3 border-t border-safar-border/70 flex flex-wrap gap-2">
                        {cls.amenities.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1 rounded-full bg-white border border-safar-border px-2.5 py-1 text-[11px] font-medium text-safar-ink"
                          >
                            <Sparkles className="w-3 h-3 text-safar-terracotta" />
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {selectedClass.availabilityKind === 'waitlist' && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-amber-950 space-y-1">
                  <p className="font-bold">
                    This class is currently Waitlisted ({selectedClass.availabilityLabel})
                  </p>
                  <p>
                    After entering traveller details, SAFAR will show you a calm Waitlist Check
                    screen with confirmed alternative trains and full automatic refund protection.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Fare Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-elevated safar-card space-y-5">
          <h2 className="font-display text-lg font-bold text-safar-navy">Fare summary</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-safar-muted safar-muted-text">
                Outbound ({selectedClass.code} × {paxCount})
              </span>
              <span className="font-semibold tabular-nums text-safar-navy">
                ₹{outboundSubtotal}
              </span>
            </div>

            {returnTrain && returnClass && (
              <div className="flex justify-between">
                <span className="text-safar-muted safar-muted-text">
                  Return #{returnTrain.number} ({returnClass.code} × {paxCount})
                </span>
                <span className="font-semibold tabular-nums text-safar-navy">
                  ₹{returnSubtotal}
                </span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-safar-muted safar-muted-text">
                SAFAR convenience & protection
              </span>
              <span className="font-semibold tabular-nums text-safar-navy">₹{clarityFee}</span>
            </div>

            <div className="pt-3 border-t border-safar-border flex items-baseline justify-between">
              <span className="font-display text-base font-bold text-safar-navy">Total payable</span>
              <span className="font-display text-2xl font-extrabold tabular-nums text-safar-navy">
                ₹{grandTotal}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-safar-cream p-3.5 border border-safar-border flex items-start gap-2.5 text-xs text-safar-ink">
            <ShieldCheck className="w-4 h-4 text-safar-terracotta shrink-0 mt-0.5" />
            <span>
              Zero hidden payment gateway surcharges. Protected by SAFAR 3-state Payment Safety.
            </span>
          </div>

          <button
            type="button"
            data-testid="continue-to-passengers-btn"
            onClick={onContinue}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-5 py-3.5 text-base font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
          >
            <span>Continue to passenger details</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
};
