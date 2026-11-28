import React, { useState } from 'react';
import { Calendar, Compass, Search, ShieldCheck, TrainFront } from 'lucide-react';
import { COPY } from '../../data/i18n';
import { getOffsetIsoDate } from '../../data/mockRailwayData';
import { Language, SearchQuery } from '../../types/railway';
import { SearchWidget } from './SearchWidget';

interface HeroSearchSectionProps {
  query: SearchQuery;
  onChange: (next: SearchQuery) => void;
  onSubmit: (query: SearchQuery) => void;
  onOpenTrackTrain: (trainNumber: string, journeyDate?: string) => void;
  language: Language;
  simpleMode: boolean;
}

export const HeroSearchSection: React.FC<HeroSearchSectionProps> = ({
  query,
  onChange,
  onSubmit,
  onOpenTrackTrain,
  language,
  simpleMode,
}) => {
  const [heroMode, setHeroMode] = useState<'book' | 'track'>('book');
  const [trackInput, setTrackInput] = useState('12007');
  const [trackDate, setTrackDate] = useState(getOffsetIsoDate(0));
  const t = COPY[language];

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenTrackTrain(trackInput.trim() || '12007', trackDate);
  };

  return (
    <section className="relative">
      {/* Editorial Hero Canvas */}
      <div className="relative min-h-[430px] sm:min-h-[490px] lg:min-h-[530px] w-full overflow-hidden bg-safar-navy">
        <img
          src="/images/hero-train.jpg"
          alt="Indian express train gliding across a stone viaduct in the misty Western Ghats"
          width={1408}
          height={768}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Layered Editorial Scrim for crisp WCAG contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-safar-navy-deep/90 via-safar-navy/60 to-safar-navy-deep/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-safar-navy-deep/80 via-transparent to-safar-navy-deep/30" />

        <div className="relative z-10 mx-auto flex min-h-[430px] sm:min-h-[490px] lg:min-h-[530px] max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8 pt-10 pb-28 sm:pb-32">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-safar-terracotta" />
              <span>{t.hero.eyebrow}</span>
            </span>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.08]">
              {t.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              {simpleMode ? t.hero.simpleSupporting : t.hero.supporting}
            </p>
          </div>
        </div>
      </div>

      {/* Prominent Rail Europe-style Overlapping Search & Track Panel */}
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24">
        {/* Top Mode Switcher: Book Trains vs Track Your Train */}
        <div className="inline-flex items-center gap-1 rounded-t-2xl bg-safar-navy/95 backdrop-blur-md p-1.5 ml-4 sm:ml-6 shadow-card">
          <button
            type="button"
            onClick={() => setHeroMode('book')}
            data-testid="hero-mode-book"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
              heroMode === 'book'
                ? 'bg-white text-safar-navy shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <TrainFront className="w-4 h-4 text-safar-terracotta" />
            <span>Book Trains</span>
          </button>

          <button
            type="button"
            onClick={() => setHeroMode('track')}
            data-testid="hero-mode-track"
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
              heroMode === 'track'
                ? 'bg-white text-safar-navy shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4 text-safar-terracotta" />
            <span>Track Your Train</span>
          </button>
        </div>

        {heroMode === 'book' ? (
          <SearchWidget
            query={query}
            onChange={onChange}
            onSubmit={onSubmit}
            language={language}
            simpleMode={simpleMode}
          />
        ) : (
          <form
            onSubmit={handleTrackSubmit}
            className="rounded-3xl bg-white border border-safar-border shadow-panel safar-card p-4 sm:p-6 lg:p-7 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-base sm:text-lg font-bold text-safar-navy">
                Check live train status, route map & platform updates
              </p>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {['12007', '12951', '12840', '12627'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setTrackInput(num)}
                    className="rounded-full bg-safar-cream px-2.5 py-1 font-semibold text-safar-navy hover:bg-safar-terracotta-tint transition"
                  >
                    #{num}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
              <div className="md:col-span-6">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-safar-muted mb-1">
                  Train Number or Name
                </label>
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Enter train number (e.g. 12007, 12951) or name..."
                  data-testid="hero-track-input"
                  className="w-full rounded-2xl border border-safar-border bg-safar-cream/65 px-4 py-3 text-base font-bold text-safar-navy focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-safar-muted mb-1">
                  Journey Date (Optional)
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-safar-terracotta absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={trackDate}
                    onChange={(e) => setTrackDate(e.target.value)}
                    className="w-full rounded-2xl border border-safar-border bg-safar-cream/65 pl-10 pr-3 py-3 text-sm font-bold text-safar-navy focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
                  />
                </div>
              </div>

              <div className="md:col-span-3 flex flex-col justify-end">
                <button
                  type="submit"
                  data-testid="hero-track-submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-5 py-3.5 text-base font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
                >
                  <Search className="w-4 h-4" />
                  <span>Track Train</span>
                </button>
              </div>
            </div>
          </form>
        )}

        <p className="mt-2.5 text-right text-[11px] text-safar-muted safar-muted-text pr-1">
          {t.hero.disclaimer}
        </p>
      </div>
    </section>
  );
};
