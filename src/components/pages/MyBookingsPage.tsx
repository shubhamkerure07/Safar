import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  HelpCircle,
  Search,
  Ticket,
} from 'lucide-react';
import { formatReadableDate, STATION_MAP } from '../../data/mockRailwayData';
import { BookingRecord } from '../../types/railway';
import { PaymentSafetyBadge, PaymentSafetyStrip } from '../common/PaymentSafetyBadge';

interface MyBookingsPageProps {
  bookings: BookingRecord[];
  onOpenBookingScreen: (
    booking: BookingRecord,
    target: 'ticket' | 'assistance' | 'waitlist' | 'payment-recovery'
  ) => void;
  onStartNewSearch: () => void;
  onExplainCode: (code: string) => void;
  simpleMode: boolean;
}

type FilterTab = 'all' | 'confirmed' | 'waitlist' | 'attention';

export const MyBookingsPage: React.FC<MyBookingsPageProps> = ({
  bookings,
  onOpenBookingScreen,
  onStartNewSearch,
  onExplainCode,
  simpleMode,
}) => {
  const [tab, setTab] = useState<FilterTab>('all');

  const filtered = bookings.filter((b) => {
    if (tab === 'confirmed') return b.ticketState === 'confirmed' || b.ticketState === 'rac';
    if (tab === 'waitlist') return b.ticketState === 'waitlist';
    if (tab === 'attention') {
      return b.paymentStatus === 'pending' || b.paymentStatus === 'failed';
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy">
            My bookings & Payment Safety status
          </h1>
          <p className="text-sm text-safar-muted safar-muted-text mt-1">
            Every ticket clearly separates confirmed journeys, waitlisted queues, pending banks,
            and failed payments.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewSearch}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-safar-terracotta px-5 py-3 text-sm font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
        >
          <Search className="w-4 h-4" />
          <span>Book another train</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `All (${bookings.length})` },
            { id: 'confirmed', label: 'Confirmed Tickets' },
            { id: 'waitlist', label: 'Waitlisted (WL)' },
            { id: 'attention', label: 'Pending & Failed Payments' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition safar-touch ${
              tab === item.id
                ? 'bg-safar-navy text-white border-safar-navy'
                : 'bg-white text-safar-ink border-safar-border hover:border-safar-navy/40'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filtered.map((booking) => {
          const fromCity = STATION_MAP[booking.train.fromCode]?.city ?? booking.train.fromCode;
          const toCity = STATION_MAP[booking.train.toCode]?.city ?? booking.train.toCode;
          const isAttention =
            booking.paymentStatus === 'pending' || booking.paymentStatus === 'failed';
          const isWaitlist = booking.ticketState === 'waitlist';

          return (
            <article
              key={booking.id}
              data-testid={`booking-card-${booking.pnr}`}
              className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card safar-card space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-safar-border/80">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-safar-navy tabular-nums">
                    PNR {booking.pnr}
                  </span>
                  <PaymentSafetyBadge status={booking.paymentStatus} simpleMode={simpleMode} />
                  {isWaitlist && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                      Waitlist ({booking.berthAssignments[0]})
                    </span>
                  )}
                </div>

                <span className="text-xs text-safar-muted">{booking.createdAt}</span>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-safar-navy flex items-center gap-2">
                    <span>{fromCity}</span>
                    <ArrowRight className="w-4 h-4 text-safar-terracotta" />
                    <span>{toCity}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-safar-muted safar-muted-text">
                    #{booking.train.number} {booking.train.name} ·{' '}
                    {formatReadableDate(booking.searchQuery.departureDate)} ·{' '}
                    {booking.train.departureTime} – {booking.train.arrivalTime} · Class{' '}
                    {booking.selectedClass.code}
                  </p>
                  <p className="text-xs text-safar-ink font-medium">
                    Travellers: {booking.passengers.map((p) => p.fullName).join(', ')} · Total ₹
                    {booking.totalFare}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {isAttention ? (
                    <button
                      type="button"
                      onClick={() => onOpenBookingScreen(booking, 'payment-recovery')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-safar-terracotta px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
                    >
                      <span>
                        {booking.paymentStatus === 'pending'
                          ? 'Check Pending Status'
                          : 'Recover & Retry Payment'}
                      </span>
                    </button>
                  ) : isWaitlist ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onExplainCode('WL')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-safar-border bg-safar-cream px-3.5 py-2.5 text-xs font-semibold text-safar-navy safar-touch"
                      >
                        <HelpCircle className="w-4 h-4 text-safar-terracotta" />
                        <span>Explain WL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenBookingScreen(booking, 'waitlist')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-safar-navy px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-safar-navy-soft transition safar-touch"
                      >
                        <span>Manage Waitlist & Alternatives</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenBookingScreen(booking, 'ticket')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-safar-border bg-safar-cream px-4 py-2.5 text-xs sm:text-sm font-semibold text-safar-navy hover:border-safar-navy/40 transition safar-touch"
                      >
                        <Ticket className="w-4 h-4 text-safar-navy" />
                        <span>Digital Ticket</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenBookingScreen(booking, 'assistance')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-safar-navy px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-safar-navy-soft transition safar-touch"
                      >
                        <Compass className="w-4 h-4 text-safar-terracotta" />
                        <span>Journey Assistance</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <PaymentSafetyStrip simpleMode={simpleMode} />
    </div>
  );
};
