import type { ImageAssetKey } from '../assets/imageManifest';

export type MenuCategory =
  | 'Starters'
  | 'Main Course'
  | 'Indian Specialities'
  | 'Chinese'
  | 'Italian'
  | 'Desserts'
  | 'Beverages';

export type DietaryType = 'veg' | 'non-veg';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  priceInr: number;
  dietary: DietaryType;
  isSignature?: boolean;
  isBestseller?: boolean;
  isChefSpecial?: boolean;
  courseNote?: string;
  imageKey: ImageAssetKey;
  imageAlt: string;
}

export interface SpecialOffer {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  description: string;
  availability: string;
  priceLabel: string;
  imageKey: ImageAssetKey;
  imageAlt: string;
  inquiryNote: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Food' | 'Interiors' | 'Dining Room' | 'Kitchen' | 'Drinks & Desserts';
  caption: string;
  imageKey: ImageAssetKey;
  imageAlt: string;
  spanClass: string;
}

export interface TestimonialItem {
  id: string;
  guestName: string;
  visitContext: string;
  rating: number;
  quote: string;
  verified: boolean;
}

export interface ReservationSlotRule {
  label: string;
  time24: string;
}

export interface ServiceWindow {
  service: 'Lunch' | 'Dinner';
  displayOpen: string;
  displayClose: string;
  displayRange: string;
  schemaOpen24: string;
  schemaClose24: string;
  slots: ReservationSlotRule[];
}

export interface WeekdaySchedule {
  dayIndex: number; // 0 = Sun, 1 = Mon, ... 6 = Sat
  dayName: string;
  shortName: string;
  schemaDay: string;
  isClosed: boolean;
  closedNote?: string;
  windows: ServiceWindow[];
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface LegalSectionContent {
  title: string;
  lastUpdated: string;
  paragraphs: string[];
}

export interface RestaurantConfig {
  brand: {
    name: string;
    shortWordmark: string;
    monogram: string;
    tagline: string;
    footerIntro: string;
    copyrightText: string;
  };
  theme: {
    colors: {
      charcoal: string;
      ivory: string;
      gold: string;
      goldAccessible: string;
      goldHover: string;
      beige: string;
      white: string;
      surfaceDark: string;
      surfaceDarkElevated: string;
      success: string;
      danger: string;
    };
    typography: {
      serifFont: string;
      sansFont: string;
    };
  };
  seo: {
    title: string;
    description: string;
    servesCuisine: string[];
    priceRange: string;
    geo: {
      latitude: string;
      longitude: string;
    };
  };
  navigation: {
    links: NavLinkItem[];
    primaryCtaLabel: string;
    primaryCtaHref: string;
    orderBagLabel: string;
  };
  hero: {
    headline: string;
    subtitle: string;
    locationLabel: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    scrollPrompt: string;
    imageKey: ImageAssetKey;
    imageAlt: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    paragraphs: string[];
    pillars: {
      index: string;
      title: string;
      detail: string;
    }[];
    imageKey: ImageAssetKey;
    imageAlt: string;
    caption: string;
  };
  signatureDishes: {
    eyebrow: string;
    heading: string;
    intro: string;
    exploreLinkLabel: string;
    bestsellerLabel: string;
    chefSpecialLabel: string;
    addButtonLabel: string;
  };
  menu: {
    eyebrow: string;
    heading: string;
    intro: string;
    notice: string;
    currencySymbol: string;
    searchPlaceholder: string;
    emptyHeading: string;
    emptyBody: string;
    emptyResetLabel: string;
    dietaryLabels: {
      all: string;
      veg: string;
      nonVeg: string;
    };
    categories: ('All' | MenuCategory)[];
    items: MenuItem[];
  };
  offers: {
    eyebrow: string;
    heading: string;
    intro: string;
    ctaLabel: string;
    items: SpecialOffer[];
  };
  gallery: {
    eyebrow: string;
    heading: string;
    intro: string;
    items: GalleryItem[];
  };
  testimonials: {
    eyebrow: string;
    heading: string;
    items: TestimonialItem[];
  };
  openingHoursSchedule: WeekdaySchedule[];
  reservation: {
    eyebrow: string;
    heading: string;
    intro: string;
    timeZone: string;
    maxPartySize: number;
    advanceBookingDays: number;
    minLeadMinutes: number;
    confirmationNotice: string;
    seatingPolicy: string[];
    largePartyMessage: string;
    privacyConsentLabel: string;
    submitLabel: string;
    submittingLabel: string;
  };
  ordering: {
    heading: string;
    maxQuantityPerItem: number;
    taxRatePercent: number;
    pricesIncludeGst: boolean;
    taxLabel: string;
    enquiryNotice: string;
    emptyTitle: string;
    emptyDescription: string;
    browseMenuLabel: string;
    pickupLabel: string;
    deliveryLabel: string;
    whatsappCtaLabel: string;
    clearCartLabel: string;
    clearCartConfirmPrompt: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    intro: string;
    addressLines: string[];
    cityCountry: string;
    googleMapsDirectionsUrl: string;
    googleMapsEmbedUrl: string;
    phoneDisplay: string;
    phoneRaw: string;
    whatsappNumber: string;
    email: string;
    social: {
      instagramUrl: string;
      instagramHandle: string;
      facebookUrl?: string;
      facebookHandle?: string;
    };
    formHeading: string;
    formNotice: string;
    privacyConsentLabel: string;
    submitLabel: string;
    submittingLabel: string;
  };
  legal: {
    entityName: string;
    fssaiLicense: string;
    gstin: string;
    privacyPolicy: LegalSectionContent;
    termsOfService: LegalSectionContent;
  };
}
