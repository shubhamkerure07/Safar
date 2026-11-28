import React from 'react';
import { CheckCircle2, Clock, ShieldCheck, TrainFront, X } from 'lucide-react';
import { STATION_MAP } from '../../data/mockRailwayData';
import { TrainClassOption, TrainService } from '../../types/railway';

interface CompareTrainsModalProps {
  isOpen: boolean;
  trains: TrainService[];
  onRemoveTrain: (id: string) => void;
  onSelectTrain: (train: TrainService, cls: TrainClassOption) => void;
  onClose: () => void;
}

export const CompareTrainsModal: React.FC<CompareTrainsModalProps> = ({
  isOpen,
  trains,
  onRemoveTrain,
  onSelectTrain,
  onClose,
}) => {
  if (!isOpen || trains.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-safar-navy-deep/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-trains-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-4xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-safar-border shadow-panel p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-safar-border">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-safar-navy text-white">
              <TrainFront className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-safar-terracotta">
                Side-by-Side Comparison
              </p>
              <h2
                id="compare-trains-title"
                className="font-display text-xl font-bold text-safar-navy"
              >
                Compare Selected Trains ({trains.length})
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="rounded-full p-2 text-safar-muted hover:bg-safar-surface hover:text-safar-navy transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {trains.map((train) => {
            const lowestClass = [...train.classes].sort((a, b) => a.fare - b.fare)[0];
            const bestAvailable =
              train.classes.find((c) => c.availabilityKind === 'available') ?? lowestClass;
            const fromCity = STATION_MAP[train.fromCode]?.city ?? train.fromCode;
            const toCity = STATION_MAP[train.toCode]?.city ?? train.toCode;

            return (
              <div
                key={train.id}
                className="flex flex-col justify-between rounded-2xl border border-safar-border bg-safar-cream/60 p-4 space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-safar-terracotta">
                        #{train.number} · {train.category}
                      </span>
                      <h3 className="font-display text-base font-bold text-safar-navy mt-0.5">
                        {train.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveTrain(train.id)}
                      aria-label={`Remove ${train.name} from comparison`}
                      className="rounded-full p-1 text-safar-muted hover:bg-white hover:text-safar-navy"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 rounded-xl bg-white border border-safar-border p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base tabular-nums text-safar-navy">
                        {train.departureTime}
                      </span>
                      <span className="text-safar-muted inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-safar-terracotta" />
                        {train.durationLabel}
                      </span>
                      <span className="font-bold text-base tabular-nums text-safar-navy">
                        {train.arrivalTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-safar-muted">
                      <span>{fromCity}</span>
                      <span>{train.stopsCount} stops</span>
                      <span>{toCity}</span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-safar-muted">Starting fare</span>
                      <span className="font-bold text-safar-navy tabular-nums">
                        ₹{lowestClass.fare}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-safar-muted">Punctuality</span>
                      <span className="font-semibold text-emerald-700 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {train.punctualityPercent}% on-time
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-safar-muted">Classes</span>
                      <span className="font-semibold text-safar-navy">
                        {train.classes.map((c) => c.code).join(' · ')}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-safar-border space-y-1">
                    {train.accessibilityFeatures.slice(0, 2).map((feat) => (
                      <p
                        key={feat}
                        className="flex items-center gap-1.5 text-[11px] text-safar-ink"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-safar-terracotta shrink-0" />
                        <span>{feat}</span>
                      </p>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectTrain(train, bestAvailable);
                  }}
                  className="w-full rounded-xl bg-safar-navy py-2.5 text-xs font-semibold text-white hover:bg-safar-navy-soft transition safar-touch"
                >
                  Select {bestAvailable.code} · ₹{bestAvailable.fare}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
