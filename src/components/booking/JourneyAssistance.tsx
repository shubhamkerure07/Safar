import React, { useState } from 'react';
import {
  Accessibility,
  ArrowLeft,
  CheckCircle2,
  Compass,
  HelpCircle,
  MapPin,
  PhoneCall,
  TrainFront,
} from 'lucide-react';
import { formatReadableDate, STATION_MAP } from '../../data/mockRailwayData';
import { BookingRecord } from '../../types/railway';

interface JourneyAssistanceProps {
  booking: BookingRecord;
  onBackToTicket: () => void;
  onTrackLive?: (trainNumber: string, journeyDate?: string) => void;
  onExplainCode: (code: string) => void;
  simpleMode: boolean;
}

export const JourneyAssistance: React.FC<JourneyAssistanceProps> = ({
  booking,
  onBackToTicket,
  onTrackLive,
  onExplainCode,
  simpleMode,
}) => {
  const [wheelchairBooked, setWheelchairBooked] = useState(
    booking.passengers.some((p) => p.needsAssistance)
  );
  const [checkedItems, setCheckedItems] = useState<string[]>(['id']);

  const fromStation = STATION_MAP[booking.train.fromCode];
  const toStation = STATION_MAP[booking.train.toCode];

  const checklist = [
    {
      id: 'id',
      label: 'Carry original photo ID (Aadhaar, Passport, Voter ID, or Driving Licence)',
    },
    {
      id: 'arrive',
      label: `Arrive at ${fromStation?.stationName} at least 25 minutes before ${booking.train.departureTime}`,
    },
    {
      id: 'coach',
      label: `Stand near Coach ${booking.coachNumber} indicator board on ${booking.platformNumber}`,
    },
    {
      id: 'comfort',
      label:
        booking.selectedClass.code === 'SL'
          ? 'Bring a light shawl or sheet (bedding is not provided in Sleeper Class)'
          : 'Complimentary bedding or reclining seat comfort ready on board',
    },
  ];

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="rounded-full bg-safar-terracotta-tint px-3 py-1 text-xs font-bold text-safar-terracotta">
            Screen G · Journey Assistance
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy mt-2">
            Calm boarding guide for your trip
          </h1>
          <p className="text-sm text-safar-muted safar-muted-text mt-1">
            #{booking.train.number} {booking.train.name} ·{' '}
            {formatReadableDate(booking.searchQuery.departureDate)} · PNR {booking.pnr}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {onTrackLive && (
            <button
              type="button"
              onClick={() => onTrackLive(booking.train.number, booking.searchQuery.departureDate)}
              className="inline-flex items-center gap-2 rounded-xl bg-safar-terracotta px-4 py-2.5 text-xs font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
            >
              <TrainFront className="w-4 h-4" />
              <span>Open Live Map & Delay</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToTicket}
            className="inline-flex items-center gap-2 rounded-xl border border-safar-border bg-white px-4 py-2.5 text-xs font-semibold text-safar-navy hover:bg-safar-cream transition safar-touch"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Digital Ticket</span>
          </button>
        </div>
      </div>

      {/* Live Station & Platform Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-safar-navy text-white p-5 shadow-card space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
            Departure Platform
          </p>
          <p className="font-display text-2xl font-extrabold text-safar-terracotta">
            {booking.platformNumber}
          </p>
          <p className="text-xs text-white/85">
            {fromStation?.stationName} · Departs {booking.train.departureTime}
          </p>
        </div>

        <div className="rounded-3xl border border-safar-border bg-white p-5 shadow-card safar-card space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted">
            Your Coach & Seat
          </p>
          <p className="font-display text-2xl font-extrabold text-safar-navy">
            Coach {booking.coachNumber}
          </p>
          <p className="text-xs text-safar-ink">
            {booking.berthAssignments.join(', ')} · {booking.selectedClass.code}
          </p>
        </div>

        <div className="rounded-3xl border border-safar-border bg-white p-5 shadow-card safar-card space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-safar-muted">
            Train Punctuality
          </p>
          <p className="font-display text-2xl font-extrabold text-emerald-700">
            On Time
          </p>
          <p className="text-xs text-safar-muted">
            Arrives {toStation?.city} at {booking.train.arrivalTime}
          </p>
        </div>
      </div>

      {/* Interactive Coach Position Diagram */}
      <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-7 shadow-card safar-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <TrainFront className="w-5 h-5 text-safar-terracotta" />
            <div>
              <h2 className="font-display text-lg font-bold text-safar-navy">
                Where to stand on {booking.platformNumber}
              </h2>
              <p className="text-xs text-safar-muted safar-muted-text">
                Your coach is highlighted in terracotta from the engine (front of train).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onExplainCode(booking.selectedClass.code)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-safar-terracotta hover:underline"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Explain {booking.selectedClass.code} layout</span>
          </button>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="inline-flex items-center gap-2 min-w-full">
            {(() => {
              const exactIdx = booking.train.coachOrder.indexOf(booking.coachNumber);
              const mineIdx = exactIdx !== -1 ? exactIdx : booking.train.recommendedCoachIndex;
              return booking.train.coachOrder.map((coach, idx) => {
                const isMine = idx === mineIdx;
                return (
                  <div
                    key={`${coach}-${idx}`}
                    className={`flex flex-col items-center justify-center rounded-xl border px-3 py-2.5 min-w-[54px] text-xs font-bold transition ${
                      isMine
                        ? 'bg-safar-terracotta text-white border-safar-terracotta shadow-sm scale-105'
                        : coach === 'ENG'
                        ? 'bg-safar-navy text-white border-safar-navy'
                        : 'bg-safar-cream text-safar-navy border-safar-border'
                    }`}
                  >
                    <span>{coach}</span>
                    {isMine && <span className="text-[9px] uppercase mt-0.5">You</span>}
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </section>

      {/* Station Accessibility & Boarding Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card safar-card space-y-4">
          <div className="flex items-center gap-2.5">
            <Accessibility className="w-5 h-5 text-safar-terracotta" />
            <h2 className="font-display text-lg font-bold text-safar-navy">
              Station Accessibility & Mobility
            </h2>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="rounded-2xl bg-safar-cream p-3.5 border border-safar-border">
              <p className="font-semibold text-safar-navy inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-safar-terracotta" />
                Boarding: {fromStation?.stationName}
              </p>
              <p className="text-safar-muted safar-muted-text mt-1">
                {fromStation?.accessibilityNote}
              </p>
            </div>

            <div className="rounded-2xl bg-safar-cream p-3.5 border border-safar-border">
              <p className="font-semibold text-safar-navy inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-safar-navy" />
                Arrival: {toStation?.stationName}
              </p>
              <p className="text-safar-muted safar-muted-text mt-1">
                {toStation?.accessibilityNote}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setWheelchairBooked((prev) => !prev)}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-bold transition safar-touch ${
              wheelchairBooked
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-safar-navy bg-safar-navy text-white hover:bg-safar-navy-soft'
            }`}
          >
            <Accessibility className="w-4 h-4" />
            <span>
              {wheelchairBooked
                ? 'Station Wheelchair / Buggy Requested (Confirmed)'
                : 'Request Free Station Wheelchair / Buggy'}
            </span>
          </button>
        </section>

        <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card safar-card space-y-4">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-safar-terracotta" />
            <h2 className="font-display text-lg font-bold text-safar-navy">
              Pre-Boarding Checklist
            </h2>
          </div>

          <div className="space-y-2.5">
            {checklist.map((item) => {
              const checked = checkedItems.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className={`w-full flex items-start gap-3 rounded-2xl border p-3.5 text-left transition safar-touch ${
                    checked
                      ? 'border-emerald-200 bg-emerald-50/60'
                      : 'border-safar-border bg-safar-cream/60 hover:bg-safar-cream'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      checked ? 'text-emerald-600' : 'text-safar-muted'
                    }`}
                  />
                  <span
                    className={`text-xs sm:text-sm font-medium ${
                      checked ? 'text-emerald-950 line-through opacity-80' : 'text-safar-ink'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {!simpleMode && (
            <div className="rounded-2xl bg-safar-cream p-3.5 border border-safar-border flex items-center justify-between gap-3 text-xs">
              <span className="text-safar-ink font-medium">
                24×7 Rail Madad / SAFAR Concierge Desk
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold text-safar-navy">
                <PhoneCall className="w-3.5 h-3.5 text-safar-terracotta" />
                139 (Simulated)
              </span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
