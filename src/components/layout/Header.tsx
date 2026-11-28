import React, { useState } from 'react';
import {
  Accessibility,
  Compass,
  Globe,
  HelpCircle,
  Menu,
  Ticket,
  TrainFront,
  User,
  X,
} from 'lucide-react';
import { COPY } from '../../data/i18n';
import { AppView, Language, UserProfile } from '../../types/railway';
import { SafarLogo } from '../common/SafarLogo';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  simpleMode: boolean;
  onToggleSimpleMode: () => void;
  user: UserProfile | null;
  onOpenSignIn: () => void;
  onSignOut: () => void;
  bookingsCount: number;
  alertCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  language,
  onToggleLanguage,
  simpleMode,
  onToggleSimpleMode,
  user,
  onOpenSignIn,
  onSignOut,
  bookingsCount,
  alertCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = COPY[language];

  const handleNav = (view: AppView) => {
    setMobileMenuOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-safar-border bg-white/95 backdrop-blur-md no-print">
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-2">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-safar-terracotta rounded-xl py-1"
          aria-label="SAFAR Home"
        >
          <SafarLogo
            variant="dark"
            showTagline={!simpleMode}
            tagline={t.tagline}
            compact
          />
        </button>

        {/* Desktop Primary Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
              currentView === 'home' || currentView === 'results'
                ? 'bg-safar-surface text-safar-navy font-semibold'
                : 'text-safar-ink hover:bg-safar-cream'
            }`}
          >
            <TrainFront className="w-4 h-4 text-safar-terracotta" />
            <span>{t.nav.trains}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('track')}
            data-testid="nav-track-train"
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
              currentView === 'track'
                ? 'bg-safar-surface text-safar-navy font-semibold'
                : 'text-safar-ink hover:bg-safar-cream'
            }`}
          >
            <Compass className="w-4 h-4 text-safar-terracotta" />
            <span>{t.nav.track}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('bookings')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
              currentView === 'bookings'
                ? 'bg-safar-surface text-safar-navy font-semibold'
                : 'text-safar-ink hover:bg-safar-cream'
            }`}
          >
            <Ticket className="w-4 h-4 text-safar-navy" />
            <span>{t.nav.bookings}</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-safar-navy text-[11px] font-semibold text-white px-1.5">
              {bookingsCount}
            </span>
            {alertCount > 0 && (
              <span
                className="h-2 w-2 rounded-full bg-safar-terracotta"
                title="Attention needed on pending or failed payment"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('help')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
              currentView === 'help'
                ? 'bg-safar-surface text-safar-navy font-semibold'
                : 'text-safar-ink hover:bg-safar-cream'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-safar-muted" />
            <span>{t.nav.help}</span>
          </button>
        </nav>

        {/* Desktop Utility Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {/* Language Selector */}
          <div className="inline-flex items-center rounded-full border border-safar-border bg-safar-cream p-0.5">
            <Globe className="w-3.5 h-3.5 text-safar-muted ml-2.5 mr-1" />
            <button
              type="button"
              onClick={() => onToggleLanguage('en')}
              aria-pressed={language === 'en'}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                language === 'en'
                  ? 'bg-white text-safar-navy shadow-sm'
                  : 'text-safar-muted hover:text-safar-navy'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onToggleLanguage('hi')}
              aria-pressed={language === 'hi'}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                language === 'hi'
                  ? 'bg-white text-safar-navy shadow-sm'
                  : 'text-safar-muted hover:text-safar-navy'
              }`}
            >
              HI
            </button>
          </div>

          {/* Simple Mode Toggle */}
          <button
            type="button"
            onClick={onToggleSimpleMode}
            aria-pressed={simpleMode}
            data-testid="simple-mode-toggle"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition safar-touch ${
              simpleMode
                ? 'border-safar-terracotta bg-safar-terracotta text-white shadow-sm'
                : 'border-safar-border bg-white text-safar-navy hover:border-safar-navy/40'
            }`}
          >
            <Accessibility className="w-4 h-4" />
            <span>{simpleMode ? t.nav.simpleModeActive : t.nav.simpleMode}</span>
          </button>

          {/* Sign in / Account */}
          {user ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-safar-border bg-safar-cream pl-3 pr-2 py-1.5">
              <User className="w-4 h-4 text-safar-navy" />
              <span className="text-xs font-semibold text-safar-navy">
                {user.name.split(' ')[0]}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-safar-muted hover:text-safar-navy border border-safar-border"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="inline-flex items-center gap-2 rounded-full bg-safar-navy px-4 py-2 text-xs font-semibold text-white hover:bg-safar-navy-soft transition safar-touch"
            >
              <User className="w-3.5 h-3.5" />
              <span>{t.nav.signIn}</span>
            </button>
          )}
        </div>

        {/* Mobile Controls (390x844 optimized) */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={onToggleSimpleMode}
            aria-pressed={simpleMode}
            data-testid="mobile-simple-mode-toggle"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              simpleMode
                ? 'border-safar-terracotta bg-safar-terracotta text-white'
                : 'border-safar-border bg-safar-cream text-safar-navy'
            }`}
          >
            <Accessibility className="w-3.5 h-3.5" />
            <span>{simpleMode ? 'Simple On' : 'Simple'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-safar-border bg-white text-safar-navy hover:bg-safar-cream"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-safar-border bg-white px-4 py-4 space-y-3 shadow-elevated">
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center justify-between rounded-xl border border-safar-border px-4 py-3.5 text-left text-base font-semibold text-safar-navy hover:bg-safar-cream safar-touch"
            >
              <span className="inline-flex items-center gap-2.5">
                <TrainFront className="w-5 h-5 text-safar-terracotta" />
                {t.nav.trains}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('track')}
              data-testid="mobile-nav-track-train"
              className="flex items-center justify-between rounded-xl border border-safar-border px-4 py-3.5 text-left text-base font-semibold text-safar-navy hover:bg-safar-cream safar-touch"
            >
              <span className="inline-flex items-center gap-2.5">
                <Compass className="w-5 h-5 text-safar-terracotta" />
                {t.nav.track}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('bookings')}
              className="flex items-center justify-between rounded-xl border border-safar-border px-4 py-3.5 text-left text-base font-semibold text-safar-navy hover:bg-safar-cream safar-touch"
            >
              <span className="inline-flex items-center gap-2.5">
                <Ticket className="w-5 h-5 text-safar-navy" />
                {t.nav.bookings}
              </span>
              <span className="rounded-full bg-safar-navy px-2.5 py-0.5 text-xs font-semibold text-white">
                {bookingsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('help')}
              className="flex items-center justify-between rounded-xl border border-safar-border px-4 py-3.5 text-left text-base font-semibold text-safar-navy hover:bg-safar-cream safar-touch"
            >
              <span className="inline-flex items-center gap-2.5">
                <HelpCircle className="w-5 h-5 text-safar-muted" />
                {t.nav.help}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-safar-border">
            <div className="inline-flex items-center gap-1 rounded-xl border border-safar-border bg-safar-cream p-1">
              <button
                type="button"
                onClick={() => onToggleLanguage('en')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  language === 'en' ? 'bg-white text-safar-navy shadow-sm' : 'text-safar-muted'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onToggleLanguage('hi')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  language === 'hi' ? 'bg-white text-safar-navy shadow-sm' : 'text-safar-muted'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {user ? (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setMobileMenuOpen(false);
                }}
                className="rounded-xl border border-safar-border px-4 py-2 text-xs font-semibold text-safar-navy"
              >
                Sign out ({user.name.split(' ')[0]})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSignIn();
                }}
                className="rounded-xl bg-safar-navy px-5 py-2.5 text-sm font-semibold text-white safar-touch"
              >
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
