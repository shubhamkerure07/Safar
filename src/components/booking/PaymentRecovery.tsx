import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { BookingRecord, PaymentMethod } from '../../types/railway';
import { PaymentSafetyBadge, PaymentSafetyStrip } from '../common/PaymentSafetyBadge';

interface PaymentRecoveryProps {
  booking: BookingRecord;
  onRetrySuccess: (method: PaymentMethod) => void;
  onViewBookings: () => void;
  simpleMode: boolean;
}

export const PaymentRecovery: React.FC<PaymentRecoveryProps> = ({
  booking,
  onRetrySuccess,
  onViewBookings,
  simpleMode,
}) => {
  const [holdSeconds, setHoldSeconds] = useState(592);
  const [checkingPending, setCheckingPending] = useState(false);

  const isPending = booking.paymentStatus === 'pending';

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHoldSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mins = String(Math.floor(holdSeconds / 60)).padStart(2, '0');
  const secs = String(holdSeconds % 60).padStart(2, '0');

  const handleCheckPendingStatus = () => {
    setCheckingPending(true);
    window.setTimeout(() => {
      setCheckingPending(false);
      onRetrySuccess(booking.paymentMethod);
    }, 650);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Main Recovery / Pending Card */}
      <section
        className={`rounded-3xl border-2 bg-white p-5 sm:p-8 shadow-elevated safar-card space-y-5 ${
          isPending ? 'border-amber-300' : 'border-rose-300'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${
                isPending
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-700'
              }`}
            >
              {isPending ? (
                <Clock3 className="w-6 h-6" />
              ) : (
                <AlertCircle className="w-6 h-6" />
              )}
            </span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-safar-muted">
                Screen E · Payment Safety & Recovery
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy">
                {isPending
                  ? 'Payment pending with your bank — do not pay again'
                  : 'Payment did not complete — your money is safe'}
              </h1>
            </div>
          </div>

          <PaymentSafetyBadge status={booking.paymentStatus} simpleMode={simpleMode} />
        </div>

        {/* Calm reassurance box */}
        <div
          className={`rounded-2xl border p-4 sm:p-5 space-y-2 ${
            isPending
              ? 'border-amber-200 bg-amber-50/70 text-amber-950'
              : 'border-rose-200 bg-rose-50/60 text-rose-950'
          }`}
        >
          <p className="text-sm sm:text-base font-semibold">
            {isPending
              ? 'Your bank received the request and is taking extra seconds to confirm.'
              : booking.failureReason ??
                'The payment gateway timed out before money was captured. Zero amount was deducted (or any temporary hold auto-reverses in full).'}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
            <span>
              Transaction Ref: <strong className="tabular-nums">{booking.transactionRef}</strong>
            </span>
            <span>
              Seat reservation hold:{' '}
              <strong className="tabular-nums text-safar-navy">
                {mins}:{secs} remaining
              </strong>
            </span>
          </div>
        </div>

        {/* Action Paths */}
        {isPending ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <button
              type="button"
              data-testid="check-pending-status-btn"
              disabled={checkingPending}
              onClick={handleCheckPendingStatus}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-navy px-6 py-3.5 text-sm font-bold text-white hover:bg-safar-navy-soft transition safar-touch"
            >
              <RefreshCw className={`w-4 h-4 ${checkingPending ? 'animate-spin' : ''}`} />
              <span>
                {checkingPending
                  ? 'Checking bank confirmation...'
                  : 'Verify bank status & issue ticket'}
              </span>
            </button>
            <button
              type="button"
              onClick={onViewBookings}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-safar-border bg-white px-5 py-3.5 text-sm font-semibold text-safar-navy hover:bg-safar-cream transition safar-touch"
            >
              <span>Track safely in My Bookings</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-safar-muted">
              Safe Recovery Options (Seat #{booking.train.number} still held for {mins}:{secs})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                data-testid="retry-same-method-btn"
                onClick={() => onRetrySuccess(booking.paymentMethod)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-5 py-3.5 text-sm font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
              >
                <Smartphone className="w-4 h-4" />
                <span>Retry safely (₹{booking.totalFare})</span>
              </button>

              <button
                type="button"
                data-testid="switch-to-card-btn"
                onClick={() => onRetrySuccess('card')}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-navy px-5 py-3.5 text-sm font-bold text-white hover:bg-safar-navy-soft transition safar-touch"
              >
                <CreditCard className="w-4 h-4" />
                <span>Switch to Card & Pay Safely</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-safar-muted pt-2">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            SAFAR never allows duplicate ticketing for the same PNR attempt.
          </span>
        </div>
      </section>

      {/* Reference comparison of all 3 states */}
      <PaymentSafetyStrip simpleMode={simpleMode} />

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onViewBookings}
          className="inline-flex items-center gap-2 text-xs font-semibold text-safar-navy hover:text-safar-terracotta underline"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>View all payment statuses in My Bookings</span>
        </button>
      </div>
    </div>
  );
};
