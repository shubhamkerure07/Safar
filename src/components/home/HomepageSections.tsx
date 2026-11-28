import React from 'react';
import {
  Accessibility,
  ArrowRight,
  Clock,
  Compass,
  HelpCircle,
  History,
  ShieldCheck,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import { COPY } from '../../data/i18n';
import {
  formatReadableDate,
  POPULAR_JOURNEYS,
  STATION_MAP,
  TRAVEL_STORIES,
} from '../../data/mockRailwayData';
import { Language, SearchQuery } from '../../types/railway';

interface HomepageSectionsProps {
  language: Language;
  simpleMode: boolean;
  recentSearches: SearchQuery[];
  onRunSearch: (query: SearchQuery) => void;
  onSelectPopular: (fromCode: string, toCode: string) => void;
  onToggleSimpleMode: () => void;
  onExplainTicket: (code: string) => void;
  onOpenHelp: () => void;
  onOpenTrackTrain: (trainNumber?: string) => void;
}

export const HomepageSections: React.FC<HomepageSectionsProps> = ({
  language,
  simpleMode,
  recentSearches,
  onRunSearch,
  onSelectPopular,
  onToggleSimpleMode,
  onExplainTicket,
  onOpenHelp,
  onOpenTrackTrain,
}) => {
  const t = COPY[language];

  const pillars = [
    {
      icon: Sparkles,
      title: 'Clarity over clutter',
      desc: 'Compare timings, coaches, and final rupee fares side by side without CAPTCHAs or noisy ads.',
    },
    {
      icon: HelpCircle,
      title: 'Explain My Ticket',
      desc: 'Tap WL, RAC, SL, 3A, or 2A anywhere to see plain-language rules, berth layouts, and bedding info.',
    },
    {
      icon: ShieldCheck,
      title: 'Payment Safety',
      desc: 'Always know whether a payment succeeded, is pending with your bank, or failed with zero deduction.',
    },
    {
      icon: Accessibility,
      title: 'One-tap Simple Mode',
      desc: 'Larger text, roomy buttons, high contrast, and calm step-by-step guidance built for every age.',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20 mt-12 sm:mt-16">
      {/* Live Train Tracking Quick Callout */}
      <section className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card safar-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-safar-terracotta-tint text-safar-terracotta">
            <Compass className="w-5 h-5" />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-safar-terracotta">
              New · SAFAR 2.0 Live Companion
            </span>
            <h2 className="font-display text-lg sm:text-xl font-bold text-safar-navy">
              Track any train with live map, station timeline & delay updates
            </h2>
            <p className="text-xs sm:text-sm text-safar-muted safar-muted-text mt-0.5">
              Search across 8,990+ Indian stations or enter a train number to check status, ETA, and platforms.
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="homepage-track-cta"
          onClick={() => onOpenTrackTrain('12007')}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-navy px-5 py-3 text-sm font-bold text-white hover:bg-safar-terracotta transition safar-touch shrink-0"
        >
          <Compass className="w-4 h-4" />
          <span>Track Your Train</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 1. Recently Searched Routes */}
      {recentSearches.length > 0 && (
        <section aria-labelledby="recent-routes-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h2
                id="recent-routes-heading"
                className="font-display text-xl sm:text-2xl font-bold text-safar-navy"
              >
                {t.sections.recentTitle}
              </h2>
              <p className="text-sm text-safar-muted safar-muted-text mt-1">
                {t.sections.recentSubtitle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentSearches.slice(0, 3).map((item, index) => {
              const fromCity = STATION_MAP[item.fromCode]?.city ?? item.fromCode;
              const toCity = STATION_MAP[item.toCode]?.city ?? item.toCode;
              const paxTotal =
                item.passengers.adults + item.passengers.youth + item.passengers.seniors;
              return (
                <button
                  key={`${item.fromCode}-${item.toCode}-${index}`}
                  type="button"
                  onClick={() => onRunSearch(item)}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-safar-border bg-white p-4 text-left shadow-card hover:border-safar-navy/35 hover:shadow-elevated transition safar-card safar-touch"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-safar-cream text-safar-navy group-hover:bg-safar-terracotta-tint group-hover:text-safar-terracotta transition">
                      <History className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-base font-bold text-safar-navy truncate">
                        {fromCity} → {toCity}
                      </p>
                      <p className="text-xs text-safar-muted safar-muted-text mt-0.5 truncate">
                        {formatReadableDate(item.departureDate)} ·{' '}
                        {item.tripType === 'return' ? 'Return' : 'One-way'} · {paxTotal}{' '}
                        {paxTotal === 1 ? 'traveller' : 'travellers'}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-safar-muted group-hover:text-safar-terracotta group-hover:translate-x-0.5 transition shrink-0" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Popular Journeys */}
      <section aria-labelledby="popular-journeys-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2
              id="popular-journeys-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-safar-navy"
            >
              {t.sections.popularTitle}
            </h2>
            <p className="text-sm sm:text-base text-safar-muted safar-muted-text mt-1">
              {t.sections.popularSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_JOURNEYS.map((journey) => (
            <button
              key={journey.id}
              type="button"
              onClick={() => onSelectPopular(journey.fromCode, journey.toCode)}
              className="group flex flex-col overflow-hidden rounded-3xl border border-safar-border bg-white text-left shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition duration-200 safar-card"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-safar-surface">
                <img
                  src={journey.image}
                  alt={journey.title}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-safar-navy shadow-sm">
                  {journey.tag}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-lg font-bold text-safar-navy group-hover:text-safar-terracotta transition">
                    {journey.title}
                  </h3>
                  {!simpleMode && (
                    <p className="text-xs text-safar-muted mt-1.5 leading-relaxed">
                      {journey.subtitle}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3.5 border-t border-safar-border flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-safar-muted safar-muted-text font-medium">
                    <Clock className="w-3.5 h-3.5 text-safar-terracotta" />
                    {journey.duration} · {journey.trainsPerDay} daily
                  </span>
                  <span className="font-display font-bold text-safar-navy text-sm tabular-nums">
                    From ₹{journey.startingFare}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Why Book With SAFAR */}
      <section
        aria-labelledby="why-safar-heading"
        className="rounded-3xl border border-safar-border bg-white p-6 sm:p-10 shadow-card safar-card"
      >
        <div className="max-w-2xl mb-8">
          <h2
            id="why-safar-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-safar-navy"
          >
            {t.sections.whyTitle}
          </h2>
          <p className="text-sm sm:text-base text-safar-muted safar-muted-text mt-1.5">
            {t.sections.whySubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="space-y-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-safar-terracotta-tint text-safar-terracotta">
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-safar-navy">
                  {pillar.title}
                </h3>
                <p className="text-sm text-safar-muted safar-muted-text leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Travel Inspiration */}
      <section aria-labelledby="travel-inspiration-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-safar-terracotta mb-1">
              <Compass className="w-3.5 h-3.5" />
              Editorial Rail Guides
            </span>
            <h2
              id="travel-inspiration-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-safar-navy"
            >
              {t.sections.inspirationTitle}
            </h2>
            <p className="text-sm sm:text-base text-safar-muted safar-muted-text mt-1">
              {t.sections.inspirationSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TRAVEL_STORIES.map((story) => (
            <article
              key={story.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-safar-border bg-white shadow-card safar-card"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-safar-surface">
                <img
                  src={story.image}
                  alt={story.title}
                  width={800}
                  height={500}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-safar-terracotta mb-2">
                    <span>{story.corridor}</span>
                    <span className="text-safar-muted">{story.readTime}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-safar-navy">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-sm text-safar-muted safar-muted-text leading-relaxed">
                    {story.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPopular(story.fromCode, story.toCode)}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-safar-navy hover:text-safar-terracotta transition safar-touch"
                >
                  <TrainFront className="w-4 h-4" />
                  <span>Explore trains on this route</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Accessibility Highlights */}
      <section
        aria-labelledby="accessibility-highlights-heading"
        className="rounded-3xl bg-safar-navy text-white p-6 sm:p-10 shadow-elevated overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-safar-terracotta">
              <Accessibility className="w-4 h-4" />
              Accessibility-First Rail Booking
            </span>
            <h2
              id="accessibility-highlights-heading"
              className="font-display text-2xl sm:text-3xl font-bold leading-tight"
            >
              {t.sections.accessibilityTitle}
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
              {t.sections.accessibilitySubtitle} Whether booking for grandparents in{' '}
              <strong className="text-white">Simple Mode</strong> or checking what{' '}
              <strong className="text-white">WL</strong> and{' '}
              <strong className="text-white">RAC</strong> mean before you pay, SAFAR keeps every
              decision calm and unmistakable.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onToggleSimpleMode}
                className="inline-flex items-center gap-2 rounded-xl bg-safar-terracotta px-5 py-3 text-sm font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
              >
                <Accessibility className="w-4 h-4" />
                <span>{simpleMode ? 'Simple Mode is On' : 'Try Simple Mode Now'}</span>
              </button>

              <button
                type="button"
                onClick={() => onExplainTicket('WL')}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition safar-touch"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Open Explain My Ticket</span>
              </button>

              <button
                type="button"
                onClick={onOpenHelp}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-medium text-white/90 hover:text-white hover:border-white/40 transition safar-touch"
              >
                <span>Payment Safety Guide</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {[
              {
                badge: 'WL · RAC · SL · 3A · 2A',
                title: 'Plain-language ticket explanations',
                detail: 'Instant boarding rules, berth layout diagrams & bedding clarity.',
                onClick: () => onExplainTicket('3A'),
              },
              {
                badge: '3-State Protection',
                title: 'Zero duplicate-payment stress',
                detail: 'Clear separation of Successful, Pending & Failed bank states.',
                onClick: onOpenHelp,
              },
            ].map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="rounded-2xl border border-white/15 bg-white/10 p-4 text-left hover:bg-white/15 transition safar-touch"
              >
                <span className="inline-block rounded-full bg-safar-terracotta/20 text-safar-terracotta px-2.5 py-0.5 text-[11px] font-bold mb-1.5">
                  {card.badge}
                </span>
                <p className="font-display font-bold text-base text-white">{card.title}</p>
                <p className="text-xs text-white/75 mt-1">{card.detail}</p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

