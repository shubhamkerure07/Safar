import React from 'react';
import {
  CheckCircle2,
  Compass,
  HelpCircle,
  Printer,
  ShieldCheck,
  Ticket,
  TrainFront,
} from 'lucide-react';
import { formatReadableDate, STATION_MAP } from '../../data/mockRailwayData';
import { BookingRecord } from '../../types/railway';
import { PaymentSafetyBadge } from '../common/PaymentSafetyBadge';

interface DigitalTicketProps {
  booking: BookingRecord;
  onOpenAssistance: () => void;
  onTrackLive?: (trainNumber: string, journeyDate?: string) => void;
  onExplainCode: (code: string) => void;
  onViewBookings: () => void;
  simpleMode: boolean;
}

const TicketQrSvg: React.FC<{ seed: string }> = ({ seed }) => {
  // Deterministic crisp geometric QR visual representing the PNR pass
  const cells: boolean[] = [];
  for (let i = 0; i < 49; i++) {
    const ch = seed.charCodeAt(i % seed.length);
    cells.push(((ch * (i + 3)) % 7) < 4);
  }
  return (
    <svg
      width="96"
      height="96"
      viewBox="0 0 70 70"
      className="rounded-xl border border-safar-border bg-white p-1.5"
      aria-label={`Boarding pass QR code for PNR ${seed}`}
    >
      {cells.map((filled, idx) => {
        const x = (idx % 7) * 10;
        const y = Math.floor(idx / 7) * 10;
        const isCorner =
          (x <= 10 && y <= 10) || (x >= 50 && y <= 10) || (x <= 10 && y >= 50);
        return (
          <rect
            key={idx}
            x={x + 1}
            y={y + 1}
            width="8"
            height="8"
            rx="1.5"
            fill={isCorner ? '#E97845' : filled ? '#152A3A' : '#F3F5F7'}
          />
        );
      })}
    </svg>
  );
};

