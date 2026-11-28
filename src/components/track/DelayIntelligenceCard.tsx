import React from 'react';
import { Clock3, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import { LiveTrainStatusResponse } from '../../../shared/railwayTypes';

interface DelayIntelligenceCardProps {
  liveStatus: LiveTrainStatusResponse;
  simpleMode?: boolean;
}

export const DelayIntelligenceCard: React.FC<DelayIntelligenceCardProps> = ({
  liveStatus,
  simpleMode = false,
}) => {
  const {
    runningStatus,
    delayMinutes,
    delayTrend,
    destinationStation,
    nextStation,
    lastUpdatedIso,
  } = liveStatus;

  const isUnavailable =
    runningStatus === 'DATA UNAVAILABLE' || runningStatus === 'CANCELLED';

  let primarySentence = 'Live arrival estimate currently unavailable.';
  if (runningStatus === 'CANCELLED') {
    primarySentence = 'This departure has been cancelled for the selected journey date.';
  } else if (runningStatus === 'ARRIVED') {
    primarySentence = `Train arrived at ${destinationStation?.name ?? 'its destination'}${
      delayMinutes && delayMinutes > 0 ? ` (${delayMinutes} minutes late)` : ' on schedule'
    }.`;
  } else if (runningStatus === 'NOT STARTED') {
    primarySentence = 'Train has not departed its origin station yet.';
  } else if (typeof delayMinutes === 'number') {
    primarySentence =
      delayMinutes > 0
        ? `Your train is currently ${delayMinutes} minutes late.`
        : 'Your train is currently running on time.';
  }

  const trendText =
    delayTrend === 'RECOVERING'
      ? 'Recovering time along recent stops'
      : delayTrend === 'WORSENING'
      ? 'Delay slightly increasing — allow buffer'
      : delayTrend === 'HOLDING'
      ? 'Delay holding steady'
      : delayTrend === 'ON_TIME'
      ? 'Maintaining scheduled timetable'
      : 'Trend unavailable';

  const etaAvailable =
    !isUnavailable &&
    destinationStation &&
    destinationStation.expectedArrival;

  const updatedFormatted = lastUpdatedIso
    ? new Date(lastUpdatedIso).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <section
      aria-labelledby="journey-update-title"
      data-testid="delay-intelligence-card"
      className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card safar-card space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-safar-navy text-white">
            {isUnavailable ? (
              <ShieldAlert className="w-4 h-4 text-safar-terracotta" />
            ) : (
              <Clock3 className="w-4 h-4 text-safar-terracotta" />
            )}
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-safar-terracotta">
              YOUR JOURNEY UPDATE
            </p>
            <h2
              id="journey-update-title"
              className="font-display text-lg sm:text-xl font-bold text-safar-navy"
            >
              {primarySentence}
            </h2>
          </div>
        </div>

        {updatedFormatted && (
          <span className="text-xs text-safar-muted">
            Last updated: <strong className="text-safar-navy">{updatedFormatted}</strong>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-safar-border bg-safar-cream/70 p-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted block">
            Destination Estimate
          </span>
          {etaAvailable ? (
            <>
              <p className="font-display text-base font-bold text-safar-navy mt-1 tabular-nums">
                Expected arrival at {destinationStation.name}: {destinationStation.expectedArrival}
              </p>
              {!simpleMode && destinationStation.scheduledArrival && (
                <p className="text-xs text-safar-muted mt-0.5 tabular-nums">
                  Scheduled: {destinationStation.scheduledArrival}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm font-semibold text-safar-ink mt-1">
              Live arrival estimate currently unavailable.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-safar-border bg-safar-cream/70 p-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted block">
            Recovery & Pace
          </span>
          <p className="font-display text-sm sm:text-base font-bold text-safar-navy mt-1 inline-flex items-center gap-1.5">
            {delayTrend === 'RECOVERING' && (
              <TrendingDown className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            {delayTrend === 'WORSENING' && (
              <TrendingUp className="w-4 h-4 text-safar-terracotta shrink-0" />
            )}
            <span>{trendText}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-safar-border bg-safar-cream/70 p-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted block">
            Upcoming Stop Delay
          </span>
          <p className="font-display text-sm sm:text-base font-bold text-safar-navy mt-1 tabular-nums">
            {!isUnavailable && nextStation
              ? `${nextStation.name} (${nextStation.code}): ${
                  typeof nextStation.delayMinutes === 'number'
                    ? nextStation.delayMinutes > 0
                      ? `+${nextStation.delayMinutes} min`
                      : 'On time'
                    : 'Unavailable'
                }`
              : 'No upcoming halt telemetry'}
          </p>
        </div>
      </div>
    </section>
  );
};
