import React, { useEffect } from 'react';
import {
  CheckCircle2,
  Clock3,
  HelpCircle,
  Info,
  ShieldCheck,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import { PRIMARY_EXPLAIN_CODES, TICKET_CODE_EXPLANATIONS } from '../../data/ticketGlossary';

interface ExplainTicketDrawerProps {
  isOpen: boolean;
  activeCode: string;
  onSelectCode: (code: string) => void;
  onClose: () => void;
  simpleMode: boolean;
}

const BerthIllustration: React.FC<{ code: string }> = ({ code }) => {
  if (code === '2A') {
    return (
      <div className="rounded-xl border border-safar-border bg-safar-cream p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted mb-2">
          Coach Layout · 2 Levels (Extra Headroom)
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="space-y-2">
            <div className="rounded-lg bg-safar-navy text-white px-2.5 py-2 font-medium flex justify-between">
              <span>Upper Berth</span>
              <span className="text-white/70">Curtain</span>
            </div>
            <div className="h-2" />
            <div className="rounded-lg bg-safar-navy text-white px-2.5 py-2 font-medium flex justify-between">
              <span>Lower Berth</span>
              <span className="text-safar-terracotta font-semibold">Easy Access</span>
            </div>
          </div>
          <div className="rounded-lg border border-dashed border-safar-navy/30 bg-white p-2.5 flex flex-col justify-between text-safar-ink">
            <span className="font-semibold text-safar-navy">No Middle Bed</span>
            <span className="text-[11px] text-safar-muted">
              More space to sit upright, individual reading lamp, privacy curtain & fresh bedding.
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (code === '3A' || code === 'SL') {
    const isAC = code === '3A';
    return (
      <div className="rounded-xl border border-safar-border bg-safar-cream p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted mb-2">
          Coach Layout · 3 Stacked Berths ({isAC ? 'Air Conditioned' : 'Open Windows & Fans'})
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="space-y-1.5">
            <div className="rounded-md bg-safar-navy text-white px-2.5 py-1.5 font-medium">
              Upper Berth
            </div>
            <div className="rounded-md bg-safar-navy/80 text-white px-2.5 py-1.5 font-medium">
              Middle Berth (folds down by day)
            </div>
            <div className="rounded-md bg-safar-navy text-white px-2.5 py-1.5 font-medium flex justify-between">
              <span>Lower Berth</span>
              <span className="text-safar-terracotta">Best for Seniors</span>
            </div>
          </div>
          <div className="rounded-lg border border-dashed border-safar-navy/30 bg-white p-2.5 flex flex-col justify-between">
            <span className="font-semibold text-safar-navy">
              {isAC ? 'Bedding Included' : 'Budget Friendly'}
            </span>
            <span className="text-[11px] text-safar-muted">
              {isAC
                ? 'Sealed tinted windows, clean sheets, pillow & wool blanket included.'
                : 'Natural air circulation through barred windows + ceiling fans. Bring own sheet.'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (code === 'RAC') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
        <p className="font-semibold text-safar-navy mb-1.5">
          How RAC Works: Guaranteed Boarding + Auto-Upgrade
        </p>
        <div className="flex items-center gap-2 text-[11px] text-safar-ink">
          <span className="rounded-lg bg-white border border-amber-300 px-2.5 py-1.5 font-semibold">
            1. Board Train Safely
          </span>
          <span className="text-safar-terracotta font-bold">→</span>
          <span className="rounded-lg bg-white border border-amber-300 px-2.5 py-1.5 font-semibold">
            2. Guaranteed Seat
          </span>
          <span className="text-safar-terracotta font-bold">→</span>
          <span className="rounded-lg bg-emerald-600 text-white px-2.5 py-1.5 font-semibold">
            3. Upgrades on Cancel
          </span>
        </div>
      </div>
    );
  }

  if (code === 'WL') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
        <p className="font-semibold text-safar-navy mb-1.5">
          Waitlist Queue & Automatic Refund Protection
        </p>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-lg bg-white border border-amber-300 px-2.5 py-1.5 font-semibold text-safar-navy">
            WL #8 in queue
          </span>
          <span className="text-safar-terracotta font-bold">→</span>
          <span className="rounded-lg bg-white border border-amber-300 px-2.5 py-1.5 font-semibold text-safar-navy">
            Chart 4 hrs before departure
          </span>
          <span className="text-safar-terracotta font-bold">→</span>
          <span className="rounded-lg bg-safar-navy text-white px-2.5 py-1.5 font-semibold">
            Seat Confirmed OR 100% Auto-Refund
          </span>
        </div>
      </div>
    );
  }

  return null;
};

export const ExplainTicketDrawer: React.FC<ExplainTicketDrawerProps> = ({
  isOpen,
  activeCode,
  onSelectCode,
  onClose,
  simpleMode,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const entry =
    TICKET_CODE_EXPLANATIONS[activeCode] ?? TICKET_CODE_EXPLANATIONS.WL;
  const allTabs = [...PRIMARY_EXPLAIN_CODES, 'CC', 'EC', 'CNF'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-safar-navy-deep/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="explain-ticket-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-panel border border-safar-border p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-safar-border">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-safar-terracotta-tint text-safar-terracotta">
              <HelpCircle className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-safar-terracotta">
                Explain My Ticket · Plain Language Guide
              </p>
              <h2
                id="explain-ticket-title"
                className="font-display text-xl sm:text-2xl font-bold text-safar-navy"
              >
                Understanding Indian Rail Codes
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Explain My Ticket guide"
            className="rounded-full p-2 text-safar-muted hover:bg-safar-surface hover:text-safar-navy transition safar-touch"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Code Selector Pills */}
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Railway codes">
          {allTabs.map((code) => {
            const isSelected = entry.code === code;
            return (
              <button
                key={code}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectCode(code)}
                className={`rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold border transition safar-touch ${
                  isSelected
                    ? 'bg-safar-navy text-white border-safar-navy shadow-sm'
                    : 'bg-safar-cream text-safar-ink border-safar-border hover:border-safar-navy/40'
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>

        {/* Explanation Card */}
        <div className="mt-5 rounded-2xl border border-safar-border bg-white p-4 sm:p-5 space-y-4 safar-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-safar-muted">
                {entry.category}
              </span>
              <h3 className="font-display text-lg sm:text-xl font-bold text-safar-navy mt-0.5">
                {simpleMode ? entry.simpleTitle : entry.title}
              </h3>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                entry.canBoard
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-900 border border-amber-300'
              }`}
            >
              {entry.canBoard ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Allowed to Board</span>
                </>
              ) : (
                <>
                  <Clock3 className="w-3.5 h-3.5" />
                  <span>Wait for Confirmation Before Boarding</span>
                </>
              )}
            </span>
          </div>

          <p className="text-sm sm:text-base text-safar-ink leading-relaxed">
            {simpleMode ? entry.simpleSummary : entry.summary}
          </p>

          <BerthIllustration code={entry.code} />

          {entry.category === 'Coach Class' && (
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-safar-surface px-3 py-1.5 text-xs font-medium text-safar-navy">
                <Wind className="w-3.5 h-3.5 text-safar-terracotta" />
                {entry.acIncluded ? 'Air Conditioned Coach' : 'Non-AC Open Window Coach'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-safar-surface px-3 py-1.5 text-xs font-medium text-safar-navy">
                <Sparkles className="w-3.5 h-3.5 text-safar-terracotta" />
                {entry.beddingIncluded ? 'Clean Bedding Included' : 'Bring Light Sheet / Daytime Seat'}
              </span>
            </div>
          )}

          <div className="rounded-xl bg-safar-cream p-3.5 border border-safar-border/80">
            <div className="flex items-center gap-2 text-xs font-semibold text-safar-navy mb-1">
              <Info className="w-4 h-4 text-safar-terracotta" />
              <span>What happens next?</span>
            </div>
            <p className="text-xs sm:text-sm text-safar-muted safar-muted-text leading-relaxed">
              {entry.whatHappensNext}
            </p>
          </div>

          <ul className="space-y-2">
            {entry.comfortDetails.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-safar-ink"
              >
                <ShieldCheck className="w-4 h-4 text-safar-terracotta shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto rounded-xl bg-safar-navy px-6 py-3 text-sm font-semibold text-white hover:bg-safar-navy-soft transition safar-touch"
          >
            Got it, continue booking
          </button>
        </div>
      </div>
    </div>
  );
};
