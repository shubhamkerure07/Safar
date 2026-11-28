import React from 'react';
import { ArrowLeft, Check, HelpCircle } from 'lucide-react';
import { BookingScreenStep } from '../../types/railway';

interface BookingStepperProps {
  currentStep: BookingScreenStep;
  onBackToResults: () => void;
  onJumpStep?: (step: BookingScreenStep) => void;
  onExplainTicket: (code: string) => void;
}

const STEPS: { id: BookingScreenStep; label: string; shortLabel: string; number: number }[] = [
  { id: 'train-class', label: 'Train & Class', shortLabel: 'Class', number: 1 },
  { id: 'passengers', label: 'Travellers', shortLabel: 'Info', number: 2 },
  { id: 'payment', label: 'Payment', shortLabel: 'Pay', number: 3 },
  { id: 'ticket', label: 'Ticket & Aid', shortLabel: 'Ticket', number: 4 },
];

function getStepOrder(step: BookingScreenStep): number {
  if (step === 'train-class') return 1;
  if (step === 'passengers') return 2;
  if (step === 'payment' || step === 'waitlist' || step === 'payment-recovery') return 3;
  return 4;
}

export const BookingStepper: React.FC<BookingStepperProps> = ({
  currentStep,
  onBackToResults,
  onJumpStep,
  onExplainTicket,
}) => {
  const activeOrder = getStepOrder(currentStep);

  return (
    <div className="border-b border-safar-border bg-white no-print">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <button
          type="button"
          onClick={onBackToResults}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-safar-navy hover:text-safar-terracotta transition shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to trains</span>
        </button>

        <ol className="flex flex-wrap items-center gap-1 sm:gap-2 py-1 order-last w-full sm:w-auto sm:order-none">
          {STEPS.map((step) => {
            const completed = activeOrder > step.number;
            const current = activeOrder === step.number;
            const clickable = completed && onJumpStep && activeOrder < 4;

            return (
              <li key={step.id} className="flex items-center shrink-0">
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onJumpStep(step.id)}
                  className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold transition ${
                    current
                      ? 'bg-safar-navy text-white'
                      : completed
                      ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-safar-cream text-safar-muted'
                  }`}
                >
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                      current
                        ? 'bg-safar-terracotta text-white'
                        : completed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-safar-border text-safar-ink'
                    }`}
                  >
                    {completed ? <Check className="w-2.5 h-2.5" /> : step.number}
                  </span>
                  <span className="sm:hidden">{step.shortLabel}</span>
                  <span className="hidden sm:inline">{step.label}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={() => onExplainTicket('3A')}
          className="inline-flex items-center gap-1.5 rounded-full border border-safar-border bg-safar-cream px-3 py-1.5 text-xs font-semibold text-safar-navy hover:border-safar-terracotta transition shrink-0"
        >
          <HelpCircle className="w-3.5 h-3.5 text-safar-terracotta" />
          <span className="hidden xs:inline">Explain My Ticket</span>
          <span className="xs:hidden">Explain</span>
        </button>
      </div>
    </div>
  );
};
