import { lazy, Suspense, useMemo, useState } from 'react';
import {
  DEFAULT_RECENT_SEARCHES,
  getOffsetIsoDate,
  INITIAL_BOOKINGS,
} from './data/mockRailwayData';
import {
  AppView,
  BookingRecord,
  BookingScreenStep,
  Language,
  PassengerCount,
  PassengerDetail,
  PaymentMethod,
  PaymentSimulationOutcome,
  SearchQuery,
  TrainClassOption,
  TrainService,
  UserProfile,
} from './types/railway';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HeroSearchSection } from './components/home/HeroSearchSection';
import { HomepageSections } from './components/home/HomepageSections';
import { SearchResultsPage } from './components/search/SearchResultsPage';
import { BookingStepper } from './components/booking/BookingStepper';
import { TrainClassSelection } from './components/booking/TrainClassSelection';
import { PassengerDetails } from './components/booking/PassengerDetails';
import { PaymentSelection } from './components/booking/PaymentSelection';
import { WaitlistState } from './components/booking/WaitlistState';
import { PaymentRecovery } from './components/booking/PaymentRecovery';
import { DigitalTicket } from './components/booking/DigitalTicket';
import { JourneyAssistance } from './components/booking/JourneyAssistance';
import { MyBookingsPage } from './components/pages/MyBookingsPage';
import { HelpCenterPage } from './components/pages/HelpCenterPage';
import { ExplainTicketDrawer } from './components/common/ExplainTicketDrawer';
import { SignInModal } from './components/common/SignInModal';

const TrackTrainPage = lazy(() =>
  import('./components/track/TrackTrainPage').then((mod) => ({
    default: mod.TrackTrainPage,
  }))
);

function buildInitialPassengers(
  counts: PassengerCount,
  user: UserProfile | null
): PassengerDetail[] {
  const list: PassengerDetail[] = [];
  let idx = 0;

  const pushGroup = (n: number, category: PassengerDetail['category']) => {
    for (let i = 0; i < n; i++) {
      const isFirstAdult = idx === 0 && user !== null;
      list.push({
        id: `pax-${idx + 1}`,
        category,
        fullName: isFirstAdult ? user.name : '',
        age: isFirstAdult ? '31' : '',
        gender: 'Female',
        berthPreference: category === 'Senior' ? 'Lower' : 'No preference',
        needsAssistance: category === 'Senior',
      });
      idx += 1;
    }
  };

  pushGroup(counts.adults, 'Adult');
  pushGroup(counts.youth, 'Youth');
  pushGroup(counts.seniors, 'Senior');

  return list.length > 0
    ? list
    : [
        {
          id: 'pax-1',
          category: 'Adult',
          fullName: '',
          age: '',
          gender: 'Female',
          berthPreference: 'No preference',
          needsAssistance: false,
        },
      ];
}

function generatePnr(): string {
  const part1 = Math.floor(400 + Math.random() * 580);
  const part2 = Math.floor(1000000 + Math.random() * 8999999);
  return `${part1}-${part2}`;
}

