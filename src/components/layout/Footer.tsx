import React from 'react';
import { Accessibility, HelpCircle, ShieldCheck } from 'lucide-react';
import { AppView } from '../../types/railway';
import { SafarLogo } from '../common/SafarLogo';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onExplainCode: (code: string) => void;
  onSelectRoute: (fromCode: string, toCode: string) => void;
  simpleMode: boolean;
  onToggleSimpleMode: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onExplainCode,
  onSelectRoute,
  simpleMode,
  onToggleSimpleMode,
}) => {
  return (
    <footer className="bg-safar-navy text-white mt-16 border-t border-white/10 no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand summary */}
          <div className="space-y-4">
            <SafarLogo variant="light" showTagline tagline="Train travel, made simple." />
            <p className="text-sm text-white/75 leading-relaxed max-w-xs">
              An editorial, accessibility-first Indian rail booking experience designed for calm
              route discovery, plain-language tickets, and payment confidence.
            </p>
            <button
              type="button"
              onClick={onToggleSimpleMode}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition safar-touch"
            >
              <Accessibility className="w-4 h-4 text-safar-terracotta" />
              <span>{simpleMode ? 'Simple Mode Active' : 'Enable Simple Mode'}</span>
            </button>
          </div>

          {/* Popular corridors */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white/60 mb-3">
              Popular Rail Routes
            </h3>
            <ul className="space-y-2 text-sm text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectRoute('SBC', 'MYS')}
                  className="hover:text-safar-terracotta transition text-left"
                >
                  Bengaluru → Mysuru
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectRoute('CSMT', 'MAQ')}
                  className="hover:text-safar-terracotta transition text-left"
                >
                  Mumbai → Mangaluru
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectRoute('SBC', 'MAS')}
                  className="hover:text-safar-terracotta transition text-left"
                >
                  Bengaluru → Chennai
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectRoute('CSMT', 'NDLS')}
                  className="hover:text-safar-terracotta transition text-left"
                >
                  Mumbai → New Delhi
                </button>
              </li>
            </ul>
          </div>

          {/* Explain My Ticket */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white/60 mb-3">
              Explain My Ticket
            </h3>
            <div className="flex flex-wrap gap-2">
              {['WL', 'RAC', 'SL', '3A', '2A'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onExplainCode(code)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-safar-terracotta hover:border-safar-terracotta transition"
                >
                  <HelpCircle className="w-3 h-3" />
                  {code}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-white/65 leading-relaxed">
              Click any Indian rail status or coach code to understand seating, bedding, and
              boarding rules in plain language.
            </p>
          </div>

          {/* Trust & Support */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white/60 mb-3">
              Traveller Support
            </h3>
            <ul className="space-y-2 text-sm text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('track')}
                  className="hover:text-safar-terracotta transition"
                >
                  Track Your Train
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('bookings')}
                  className="hover:text-safar-terracotta transition"
                >
                  Manage My Bookings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('help')}
                  className="hover:text-safar-terracotta transition"
                >
                  Payment Safety & Refunds
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('help')}
                  className="hover:text-safar-terracotta transition"
                >
                  Station Accessibility Guide
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/65">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-safar-terracotta shrink-0" />
            <span>
              Interactive UX prototype using local simulated railway schedules and simulated
              payments. Not affiliated with IRCTC or Indian Railways; no live seat inventory or real
              charges.
            </span>
          </div>
          <span className="shrink-0 font-medium text-white/80">SAFAR · Design Prototype</span>
        </div>
      </div>
    </footer>
  );
};
