import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  HelpCircle,
  RefreshCw,
  ShieldCheck,
  TrainFront,
} from 'lucide-react';
import { findTrainsForRoute, STATION_MAP } from '../../data/mockRailwayData';
import { BookingRecord, TrainClassOption, TrainService } from '../../types/railway';

interface WaitlistStateProps {
  booking: BookingRecord;
  onExplainTicket: (code: string) => void;
  onSwitchToAlternative: (train: TrainService, cls: TrainClassOption) => void;
  onKeepWaitlistAndViewBookings: () => void;
  simpleMode: boolean;
}

export const WaitlistState: React.FC<WaitlistStateProps> = ({
  booking,
  onExplainTicket,
  onSwitchToAlternative,
  onKeepWaitlistAndViewBookings,
  simpleMode,
}) => {
  const waitlistPos = booking.selectedClass.waitlistPosition ?? 8;
  const chance = booking.selectedClass.confirmationChance ?? 78;

  const corridorTrains = findTrainsForRoute(
    booking.train.fromCode,
    booking.train.toCode
  );
  const confirmedAlternatives = corridorTrains
    .map((train) => {
      const availableCls = train.classes.find(
        (c) => c.availabilityKind === 'available' || c.availabilityKind === 'rac'
      );
      if (!availableCls) return null;
      return { train, cls: availableCls };
    })
    .filter((item): item is { train: TrainService; cls: TrainClassOption } => item !== null);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Main Waitlist Status Card */}
      <section className="rounded-3xl border-2 border-amber-300 bg-white p-5 sm:p-8 shadow-elevated safar-card space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
              <Clock3 className="w-6 h-6" />
            </span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Screen D · Waitlist Status (WL)
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy">
                Your booking is on Waitlist #{waitlistPos}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onExplainTicket('WL')}
            className="inline-flex items-center gap-1.5 rounded-full border border-safar-border bg-safar-cream px-4 py-2 text-xs font-semibold text-safar-navy hover:border-safar-terracotta transition safar-touch"
          >
            <HelpCircle className="w-4 h-4 text-safar-terracotta" />
            <span>Explain WL & RAC</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-safar-cream p-4 border border-safar-border">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted">
              Queue Position
            </p>
            <p className="font-display text-2xl font-extrabold text-safar-navy mt-1">
              WL {waitlistPos}
            </p>
            <p className="text-xs text-safar-muted mt-0.5">
              PNR {booking.pnr} · {booking.selectedClass.code}
            </p>
          </div>

          <div className="rounded-2xl bg-amber-50/70 p-4 border border-amber-200">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-900">
              Historical Confirmation
            </p>
            <p className="font-display text-2xl font-extrabold text-amber-900 mt-1">
              {chance}% likely
            </p>
            <p className="text-xs text-amber-900/80 mt-0.5">
              Based on past {booking.train.number} departures
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50/70 p-4 border border-emerald-200">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
              Auto-Refund Protection
            </p>
            <p className="font-display text-lg font-extrabold text-emerald-900 mt-1">
              100% Protected
            </p>
            <p className="text-xs text-emerald-900/80 mt-0.5">
              Full auto-refund if still WL at charting
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-safar-border bg-safar-cream/70 p-4 space-y-2 text-sm text-safar-ink">
          <p className="font-bold text-safar-navy">
            {simpleMode
              ? 'Important rule in simple words:'
              : 'What happens between now and departure:'}
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-safar-ink">
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-safar-terracotta shrink-0 mt-0.5" />
              <span>
                As other travellers cancel, your ticket automatically moves up toward RAC or
                Confirmed.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-safar-terracotta shrink-0 mt-0.5" />
              <span>
                Final status is confirmed <strong>4 hours before departure</strong>. Do not board
                with an unconfirmed WL e-ticket — SAFAR automatically refunds your ₹
                {booking.totalFare} in full.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Confirmed Alternatives */}
      <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-7 shadow-card safar-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-safar-navy">
              Want a guaranteed seat right now?
            </h2>
            <p className="text-xs sm:text-sm text-safar-muted safar-muted-text mt-0.5">
              Switch in 1 tap to confirmed or RAC seats on {STATION_MAP[booking.train.fromCode]?.city}{' '}
              → {STATION_MAP[booking.train.toCode]?.city}.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {confirmedAlternatives.map(({ train, cls }) => (
            <div
              key={`${train.id}-${cls.code}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-safar-border bg-safar-cream/65 p-4 hover:border-safar-navy/40 transition"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <TrainFront className="w-4 h-4 text-safar-terracotta" />
                  <span className="font-display font-bold text-safar-navy">
                    #{train.number} {train.name}
                  </span>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    {cls.code} · {cls.availabilityLabel}
                  </span>
                </div>
                <p className="text-xs text-safar-muted">
                  Departs {train.departureTime} → Arrives {train.arrivalTime} ({train.durationLabel})
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="font-display text-lg font-extrabold tabular-nums text-safar-navy">
                  ₹{cls.fare}
                </span>
                <button
                  type="button"
                  data-testid={`switch-alt-${train.number}`}
                  onClick={() => onSwitchToAlternative(train, cls)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-safar-navy px-4 py-2.5 text-xs font-semibold text-white hover:bg-safar-terracotta transition safar-touch"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Switch to confirmed</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-safar-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <p className="text-xs text-safar-muted">
            Or keep this waitlist request active and track live chart updates in My Bookings.
          </p>
          <button
            type="button"
            data-testid="keep-waitlist-btn"
            onClick={onKeepWaitlistAndViewBookings}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-5 py-3 text-sm font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Keep Waitlist & View My Bookings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