export function App() {
  const [view, setView] = useState<AppView>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [simpleMode, setSimpleMode] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);

  // Explain My Ticket drawer state
  const [explainOpen, setExplainOpen] = useState(false);
  const [explainCode, setExplainCode] = useState('WL');

  // Track Your Train target state
  const [trackTarget, setTrackTarget] = useState<{
    trainNumber: string;
    journeyDate?: string;
  }>({ trainNumber: '12007' });

  // Search state
  const [searchQuery, setSearchQuery] = useState<SearchQuery>({
    tripType: 'one-way',
    fromCode: 'SBC',
    toCode: 'MYS',
    departureDate: getOffsetIsoDate(2),
    returnDate: getOffsetIsoDate(5),
    passengers: { adults: 1, youth: 0, seniors: 0 },
  });
  const [recentSearches, setRecentSearches] =
    useState<SearchQuery[]>(DEFAULT_RECENT_SEARCHES);

  // Active booking draft state
  const [bookingStep, setBookingStep] = useState<BookingScreenStep>('train-class');
  const [selectedTrain, setSelectedTrain] = useState<TrainService | null>(null);
  const [selectedClass, setSelectedClass] = useState<TrainClassOption | null>(null);
  const [returnTrain, setReturnTrain] = useState<TrainService | undefined>(undefined);
  const [returnClass, setReturnClass] = useState<TrainClassOption | undefined>(undefined);
  const [passengers, setPassengers] = useState<PassengerDetail[]>(() =>
    buildInitialPassengers({ adults: 1, youth: 0, seniors: 0 }, null)
  );
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');

  // Bookings repository & currently viewed booking record (Screens D, E, F, G)
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [activeBookingId, setActiveBookingId] = useState<string>(INITIAL_BOOKINGS[0].id);

  const activeBooking = useMemo(
    () => bookings.find((b) => b.id === activeBookingId) ?? bookings[0],
    [bookings, activeBookingId]
  );

  const alertCount = useMemo(
    () =>
      bookings.filter(
        (b) => b.paymentStatus === 'pending' || b.paymentStatus === 'failed'
      ).length,
    [bookings]
  );

  const openExplain = (code: string) => {
    setExplainCode(code);
    setExplainOpen(true);
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

  const openTrackTrain = (trainNumber = '12007', journeyDate?: string) => {
    setTrackTarget({ trainNumber, journeyDate });
    setView('track');
    scrollToTop();
  };

  const handleRunSearch = (nextQuery: SearchQuery) => {
    setSearchQuery(nextQuery);
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) =>
          !(
            item.fromCode === nextQuery.fromCode &&
            item.toCode === nextQuery.toCode &&
            item.tripType === nextQuery.tripType
          )
      );
      return [nextQuery, ...filtered].slice(0, 3);
    });
    setView('results');
    scrollToTop();
  };

  const handleSelectPopularRoute = (fromCode: string, toCode: string) => {
    const next: SearchQuery = {
      ...searchQuery,
      tripType: 'one-way',
      fromCode,
      toCode,
    };
    handleRunSearch(next);
  };

  const handleStartBooking = (
    train: TrainService,
    cls: TrainClassOption,
    retTrain?: TrainService,
    retCls?: TrainClassOption
  ) => {
    setSelectedTrain(train);
    setSelectedClass(cls);
    setReturnTrain(retTrain);
    setReturnClass(retCls);
    setPassengers(buildInitialPassengers(searchQuery.passengers, user));
    if (user) {
      setContactEmail(user.email);
      setContactPhone(user.phone);
    }
    setBookingStep('train-class');
    setView('booking');
    scrollToTop();
  };

  const computeTotalFare = () => {
    if (!selectedClass) return 0;
    const count = passengers.length;
    const out = selectedClass.fare * count;
    const ret = returnClass ? returnClass.fare * count : 0;
    return out + ret + 20;
  };

  const createBookingRecord = (
    outcome: PaymentSimulationOutcome | 'force_waitlist'
  ): BookingRecord | null => {
    if (!selectedTrain || !selectedClass) return null;

    const pnr = generatePnr();
    const id = `bk-${Date.now()}`;
    const totalFare = computeTotalFare();
    const coachNumber = `${selectedClass.coachPrefix}${Math.min(
      4,
      selectedTrain.recommendedCoachIndex + 1
    )}`;

    const assignBerth = (pref: string, index: number) => {
      const seatNum = 18 + index * 3;
      if (selectedClass.code === 'CC' || selectedClass.code === 'EC') {
        return `Seat ${seatNum} (${pref === 'Window' ? 'Window' : 'Aisle'})`;
      }
      return `Berth ${seatNum} (${pref === 'No preference' ? 'Lower' : pref})`;
    };

    const isWaitlist =
      outcome === 'force_waitlist' ||
      (outcome === 'success' && selectedClass.availabilityKind === 'waitlist');

    if (outcome === 'failed') {
      return {
        id,
        pnr,
        createdAt: 'Just now',
        train: selectedTrain,
        selectedClass,
        returnTrain,
        returnClass,
        searchQuery,
        passengers,
        contactEmail,
        contactPhone,
        totalFare,
        paymentMethod,
        paymentStatus: 'failed',
        ticketState: 'payment_failed',
        coachNumber: 'Seat Reserved (10m hold)',
        berthAssignments: passengers.map(() => 'Retry to Issue'),
        platformNumber: selectedTrain.stops[0]?.platform
          ? `Platform ${selectedTrain.stops[0].platform}`
          : 'Platform 3',
        transactionRef: `SAF-TXN-${Math.floor(100000 + Math.random() * 899999)}`,
        failureReason:
          'Your bank or UPI gateway timed out before capturing funds. Zero money was deducted from your account.',
      };
    }

    if (outcome === 'pending') {
      return {
        id,
        pnr,
        createdAt: 'Just now',
        train: selectedTrain,
        selectedClass,
        returnTrain,
        returnClass,
        searchQuery,
        passengers,
        contactEmail,
        contactPhone,
        totalFare,
        paymentMethod,
        paymentStatus: 'pending',
        ticketState: 'pending_payment',
        coachNumber: 'Held for 10m',
        berthAssignments: passengers.map(() => 'Pending Bank'),
        platformNumber: 'Platform 3',
        transactionRef: `SAF-TXN-${Math.floor(100000 + Math.random() * 899999)}`,
      };
    }

    if (isWaitlist) {
      const baseWl = selectedClass.waitlistPosition ?? 8;
      return {
        id,
        pnr,
        createdAt: 'Just now',
        train: selectedTrain,
        selectedClass: {
          ...selectedClass,
          availabilityKind: 'waitlist',
          waitlistPosition: baseWl,
        },
        returnTrain,
        returnClass,
        searchQuery,
        passengers,
        contactEmail,
        contactPhone,
        totalFare,
        paymentMethod,
        paymentStatus: 'successful',
        ticketState: 'waitlist',
        coachNumber: 'Waitlist Queue',
        berthAssignments: passengers.map((_, idx) => `WL ${baseWl + idx}`),
        platformNumber: 'Platform 3 (Tentative)',
        transactionRef: `SAF-TXN-${Math.floor(100000 + Math.random() * 899999)}`,
      };
    }

    const isRac = selectedClass.availabilityKind === 'rac';
    return {
      id,
      pnr,
      createdAt: 'Just now',
      train: selectedTrain,
      selectedClass,
      returnTrain,
      returnClass,
      searchQuery,
      passengers,
      contactEmail,
      contactPhone,
      totalFare,
      paymentMethod,
      paymentStatus: 'successful',
      ticketState: isRac ? 'rac' : 'confirmed',
      coachNumber,
      berthAssignments: passengers.map((p, idx) =>
        isRac ? `RAC ${4 + idx} (Side Lower)` : assignBerth(p.berthPreference, idx)
      ),
      platformNumber: selectedTrain.stops[0]?.platform
        ? `Platform ${selectedTrain.stops[0].platform}`
        : 'Platform 3',
      transactionRef: `SAF-TXN-${Math.floor(100000 + Math.random() * 899999)}`,
    };
  };

  const handlePaymentSubmit = (outcome: PaymentSimulationOutcome | 'force_waitlist') => {
    const newRecord = createBookingRecord(outcome);
    if (!newRecord) return;
    setBookings((prev) => [newRecord, ...prev]);
    setActiveBookingId(newRecord.id);

    if (newRecord.paymentStatus === 'failed' || newRecord.paymentStatus === 'pending') {
      setBookingStep('payment-recovery');
    } else if (newRecord.ticketState === 'waitlist') {
      setBookingStep('waitlist');
    } else {
      setBookingStep('ticket');
    }
    scrollToTop();
  };

  const handleRetryRecoverySuccess = (method: PaymentMethod) => {
    setBookings((prev) =>
      prev.map((item) => {
        if (item.id !== activeBookingId) return item;
        const coachNumber = `${item.selectedClass.coachPrefix}2`;
        return {
          ...item,
          paymentMethod: method,
          paymentStatus: 'successful',
          ticketState: 'confirmed',
          coachNumber,
          berthAssignments: item.passengers.map((p, idx) =>
            item.selectedClass.code === 'CC' || item.selectedClass.code === 'EC'
              ? `Seat ${22 + idx} (Window)`
              : `Berth ${24 + idx * 2} (${
                  p.berthPreference === 'No preference' ? 'Lower' : p.berthPreference
                })`
          ),
          failureReason: undefined,
        };
      })
    );
    setBookingStep('ticket');
    scrollToTop();
  };

  const handleSwitchWaitlistToConfirmed = (
    newTrain: TrainService,
    newClass: TrainClassOption
  ) => {
    setBookings((prev) =>
      prev.map((item) => {
        if (item.id !== activeBookingId) return item;
        const nextFare = newClass.fare * item.passengers.length + 20;
        const isRac = newClass.availabilityKind === 'rac';
        return {
          ...item,
          train: newTrain,
          selectedClass: newClass,
          totalFare: nextFare,
          paymentStatus: 'successful',
          ticketState: isRac ? 'rac' : 'confirmed',
          coachNumber: `${newClass.coachPrefix}2`,
          berthAssignments: item.passengers.map((p, idx) =>
            isRac
              ? `RAC ${3 + idx} (Side Lower)`
              : `Berth ${20 + idx} (${
                  p.berthPreference === 'No preference' ? 'Lower' : p.berthPreference
                })`
          ),
          platformNumber: `Platform ${newTrain.stops[0]?.platform ?? '3'}`,
        };
      })
    );
    setBookingStep('ticket');
    scrollToTop();
  };

  const handleOpenExistingBooking = (
    booking: BookingRecord,
    target: 'ticket' | 'assistance' | 'waitlist' | 'payment-recovery'
  ) => {
    setActiveBookingId(booking.id);
    setSelectedTrain(booking.train);
    setSelectedClass(booking.selectedClass);
    setBookingStep(target);
    setView('booking');
    scrollToTop();
  };

  return (
    <div
      className={`min-h-screen flex flex-col ${
        simpleMode ? 'simple-mode bg-white text-[#0E1D29]' : 'bg-safar-cream text-safar-ink'
      }`}
    >
      <Header
        currentView={view}
        onNavigate={(nextView) => {
          setView(nextView);
          scrollToTop();
        }}
        language={language}
        onToggleLanguage={setLanguage}
        simpleMode={simpleMode}
        onToggleSimpleMode={() => setSimpleMode((prev) => !prev)}
        user={user}
        onOpenSignIn={() => setSignInOpen(true)}
        onSignOut={() => setUser(null)}
        bookingsCount={bookings.length}
        alertCount={alertCount}
      />

      <main className="flex-1">
        {view === 'home' && (
          <>
            <HeroSearchSection
              query={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleRunSearch}
              onOpenTrackTrain={openTrackTrain}
              language={language}
              simpleMode={simpleMode}
            />
            <HomepageSections
              language={language}
              simpleMode={simpleMode}
              recentSearches={recentSearches}
              onRunSearch={handleRunSearch}
              onSelectPopular={handleSelectPopularRoute}
              onToggleSimpleMode={() => setSimpleMode((prev) => !prev)}
              onExplainTicket={openExplain}
              onOpenHelp={() => {
                setView('help');
                scrollToTop();
              }}
              onOpenTrackTrain={openTrackTrain}
            />
          </>
        )}

        {view === 'results' && (
          <SearchResultsPage
            query={searchQuery}
            onUpdateQuery={setSearchQuery}
            onRunSearch={handleRunSearch}
            onSelectTrainClass={handleStartBooking}
            onExplainCode={openExplain}
            language={language}
            simpleMode={simpleMode}
          />
        )}

        {view === 'booking' && (
          <div>
            <BookingStepper
              currentStep={bookingStep}
              onBackToResults={() => setView('results')}
              onJumpStep={(step) => setBookingStep(step)}
              onExplainTicket={openExplain}
            />

            {bookingStep === 'train-class' && selectedTrain && selectedClass && (
              <TrainClassSelection
                train={selectedTrain}
                selectedClass={selectedClass}
                returnTrain={returnTrain}
                returnClass={returnClass}
                searchQuery={searchQuery}
                onChangeClass={setSelectedClass}
                onContinue={() => {
                  setBookingStep('passengers');
                  scrollToTop();
                }}
                onExplainCode={openExplain}
                simpleMode={simpleMode}
              />
            )}

            {bookingStep === 'passengers' && selectedTrain && selectedClass && (
              <PassengerDetails
                train={selectedTrain}
                selectedClass={selectedClass}
                passengers={passengers}
                contactEmail={contactEmail}
                contactPhone={contactPhone}
                onUpdatePassengers={setPassengers}
                onUpdateContact={(email, phone) => {
                  setContactEmail(email);
                  setContactPhone(phone);
                }}
                onBack={() => {
                  setBookingStep('train-class');
                  scrollToTop();
                }}
                onContinue={() => {
                  setBookingStep('payment');
                  scrollToTop();
                }}
                simpleMode={simpleMode}
              />
            )}

            {bookingStep === 'payment' && selectedTrain && selectedClass && (
              <PaymentSelection
                train={selectedTrain}
                selectedClass={selectedClass}
                returnTrain={returnTrain}
                returnClass={returnClass}
                searchQuery={searchQuery}
                totalFare={computeTotalFare()}
                selectedMethod={paymentMethod}
                onSelectMethod={setPaymentMethod}
                onBack={() => {
                  setBookingStep('passengers');
                  scrollToTop();
                }}
                onSubmitPayment={handlePaymentSubmit}
                simpleMode={simpleMode}
              />
            )}

            {bookingStep === 'waitlist' && activeBooking && (
              <WaitlistState
                booking={activeBooking}
                onExplainTicket={openExplain}
                onSwitchToAlternative={handleSwitchWaitlistToConfirmed}
                onKeepWaitlistAndViewBookings={() => {
                  setView('bookings');
                  scrollToTop();
                }}
                simpleMode={simpleMode}
              />
            )}

            {bookingStep === 'payment-recovery' && activeBooking && (
              <PaymentRecovery
                booking={activeBooking}
                onRetrySuccess={handleRetryRecoverySuccess}
                onViewBookings={() => {
                  setView('bookings');
                  scrollToTop();
                }}
                simpleMode={simpleMode}
              />
            )}

            {bookingStep === 'ticket' && activeBooking && (
              <DigitalTicket
                booking={activeBooking}
                onOpenAssistance={() => {
                  setBookingStep('assistance');
                  scrollToTop();
                }}
                onTrackLive={openTrackTrain}
                onExplainCode={openExplain}
                onViewBookings={() => {
                  setView('bookings');
                  scrollToTop();
                }}
                simpleMode={simpleMode}
              />
            )}

            {bookingStep === 'assistance' && activeBooking && (
              <JourneyAssistance
                booking={activeBooking}
                onBackToTicket={() => {
                  setBookingStep('ticket');
                  scrollToTop();
                }}
                onTrackLive={openTrackTrain}
                onExplainCode={openExplain}
                simpleMode={simpleMode}
              />
            )}
          </div>
        )}

        {view === 'bookings' && (
          <MyBookingsPage
            bookings={bookings}
            onOpenBookingScreen={handleOpenExistingBooking}
            onStartNewSearch={() => {
              setView('home');
              scrollToTop();
            }}
            onExplainCode={openExplain}
            simpleMode={simpleMode}
          />
        )}

        {view === 'help' && (
          <HelpCenterPage
            onExplainCode={openExplain}
            simpleMode={simpleMode}
            onToggleSimpleMode={() => setSimpleMode((prev) => !prev)}
          />
        )}

        {view === 'track' && (
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm font-semibold text-safar-navy">
                Loading Track Your Train &amp; Live Map...
              </div>
            }
          >
            <TrackTrainPage
              initialTrainNumber={trackTarget.trainNumber}
              initialJourneyDate={trackTarget.journeyDate}
              simpleMode={simpleMode}
            />
          </Suspense>
        )}
      </main>

      <Footer
        onNavigate={(nextView) => {
          setView(nextView);
          scrollToTop();
        }}
        onExplainCode={openExplain}
        onSelectRoute={handleSelectPopularRoute}
        simpleMode={simpleMode}
        onToggleSimpleMode={() => setSimpleMode((prev) => !prev)}
      />

      <ExplainTicketDrawer
        isOpen={explainOpen}
        activeCode={explainCode}
        onSelectCode={setExplainCode}
        onClose={() => setExplainOpen(false)}
        simpleMode={simpleMode}
      />

      <SignInModal
        isOpen={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSignIn={(profile) => {
          setUser(profile);
          setContactEmail(profile.email);
          setContactPhone(profile.phone);
        }}
      />
    </div>
  );
}

export default App;
