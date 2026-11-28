import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { COPY } from '../../data/i18n';
import { Language, SearchQuery } from '../../types/railway';
import { SearchWidget } from './SearchWidget';

interface HeroSearchSectionProps {
  query: SearchQuery;
  onChange: (next: SearchQuery) => void;
  onSubmit: (query: SearchQuery) => void;
  language: Language;
  simpleMode: boolean;
}

export const HeroSearchSection: React.FC<HeroSearchSectionProps> = ({
  query,
  onChange,
  onSubmit,
  language,
  simpleMode,
}) => {
  const t = COPY[language];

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

      {/* Prominent Rail Europe-style Overlapping Search Panel */}
      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24">
        <SearchWidget
          query={query}
          onChange={onChange}
          onSubmit={onSubmit}
          language={language}
          simpleMode={simpleMode}
        />
        <p className="mt-2.5 text-right text-[11px] text-safar-muted safar-muted-text pr-1">
          {t.hero.disclaimer}
        </p>
      </div>
    </section>
  );
};