export const DigitalTicket: React.FC<DigitalTicketProps> = ({
  booking,
  onOpenAssistance,
  onTrackLive,
  onExplainCode,
  onViewBookings,
  simpleMode,
}) => {
  const fromStation = STATION_MAP[booking.train.fromCode];
  const toStation = STATION_MAP[booking.train.toCode];
  const statusCode = booking.ticketState === 'rac' ? 'RAC' : 'CNF';

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Confirmation Banner */}
      <div className="rounded-3xl bg-safar-navy text-white p-5 sm:p-7 shadow-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="flex items-start gap-3.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white">
            <CheckCircle2 className="w-6 h-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-safar-terracotta">
              Screen F · Confirmed Digital Ticket
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
              Your journey is ready
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Sent to {booking.contactEmail} · Present this pass & photo ID on board.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          {onTrackLive && (
            <button
              type="button"
              onClick={() => onTrackLive(booking.train.number, booking.searchQuery.departureDate)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition safar-touch"
            >
              <TrainFront className="w-4 h-4 text-safar-terracotta" />
              <span>Track live</span>
            </button>
          )}
          <button
            type="button"
            data-testid="open-journey-assistance-btn"
            onClick={onOpenAssistance}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-5 py-3 text-sm font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
          >
            <Compass className="w-4 h-4" />
            <span>Journey assistance</span>
          </button>
        </div>
      </div>

      {/* Editorial Boarding Pass */}
      <article className="overflow-hidden rounded-3xl border border-safar-border bg-white shadow-panel safar-card">
        {/* Top strip */}
        <div className="bg-safar-cream border-b border-safar-border px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
              <Ticket className="w-3.5 h-3.5" />
              {booking.ticketState === 'rac' ? 'RAC · Boarding Guaranteed' : 'CONFIRMED (CNF)'}
            </span>
            <PaymentSafetyBadge status={booking.paymentStatus} simpleMode={simpleMode} />
          </div>

          <div className="text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted block">
              PNR Number
            </span>
            <span
              data-testid="ticket-pnr"
              className="font-display text-lg sm:text-xl font-extrabold tabular-nums text-safar-navy"
            >
              {booking.pnr}
            </span>
          </div>
        </div>

        {/* Route & QR */}
        <div className="p-5 sm:p-8 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-center border-b border-dashed border-safar-border">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <TrainFront className="w-4 h-4 text-safar-terracotta" />
              <span className="font-display text-lg sm:text-xl font-bold text-safar-navy">
                #{booking.train.number} {booking.train.name}
              </span>
              <button
                type="button"
                onClick={() => onExplainCode(booking.selectedClass.code)}
                className="inline-flex items-center gap-1 rounded-full bg-safar-surface px-2.5 py-0.5 text-xs font-semibold text-safar-navy hover:bg-safar-terracotta-tint"
              >
                <span>{booking.selectedClass.code}</span>
                <HelpCircle className="w-3.5 h-3.5 text-safar-terracotta" />
              </button>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted">
                  Departure · {formatReadableDate(booking.searchQuery.departureDate)}
                </p>
                <p className="font-display text-3xl font-extrabold tabular-nums text-safar-navy mt-1">
                  {booking.train.departureTime}
                </p>
                <p className="font-semibold text-sm text-safar-ink">
                  {fromStation?.city} ({booking.train.fromCode})
                </p>
                <p className="text-xs text-safar-muted">{fromStation?.stationName}</p>
              </div>

              <div className="text-center px-2">
                <span className="text-xs font-bold text-safar-terracotta block mb-1">
                  {booking.train.durationLabel}
                </span>
                <div className="h-[2px] w-14 sm:w-24 bg-safar-border mx-auto" />
                <span className="text-[11px] text-safar-muted block mt-1">
                  {booking.platformNumber}
                </span>
              </div>

              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted">
                  Arrival
                </p>
                <p className="font-display text-3xl font-extrabold tabular-nums text-safar-navy mt-1">
                  {booking.train.arrivalTime}
                </p>
                <p className="font-semibold text-sm text-safar-ink">
                  {toStation?.city} ({booking.train.toCode})
                </p>
                <p className="text-xs text-safar-muted">{toStation?.stationName}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-row md:flex-col items-center justify-between md:justify-center gap-3 bg-safar-cream/70 rounded-2xl p-4 border border-safar-border">
            <TicketQrSvg seed={booking.pnr} />
            <div className="text-left md:text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted">
                Coach & Status
              </p>
              <p className="font-display text-lg font-extrabold text-safar-navy">
                {booking.coachNumber} · {statusCode}
              </p>
            </div>
          </div>
        </div>

        {/* Return leg summary if applicable */}
        {booking.returnTrain && booking.returnClass && (
          <div className="px-5 sm:px-8 py-4 bg-safar-cream/50 border-b border-safar-border text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-safar-navy">
              Return Journey Included: #{booking.returnTrain.number}{' '}
              {booking.returnTrain.name} ({booking.returnClass.code})
            </span>
            <span className="text-safar-muted">
              {formatReadableDate(booking.searchQuery.returnDate)} ·{' '}
              {booking.returnTrain.departureTime} → {booking.returnTrain.arrivalTime}
            </span>
          </div>
        )}

        {/* Passenger Seat Allocations */}
        <div className="p-5 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-safar-navy">
              Travellers & Assigned Berths
            </h2>
            <button
              type="button"
              onClick={() => onExplainCode(statusCode)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-safar-terracotta hover:underline no-print"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Explain my ticket status & class</span>
            </button>
          </div>

          <div className="divide-y divide-safar-border rounded-2xl border border-safar-border overflow-hidden">
            {booking.passengers.map((pax, idx) => (
              <div
                key={pax.id}
                className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-safar-navy">
                    {idx + 1}. {pax.fullName}{' '}
                    <span className="text-xs font-normal text-safar-muted">
                      ({pax.age} yrs · {pax.gender})
                    </span>
                  </p>
                  {pax.needsAssistance && (
                    <span className="text-[11px] font-semibold text-safar-terracotta">
                      Platform wheelchair / buggy requested
                    </span>
                  )}
                </div>

                <span className="rounded-xl bg-safar-cream border border-safar-border px-3 py-1 text-xs font-bold text-safar-navy tabular-nums">
                  {booking.coachNumber} · {booking.berthAssignments[idx] ?? 'Berth 24 (Lower)'}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs text-safar-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Paid ₹{booking.totalFare} via {booking.paymentMethod.toUpperCase()} · Ref{' '}
              {booking.transactionRef}
            </span>

            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-safar-border bg-white px-4 py-2 text-xs font-semibold text-safar-navy hover:bg-safar-cream transition safar-touch"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
              <button
                type="button"
                onClick={onViewBookings}
                className="inline-flex items-center gap-1.5 rounded-xl bg-safar-navy px-4 py-2 text-xs font-semibold text-white hover:bg-safar-navy-soft transition safar-touch"
              >
                <span>My Bookings</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
