import React, { useState } from 'react';
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  BerthPreference,
  PassengerDetail,
  TrainClassOption,
  TrainService,
} from '../../types/railway';

interface PassengerDetailsProps {
  train: TrainService;
  selectedClass: TrainClassOption;
  passengers: PassengerDetail[];
  contactEmail: string;
  contactPhone: string;
  onUpdatePassengers: (next: PassengerDetail[]) => void;
  onUpdateContact: (email: string, phone: string) => void;
  onBack: () => void;
  onContinue: () => void;
  simpleMode: boolean;
}

const BERTH_OPTIONS: BerthPreference[] = [
  'No preference',
  'Lower',
  'Middle',
  'Upper',
  'Side Lower',
  'Window',
];

export const PassengerDetails: React.FC<PassengerDetailsProps> = ({
  train,
  selectedClass,
  passengers,
  contactEmail,
  contactPhone,
  onUpdatePassengers,
  onUpdateContact,
  onBack,
  onContinue,
  simpleMode,
}) => {
  const [errorMsg, setErrorMsg] = useState('');

  const updateField = <K extends keyof PassengerDetail>(
    index: number,
    key: K,
    value: PassengerDetail[K]
  ) => {
    const copy = [...passengers];
    copy[index] = { ...copy[index], [key]: value };
    onUpdatePassengers(copy);
  };

  const handleAutoFill = () => {
    const sampleNames = ['Ananya Sharma', 'Rohan Kulkarni', 'Meera Kulkarni', 'Arjun Rao'];
    const filled = passengers.map((pax, idx) => ({
      ...pax,
      fullName: pax.fullName.trim() || sampleNames[idx % sampleNames.length],
      age: pax.age.trim() || (pax.category === 'Senior' ? '66' : pax.category === 'Youth' ? '9' : '32'),
      berthPreference:
        pax.category === 'Senior'
          ? ('Lower' as BerthPreference)
          : selectedClass.code === 'CC' || selectedClass.code === 'EC'
          ? ('Window' as BerthPreference)
          : ('Lower' as BerthPreference),
    }));
    onUpdatePassengers(filled);
    if (!contactEmail.trim()) {
      onUpdateContact('ananya.sharma@example.in', contactPhone.trim() || '+91 98450 11223');
    } else if (!contactPhone.trim()) {
      onUpdateContact(contactEmail, '+91 98450 11223');
    }
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const invalidPax = passengers.find(
      (p) => !p.fullName.trim() || !p.age.trim() || Number(p.age) <= 0
    );
    if (invalidPax) {
      setErrorMsg('Please enter the full name and valid age for every traveller.');
      return;
    }
    if (!contactEmail.trim() || !contactPhone.trim()) {
      setErrorMsg('Please enter a contact email and mobile number for ticket delivery.');
      return;
    }
    setErrorMsg('');
    onContinue();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="rounded-full bg-safar-terracotta-tint px-3 py-1 text-xs font-bold text-safar-terracotta">
            Screen B · Traveller Details
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-safar-navy mt-2">
            Who is travelling?
          </h1>
          <p className="text-sm text-safar-muted safar-muted-text mt-1">
            #{train.number} {train.name} · {selectedClass.code} ({passengers.length}{' '}
            {passengers.length === 1 ? 'traveller' : 'travellers'})
          </p>
        </div>

        <button
          type="button"
          onClick={handleAutoFill}
          data-testid="autofill-passengers-btn"
          className="inline-flex items-center gap-2 rounded-xl border border-safar-border bg-white px-4 py-2.5 text-xs font-semibold text-safar-navy hover:border-safar-terracotta transition safar-touch"
        >
          <Sparkles className="w-4 h-4 text-safar-terracotta" />
          <span>Quick-fill sample traveller</span>
        </button>
      </div>

      {/* Traveller Cards */}
      <div className="space-y-4">
        {passengers.map((pax, index) => (
          <div
            key={pax.id}
            className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card safar-card space-y-4"
          >
            <div className="flex items-center justify-between border-b border-safar-border pb-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-safar-navy text-xs font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-safar-navy">
                    Traveller {index + 1} · {pax.category}
                  </h2>
                  {pax.category === 'Senior' && (
                    <p className="text-[11px] font-medium text-emerald-700">
                      Automatic Lower-berth priority applied
                    </p>
                  )}
                </div>
              </div>
              <UserCheck className="w-4 h-4 text-safar-muted" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-6">
                <label className="block text-xs font-semibold text-safar-navy mb-1.5">
                  Full name (as on photo ID)
                </label>
                <input
                  type="text"
                  required
                  value={pax.fullName}
                  onChange={(e) => updateField(index, 'fullName', e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  data-testid={`passenger-name-${index}`}
                  className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3.5 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-safar-navy mb-1.5">
                  Age
                </label>
                <input
                  type="number"
                  min={1}
                  max={110}
                  required
                  value={pax.age}
                  onChange={(e) => updateField(index, 'age', e.target.value)}
                  placeholder="32"
                  data-testid={`passenger-age-${index}`}
                  className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3.5 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-safar-navy mb-1.5">
                  Gender
                </label>
                <select
                  value={pax.gender}
                  onChange={(e) =>
                    updateField(index, 'gender', e.target.value as PassengerDetail['gender'])
                  }
                  className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-safar-navy mb-1.5">
                  Seat / Berth Preference
                </label>
                <select
                  value={pax.berthPreference}
                  onChange={(e) =>
                    updateField(
                      index,
                      'berthPreference',
                      e.target.value as BerthPreference
                    )
                  }
                  className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
                >
                  {BERTH_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-3 rounded-xl border border-safar-border bg-safar-cream/60 px-4 py-3 cursor-pointer hover:bg-safar-cream transition safar-touch">
                <input
                  type="checkbox"
                  checked={pax.needsAssistance}
                  onChange={(e) => updateField(index, 'needsAssistance', e.target.checked)}
                  className="h-4 w-4 accent-safar-terracotta rounded"
                />
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-safar-navy">
                  <Accessibility className="w-4 h-4 text-safar-terracotta shrink-0" />
                  Request wheelchair / platform buggy assistance
                </span>
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Contact Information */}
      <div className="rounded-3xl border border-safar-border bg-white p-5 sm:p-6 shadow-card safar-card space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-safar-navy">
            Where should we send your digital ticket?
          </h2>
          {!simpleMode && (
            <p className="text-xs text-safar-muted mt-0.5">
              PNR updates, chart alerts, and platform numbers are sent here.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-safar-navy mb-1.5">
              Email address
            </label>
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => onUpdateContact(e.target.value, contactPhone)}
              placeholder="you@example.com"
              data-testid="contact-email-input"
              className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3.5 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-safar-navy mb-1.5">
              Mobile number (SMS & WhatsApp alerts)
            </label>
            <input
              type="tel"
              required
              value={contactPhone}
              onChange={(e) => onUpdateContact(contactEmail, e.target.value)}
              placeholder="+91 98450 11223"
              data-testid="contact-phone-input"
              className="w-full rounded-xl border border-safar-border bg-safar-cream/60 px-3.5 py-2.5 text-sm text-safar-ink focus:bg-white focus:border-safar-navy focus:outline-none safar-touch"
            />
          </div>
        </div>
      </div>

      {errorMsg && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-safar-border bg-white px-5 py-3.5 text-sm font-semibold text-safar-navy hover:bg-safar-cream transition safar-touch"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to coach class</span>
        </button>

        <button
          type="submit"
          data-testid="continue-to-payment-btn"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-safar-terracotta px-7 py-3.5 text-base font-bold text-white hover:bg-safar-terracotta-dark transition safar-touch"
        >
          <span>Continue to payment</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
};
