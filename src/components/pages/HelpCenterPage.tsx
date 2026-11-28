import React, { useState } from 'react';
import { Accessibility, HelpCircle, Search, ShieldCheck } from 'lucide-react';
import { PRIMARY_EXPLAIN_CODES, TICKET_CODE_EXPLANATIONS } from '../../data/ticketGlossary';
import { PaymentSafetyStrip } from '../common/PaymentSafetyBadge';

interface HelpCenterPageProps {
  onExplainCode: (code: string) => void;
  simpleMode: boolean;
  onToggleSimpleMode: () => void;
}

export const HelpCenterPage: React.FC<HelpCenterPageProps> = ({
  onExplainCode,
  simpleMode,
  onToggleSimpleMode,
}) => {
  const [query, setQuery] = useState('');

  const faqs = [
    {
      q: 'What is the difference between WL and RAC?',
      a: 'With RAC (Reservation Against Cancellation), you can board the train with a guaranteed seat and automatically upgrade if anyone cancels. With WL (Waitlist), you cannot board unless it upgrades before charting 4 hours prior — otherwise you receive an automatic full refund.',
      code: 'RAC',
    },
    {
      q: 'Should I pay again if my bank shows Pending?',
      a: 'No! Never pay twice while a booking shows Pending Bank Confirmation. Your seat stays held while SAFAR checks bank settlement.',
      code: 'WL',
    },
    {
      q: 'How do SL, 3A, and 2A coaches differ?',
      a: 'SL is non-AC with open windows and fans (no bedding). 3A is AC with 3 berths per bay and fresh bedding included. 2A is quieter AC with only 2 berths (more headroom), privacy curtains, and bedding included.',
      code: '2A',
    },
    {
      q: 'How does Simple Mode help older travellers?',
      a: 'Simple Mode enlarges every button and text block, removes secondary distractions, and increases contrast across all booking screens.',
      code: '3A',
    },
  ].filter(
    (item) =>
      !query.trim() ||
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Header */}
      <section className="rounded-3xl bg-safar-navy text-white p-6 sm:p-10 shadow-elevated space-y-5">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-safar-terracotta">
            <HelpCircle className="w-4 h-4" />
            SAFAR Traveller Support
          </span>
          <h1 className="font-display text-2xl sm:text-4xl font-bold">
            Clear answers, zero railway jargon
          </h1>
          <p className="text-sm sm:text-base text-white/80">
            Explore plain-language ticket codes, Payment Safety guarantees, and accessibility tools.
          </p>
        </div>

        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-safar-muted absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search WL, RAC, refund, bedding, wheelchair..."
            aria-label="Search help topics"
            className="w-full rounded-2xl bg-white pl-11 pr-4 py-3 text-sm text-safar-ink placeholder:text-safar-muted focus:outline-none focus:ring-2 focus:ring-safar-terracotta safar-touch"
          />
        </div>
      </section>

      {/* Explain My Ticket Interactive Quick Cards */}
      <section className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-safar-navy">
          Explain My Ticket — Core Indian Rail Codes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PRIMARY_EXPLAIN_CODES.map((code) => {
            const info = TICKET_CODE_EXPLANATIONS[code];
            return (
              <button
                key={code}
                type="button"
                onClick={() => onExplainCode(code)}
                className="rounded-2xl border border-safar-border bg-white p-4 text-left shadow-card hover:border-safar-terracotta hover:shadow-elevated transition safar-card safar-touch"
              >
                <span className="inline-block rounded-lg bg-safar-navy px-2.5 py-0.5 text-xs font-bold text-white">
                  {code}
                </span>
                <p className="font-display text-sm font-bold text-safar-navy mt-2">
                  {info.title}
                </p>
                <p className="text-xs text-safar-muted mt-1 line-clamp-3">
                  {info.simpleSummary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Payment Safety */}
      <PaymentSafetyStrip simpleMode={simpleMode} />

      {/* Simple Mode Callout */}
      <section className="rounded-3xl border border-safar-border bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card safar-card">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-safar-terracotta-tint text-safar-terracotta">
            <Accessibility className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-safar-navy">
              Simple Mode Accessibility
            </h3>
            <p className="text-xs sm:text-sm text-safar-muted safar-muted-text mt-0.5">
              Prefer larger text, stronger contrast, and bigger buttons throughout SAFAR?
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleSimpleMode}
          className={`rounded-xl px-5 py-3 text-sm font-bold transition safar-touch shrink-0 ${
            simpleMode
              ? 'bg-safar-terracotta text-white'
              : 'bg-safar-navy text-white hover:bg-safar-navy-soft'
          }`}
        >
          {simpleMode ? 'Turn Off Simple Mode' : 'Turn On Simple Mode'}
        </button>
      </section>

      {/* FAQs */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-safar-navy">
          Frequently asked questions
        </h2>
        {faqs.map((faq) => (
          <div
            key={faq.q}
            className="rounded-2xl border border-safar-border bg-white p-5 shadow-card safar-card space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-safar-navy">{faq.q}</h3>
              <button
                type="button"
                onClick={() => onExplainCode(faq.code)}
                className="text-xs font-semibold text-safar-terracotta hover:underline"
              >
                Open {faq.code} visual guide
              </button>
            </div>
            <p className="text-sm text-safar-muted safar-muted-text leading-relaxed">{faq.a}</p>
          </div>
        ))}
        {faqs.length === 0 && (
          <div className="rounded-2xl border border-safar-border bg-white p-6 text-center text-sm text-safar-muted">
            <ShieldCheck className="w-5 h-5 mx-auto mb-2 text-safar-terracotta" />
            No matching questions found. Try searching &ldquo;WL&rdquo; or &ldquo;refund&rdquo;.
          </div>
        )}
      </section>
    </div>
  );
};
