import { Language } from '../types/railway';

export interface CopyDictionary {
  tagline: string;
  nav: {
    trains: string;
    track: string;
    bookings: string;
    help: string;
    simpleMode: string;
    simpleModeActive: string;
    signIn: string;
    signedInAs: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    supporting: string;
    simpleSupporting: string;
    disclaimer: string;
  };
  search: {
    oneWay: string;
    returnTrip: string;
    from: string;
    to: string;
    swapLabel: string;
    departure: string;
    returnDate: string;
    passengers: string;
    cta: string;
    simpleCta: string;
    adults: string;
    youth: string;
    seniors: string;
    done: string;
  };
  sections: {
    popularTitle: string;
    popularSubtitle: string;
    recentTitle: string;
    recentSubtitle: string;
    inspirationTitle: string;
    inspirationSubtitle: string;
    whyTitle: string;
    whySubtitle: string;
    accessibilityTitle: string;
    accessibilitySubtitle: string;
  };
  accessibility: {
    explainTicketBtn: string;
    simpleModeLabel: string;
    paymentSafetyTitle: string;
  };
}

export const COPY: Record<Language, CopyDictionary> = {
  en: {
    tagline: 'Train travel, made simple.',
    nav: {
      trains: 'Trains',
      track: 'Track Train',
      bookings: 'My bookings',
      help: 'Help',
      simpleMode: 'Simple Mode',
      simpleModeActive: 'Simple Mode On',
      signIn: 'Sign in',
      signedInAs: 'Account',
    },
    hero: {
      eyebrow: 'Indian Rail Booking · Calm & Clear',
      headline: 'Every journey begins with confidence.',
      supporting:
        'Discover trains, compare options and book your next journey without confusion.',
      simpleSupporting:
        'Large text, clear prices, and simple booking steps for every Indian rail journey.',
      disclaimer: 'Interactive prototype with simulated routes and payments.',
    },
    search: {
      oneWay: 'One-way',
      returnTrip: 'Return',
      from: 'From station',
      to: 'To station',
      swapLabel: 'Swap departure and destination stations',
      departure: 'Departure date',
      returnDate: 'Return date',
      passengers: 'Passengers',
      cta: 'Search trains',
      simpleCta: 'Find My Trains',
      adults: 'Adults (12–59)',
      youth: 'Youth (5–11)',
      seniors: 'Seniors (60+)',
      done: 'Done',
    },
    sections: {
      popularTitle: 'Popular journeys across India',
      popularSubtitle:
        'Thoughtfully curated corridors connecting major hubs with scenic regional rail.',
      recentTitle: 'Recently searched routes',
      recentSubtitle: 'Pick up right where you left off with a single tap.',
      inspirationTitle: 'Travel inspiration by rail',
      inspirationSubtitle:
        'Slow down and watch India unfold — misty viaducts, coastal lagoons, and heritage stations.',
      whyTitle: 'Why book with SAFAR',
      whySubtitle:
        'Designed to replace frantic forms with clarity, transparency, and reassurance at every step.',
      accessibilityTitle: 'Built for clarity, confidence & every traveller',
      accessibilitySubtitle:
        'Accessibility is woven directly into SAFAR — never hidden away in settings.',
    },
    accessibility: {
      explainTicketBtn: 'Explain My Ticket',
      simpleModeLabel: 'Simple Mode',
      paymentSafetyTitle: 'Payment Safety Guarantee',
    },
  },
  hi: {
    tagline: 'रेल यात्रा, अब बिल्कुल आसान।',
    nav: {
      trains: 'ट्रेनें',
      track: 'ट्रेन ट्रैक करें',
      bookings: 'मेरी बुकिंग',
      help: 'सहायता',
      simpleMode: 'सरल मोड',
      simpleModeActive: 'सरल मोड चालू',
      signIn: 'साइन इन',
      signedInAs: 'खाता',
    },
    hero: {
      eyebrow: 'भारतीय रेल बुकिंग · स्पष्ट और सरल',
      headline: 'हर यात्रा भरोसे के साथ शुरू होती है।',
      supporting:
        'बिना किसी उलझन के ट्रेन खोजें, विकल्पों की तुलना करें और आसानी से टिकट बुक करें।',
      simpleSupporting:
        'बड़े अक्षर, स्पष्ट किराया और हर यात्री के लिए आसान बुकिंग चरण।',
      disclaimer: 'प्रोटोटाइप डेमो: स्थानीय डेटा और सिम्युलेटेड भुगतान।',
    },
    search: {
      oneWay: 'एक तरफ़ा',
      returnTrip: 'वापसी सहित',
      from: 'कहाँ से (स्टेशन)',
      to: 'कहाँ तक (स्टेशन)',
      swapLabel: 'स्टेशन बदलें',
      departure: 'प्रस्थान तिथि',
      returnDate: 'वापसी तिथि',
      passengers: 'यात्री',
      cta: 'ट्रेन खोजें',
      simpleCta: 'मेरी ट्रेन खोजें',
      adults: 'वयस्क (12–59)',
      youth: 'बच्चे/युवा (5–11)',
      seniors: 'वरिष्ठ नागरिक (60+)',
      done: 'ठीक है',
    },
    sections: {
      popularTitle: 'भारत के लोकप्रिय रेल मार्ग',
      popularSubtitle:
        'प्रमुख शहरों और खूबसूरत क्षेत्रीय मार्गों को जोड़ने वाली आरामदायक ट्रेन सेवाएँ।',
      recentTitle: 'हाल ही में खोजे गए मार्ग',
      recentSubtitle: 'एक टैप में अपनी पिछली खोज फिर से खोलें।',
      inspirationTitle: 'रेल से भारत की सैर',
      inspirationSubtitle:
        'धुंध भरी घाटियाँ, तटीय हरियाली और ऐतिहासिक स्टेशनों का शांत अनुभव।',
      whyTitle: 'SAFAR क्यों चुनें',
      whySubtitle:
        'उलझन भरे फॉर्म की जगह हर कदम पर स्पष्ट जानकारी, पारदर्शी किराया और सुरक्षा।',
      accessibilityTitle: 'हर यात्री के लिए सरल, स्पष्ट और सुलभ',
      accessibilitySubtitle:
        'सरल मोड, टिकट कोड जानकारी और भुगतान सुरक्षा हर स्क्रीन में शामिल है।',
    },
    accessibility: {
      explainTicketBtn: 'टिकट कोड समझें',
      simpleModeLabel: 'सरल मोड',
      paymentSafetyTitle: 'भुगतान सुरक्षा गारंटी',
    },
  },
};
