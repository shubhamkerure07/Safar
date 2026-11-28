import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import {
  PaymentMethod,
  PaymentSimulationOutcome,
  SearchQuery,
  TrainClassOption,
  TrainService,
} from '../../types/railway';
import { PaymentSafetyStrip } from '../common/PaymentSafetyBadge';

interface PaymentSelectionProps {
  train: TrainService;
  selectedClass: TrainClassOption;
  returnTrain?: TrainService;
  returnClass?: TrainClassOption;
  searchQuery: SearchQuery;
  totalFare: number;
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
  onBack: () => void;
  onSubmitPayment: (outcome: PaymentSimulationOutcome | 'force_waitlist') => void;
  simpleMode: boolean;
}

const METHODS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'upi',
    title: 'UPI (GPay, PhonePe, BHIM)',
    subtitle: 'Instant payment via UPI ID or QR · Zero fee',
    icon: Smartphone,
  },
  {
    id: 'card',
    title: 'Debit or Credit Card',
    subtitle: 'RuPay, Visa, Mastercard · 3D Secure protected',
    icon: CreditCard,
  },
  {
    id: 'netbanking',
    title: 'Net Banking',
    subtitle: 'SBI, HDFC, ICICI, Axis & 40+ Indian banks',
    icon: Building2,
  },
  {
    id: 'wallet',
    title: 'SAFAR Travel Wallet',
    subtitle: 'Instant 1-tap refund balance available',
    icon: Wallet,
  },
];

export const PaymentSelection: React.FC<PaymentSelectionProps> = ({
  train,
  selectedClass,
  returnTrain,
  returnClass,
  searchQuery,
  totalFare,
  selectedMethod,
  onSelectMethod,
  onBack,
  onSubmitPayment,
  simpleMode,
}) => {
  const [upiId, setUpiId] = useState('traveller@okaxis');
  const [simOutcome, setSimOutcome] = useState<
    PaymentSimulationOutcome | 'force_waitlist'
  >(selectedClass.availabilityKind === 'waitlist' ? 'force_waitlist' : 'success');

  const paxCount =
    searchQuery.passengers.adults +
    searchQuery.passengers.youth +
    searchQuery.passengers.seniors;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Header */}
          <div className="rounded-3xl border border-safar-border bg-white p-5 sm:p-7 shadow-card safar-card">
            <span className="rounded-full bg-safar-terracotta-tint px-3 py-1 text-xs font-bold text-safar-terracotta">
              Screen C · Payment Selection & Confirmation
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy mt-2">
              Pay with complete clarity
            </h1>
            <p className="text-sm text-safar-muted safar-muted-text mt-1">
              Simulated checkout — no real money is charged. Protected by SAFAR Payment Safety.
            </p>
          </div>

          {/* Payment Safety Guarantee */}
          <PaymentSafetyStrip simpleMode={simpleMode} />

          {/* Payment Methods */}
          <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-7 shadow-card safar-card space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-safar-navy">
              Choose how to pay
            </h2>

            <div className="space-y-3">
              {METHODS.map((method) => {
                const Icon = method.icon;
                const active = selectedMethod === method.id;
                return (
                  <div
                    key={method.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectMethod(method.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectMethod(method.id);
                      }
                    }}
                    className={`rounded-2xl border-2 p-4 cursor-pointer transition safar-touch ${
                      active
                        ? 'border-safar-navy bg-safar-cream/90'
                        : 'border-safar-border bg-white hover:border-safar-navy/40'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          active
                            ? 'bg-safar-navy text-white'
                            : 'bg-safar-surface text-safar-navy'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-base font-bold text-safar-navy">
                          {method.title}
                        </p>
                        {!simpleMode && (
                          <p className="text-xs text-safar-muted">{method.subtitle}</p>
                        )}
                      </div>
                      <span
                        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                          active ? 'border-safar-terracotta' : 'border-safar-border'
                        }`}
                      >
                        {active && (
                          <span className="h-2.5 w-2.5 rounded-full bg-safar-terracotta" />
                        )}
                      </span>
                    </div>

                    {active && method.id === 'upi' && (
                      <div
                        className="mt-4 pt-3 border-t border-safar-border"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <label className="block text-xs font-semibold text-safar-navy mb-1.5">
                          UPI ID (simulated)
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="w-full sm:max-w-sm rounded-xl border border-safar-border bg-white px-3.5 py-2 text-sm text-safar-ink focus:border-safar-navy focus:outline-none safar-touch"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Prototype Scenario Tester */}
          <section className="rounded-3xl border border-dashed border-safar-navy/35 bg-safar-cream p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-safar-navy">
              Interactive Booking Scenario Simulator (Prototype Controls)
            </p>
            <p className="text-xs text-safar-muted safar-muted-text">
              Test every required SAFAR booking state cleanly before confirming:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  {
                    id: 'success',
                    label: 'Confirm Instantly (Screen F)',
                    sub: 'Issues Confirmed Digital Ticket',
                  },
                  {
                    id: 'force_waitlist',
                    label: 'Waitlist Scenario (Screen D)',
                    sub: 'Opens Waitlist & Alternatives view',
                  },
                  {
                    id: 'failed',
                    label: 'Simulate Payment Failure (Screen E)',
                    sub: 'Tests safe recovery & retry flow',
                  },
                  {
                    id: 'pending',
                    label: 'Simulate Pending Bank (Screen E)',
                    sub: 'Shows Do Not Pay Twice warning',
                  },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  data-testid={`sim-outcome-${option.id}`}
                  onClick={() => setSimOutcome(option.id)}
                  className={`rounded-xl border p-3 text-left transition safar-touch ${
                    simOutcome === option.id
                      ? 'border-safar-terracotta bg-white shadow-sm'
                      : 'border-safar-border bg-white/70 hover:bg-white'
                  }`}
                >
                  <p className="text-xs font-bold text-safar-navy">{option.label}</p>
                  <p className="text-[11px] text-safar-muted">{option.sub}</p>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-elevated safar-card space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-safar-navy">Booking summary</h2>
            <p className="text-xs text-safar-muted mt-0.5">
              #{train.number} {train.name} · {selectedClass.code}
            </p>
            {returnTrain && returnClass && (
              <p className="text-xs text-safar-muted mt-0.5">
                + Return #{returnTrain.number} {returnTrain.name} · {returnClass.code}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-safar-cream p-3.5 text-xs space-y-1.5 border border-safar-border">
            <div className="flex justify-between">
              <span className="text-safar-muted">Travellers</span>
              <span className="font-semibold text-safar-navy">{paxCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-safar-muted">Availability</span>
              <span className="font-semibold text-safar-navy">
                {selectedClass.availabilityLabel}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-safar-border text-sm">
              <span className="font-bold text-safar-navy">Total payable</span>
              <span className="font-display font-extrabold text-safar-navy tabular-nums">
                ₹{totalFare}
              </span>
            </div>
          </div>

          <button
            type="button"
            data-testid="confirm-pay-btn"
            onClick={() => onSubmitPayment(simOutcome)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-5 py-3.5 text-base font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
          >
            <Lock className="w-4 h-4" />
            <span>Pay ₹{totalFare} (Simulated)</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-safar-border bg-white py-2.5 text-xs font-semibold text-safar-navy hover:bg-safar-cream transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to traveller details</span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-safar-muted text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Instant auto-refund if a waitlist ticket stays unconfirmed.</span>
          </p>
        </aside>
      </div>
    </div>
  );
};
