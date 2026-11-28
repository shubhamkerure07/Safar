import React from 'react';
import { AlertCircle, CheckCircle2, Clock3, ShieldCheck } from 'lucide-react';
import { PaymentStatusKind } from '../../types/railway';

interface PaymentSafetyBadgeProps {
  status: PaymentStatusKind;
  simpleMode?: boolean;
}

const STATUS_META: Record<
  PaymentStatusKind,
  {
    label: string;
    simpleLabel: string;
    classes: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  successful: {
    label: 'Successful Payment',
    simpleLabel: 'Paid Safely',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  pending: {
    label: 'Pending Booking · Do Not Pay Again',
    simpleLabel: 'Waiting for Bank (Do Not Pay Twice)',
    classes: 'bg-amber-50 text-amber-900 border-amber-300',
    Icon: Clock3,
  },
  failed: {
    label: 'Failed Payment · Money Safe',
    simpleLabel: 'Payment Failed (No Charge)',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
    Icon: AlertCircle,
  },
};

export const PaymentSafetyBadge: React.FC<PaymentSafetyBadgeProps> = ({
  status,
  simpleMode = false,
}) => {
  const meta = STATUS_META[status];
  const Icon = meta.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{simpleMode ? meta.simpleLabel : meta.label}</span>
    </span>
  );
};

interface PaymentSafetyStripProps {
  simpleMode?: boolean;
  compact?: boolean;
}

/**
 * Calm three-state Payment Safety reference banner used across Payment, Recovery, and Help.
 */
export const PaymentSafetyStrip: React.FC<PaymentSafetyStripProps> = ({
  simpleMode = false,
  compact = false,
}) => {
  const states: {
    status: PaymentStatusKind;
    title: string;
    desc: string;
  }[] = [
    {
      status: 'successful',
      title: '1. Successful Payment',
      desc: simpleMode
        ? 'Money received and ticket issued right away.'
        : 'Amount settled and your PNR ticket is instantly locked and issued.',
    },
    {
      status: 'pending',
      title: '2. Pending Booking',
      desc: simpleMode
        ? 'Bank is still checking. Wait 3 mins — do NOT pay again.'
        : 'Bank confirmation is still arriving. Your seat stays held; never pay a second time.',
    },
    {
      status: 'failed',
      title: '3. Failed Payment',
      desc: simpleMode
        ? 'No money taken (or auto-returned in 2 hours). Safe to retry.'
        : 'Transaction declined before capture, or auto-reversed in full. Safe to retry or switch UPI/card.',
    },
  ];

  return (
    <div className="rounded-2xl border border-safar-border bg-white p-4 sm:p-5 shadow-card safar-card">
      <div className="flex items-center gap-2.5 mb-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-safar-navy text-white">
          <ShieldCheck className="w-4 h-4" />
        </span>
        <div>
          <h4 className="font-display font-bold text-safar-navy text-sm sm:text-base">
            SAFAR Payment Safety — Know Every Outcome Clearly
          </h4>
          {!compact && (
            <p className="text-xs text-safar-muted safar-muted-text">
              Zero duplicate-charge confusion: every transaction clearly displays one of three verified states.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {states.map((item) => (
          <div
            key={item.status}
            className="rounded-xl border border-safar-border/80 bg-safar-cream/70 p-3 flex flex-col gap-1.5"
          >
            <PaymentSafetyBadge status={item.status} simpleMode={simpleMode} />
            <p className="text-xs font-semibold text-safar-navy mt-1">{item.title}</p>
            <p className="text-xs text-safar-muted safar-muted-text leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
