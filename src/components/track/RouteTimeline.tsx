import React from 'react';
import { AlertTriangle, CheckCircle2, Clock3, MapPin } from 'lucide-react';
import { LiveRunningStatus, RouteStationStop } from '../../../shared/railwayTypes';

interface RouteTimelineProps {
  timeline: RouteStationStop[];
  runningStatus: LiveRunningStatus;
  simpleMode?: boolean;
}

const STATE_STYLES: Record<
  RouteStationStop['stateVisual'],
  {
    dot: string;
    card: string;
    badge: string;
    badgeText: string;
    line: string;
  }
> = {
  passed: {
    dot: 'bg-emerald-600 border-emerald-200',
    card: 'border-emerald-200 bg-emerald-50/45',
    badge: 'bg-emerald-100 text-emerald-800',
    badgeText: 'Passed',
    line: 'bg-emerald-400',
  },
  current: {
    dot: 'bg-safar-terracotta border-orange-200 ring-4 ring-safar-terracotta/20',
    card: 'border-safar-terracotta bg-safar-terracotta-tint/60 shadow-card',
    badge: 'bg-safar-terracotta text-white',
    badgeText: 'Current Position',
    line: 'bg-safar-border',
  },
  upcoming: {
    dot: 'bg-slate-400 border-slate-200',
    card: 'border-safar-border bg-white',
    badge: 'bg-safar-surface text-safar-muted',
    badgeText: 'Upcoming',
    line: 'bg-safar-border',
  },
  disrupted: {
    dot: 'bg-rose-600 border-rose-200',
    card: 'border-rose-300 bg-rose-50/60',
    badge: 'bg-rose-100 text-rose-800',
    badgeText: 'Disrupted',
    line: 'bg-rose-300',
  },
};

export const RouteTimeline: React.FC<RouteTimelineProps> = ({
  timeline,
  runningStatus,
  simpleMode = false,
}) => {
  if (timeline.length === 0) {
    return (
      <section className="rounded-3xl border border-safar-border bg-white p-6 shadow-card safar-card text-center">
        <Clock3 className="w-6 h-6 text-safar-muted mx-auto mb-2" />
        <p className="font-display font-bold text-safar-navy">
          Station timeline currently unavailable
        </p>
        <p className="text-xs text-safar-muted mt-1">
          Verify the train number or try again when the railway feed responds.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Train station timeline"
      className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card safar-card space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-safar-border">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-safar-navy">
            Route station timeline
          </h2>
          <p className="text-xs text-safar-muted safar-muted-text">
            Green = passed · Orange = current · Grey = upcoming · Red = disrupted
          </p>
        </div>
        <span className="text-xs font-semibold text-safar-navy">
          {timeline.length} stops
        </span>
      </div>

      <ol className="space-y-3" data-testid="route-timeline-list">
        {timeline.map((stop, idx) => {
          const style = STATE_STYLES[stop.stateVisual];
          const isLast = idx === timeline.length - 1;
          const isFirst = idx === 0;

          const primaryTimeLabel =
            stop.stateVisual === 'passed'
              ? stop.actualDeparture
                ? `Departed — ${stop.actualDeparture}`
                : stop.actualArrival
                ? `Arrived — ${stop.actualArrival}`
                : `Scheduled — ${stop.scheduledDeparture ?? stop.scheduledArrival ?? '—'}`
              : stop.stateVisual === 'current'
              ? stop.actualDeparture
                ? `Departed — ${stop.actualDeparture}`
                : stop.actualArrival
                ? `Arrived — ${stop.actualArrival}`
                : `At station · ${stop.scheduledArrival ?? stop.scheduledDeparture ?? '—'}`
              : stop.stateVisual === 'disrupted'
              ? runningStatus === 'CANCELLED'
                ? 'Cancelled'
                : 'Diverted / Disrupted'
              : `Expected — ${stop.actualArrival ?? stop.scheduledArrival ?? stop.scheduledDeparture ?? '—'}`;

          return (
            <li key={`${stop.stationCode}-${stop.sequence}`} className="relative pl-7">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[9px] top-6 bottom-[-14px] w-[2px] ${style.line}`}
                />
              )}

              <span
                aria-hidden="true"
                className={`absolute left-0 top-4 h-5 w-5 rounded-full border-2 flex items-center justify-center ${style.dot}`}
              >
                {stop.stateVisual === 'passed' && (
                  <CheckCircle2 className="w-3 h-3 text-white" />
                )}
                {stop.stateVisual === 'disrupted' && (
                  <AlertTriangle className="w-2.5 h-2.5 text-white" />
                )}
              </span>

              <div className={`rounded-2xl border p-3.5 sm:p-4 transition ${style.card}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm sm:text-base font-bold text-safar-navy">
                        {stop.stationName}
                      </h3>
                      <span className="rounded-md bg-white border border-safar-border px-2 py-0.5 text-[11px] font-bold text-safar-navy">
                        {stop.stationCode}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                      >
                        {style.badgeText}
                      </span>
                    </div>

                    {!simpleMode && (
                      <p className="text-[11px] text-safar-muted mt-0.5">
                        {stop.state ? `${stop.state} · ` : ''}
                        {stop.distanceKm} km · Day {stop.dayOffset + 1}
                        {stop.platform ? ` · Platform ${stop.platform}` : ''}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xs sm:text-sm font-bold text-safar-navy tabular-nums">
                      {primaryTimeLabel}
                    </p>
                    {typeof stop.delayMinutes === 'number' && (
                      <span
                        className={`inline-block text-[11px] font-semibold mt-0.5 ${
                          stop.delayMinutes > 0 ? 'text-safar-terracotta' : 'text-emerald-700'
                        }`}
                      >
                        {stop.delayMinutes > 0
                          ? `+${stop.delayMinutes} min delay`
                          : 'On time'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Scheduled vs Actual Details */}
                <div className="mt-2.5 pt-2 border-t border-safar-border/60 grid grid-cols-2 gap-2 text-[11px] sm:text-xs">
                  <div>
                    <span className="text-safar-muted block">
                      {isFirst ? 'Origin' : 'Arrival (Sched / Actual)'}
                    </span>
                    <span className="font-semibold text-safar-ink tabular-nums">
                      {isFirst
                        ? 'Origin Station'
                        : `${stop.scheduledArrival ?? '—'} / ${stop.actualArrival ?? '—'}`}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-safar-muted block">
                      {isLast ? 'Destination' : 'Departure (Sched / Actual)'}
                    </span>
                    <span className="font-semibold text-safar-ink tabular-nums">
                      {isLast
                        ? 'Final Stop'
                        : `${stop.scheduledDeparture ?? '—'} / ${stop.actualDeparture ?? '—'}`}
                    </span>
                  </div>
                </div>

                {simpleMode && stop.platform && (
                  <p className="mt-2 text-xs font-semibold text-safar-navy inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-safar-terracotta" />
                    Platform {stop.platform}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
