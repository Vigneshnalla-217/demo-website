import type { RestaurantConfig, WeekdaySchedule } from '../types/restaurant.ts';

const TUE_TO_FRI_WINDOWS: WeekdaySchedule['windows'] = [
  {
    service: 'Lunch',
    displayOpen: '12:00 PM',
    displayClose: '3:30 PM',
    displayRange: '12:00 PM – 3:30 PM',
    schemaOpen24: '12:00',
    schemaClose24: '15:30',
    slots: [
      { label: '12:30 PM (Lunch)', time24: '12:30' },
      { label: '1:30 PM (Lunch)', time24: '13:30' },
      { label: '2:30 PM (Late Lunch)', time24: '14:30' },
    ],
  },
  {
    service: 'Dinner',
    displayOpen: '7:00 PM',
    displayClose: '11:30 PM',
    displayRange: '7:00 PM – 11:30 PM',
    schemaOpen24: '19:00',
    schemaClose24: '23:30',
    slots: [
      { label: '7:00 PM (First Seating)', time24: '19:00' },
      { label: '8:00 PM (Prime Evening)', time24: '20:00' },
      { label: '9:15 PM (Late Evening)', time24: '21:15' },
      { label: '10:00 PM (Nightcap Seating)', time24: '22:00' },
    ],
  },
];

const WEEKEND_WINDOWS: WeekdaySchedule['windows'] = [
  {
    service: 'Lunch',
    displayOpen: '12:00 PM',
    displayClose: '4:00 PM',
    displayRange: '12:00 PM – 4:00 PM',
    schemaOpen24: '12:00',
    schemaClose24: '16:00',
    slots: [
      { label: '12:30 PM (Lunch)', time24: '12:30' },
      { label: '1:30 PM (Lunch)', time24: '13:30' },
      { label: '2:45 PM (Afternoon Seating)', time24: '14:45' },
    ],
  },
  {
    service: 'Dinner',
    displayOpen: '6:30 PM',
    displayClose: '11:45 PM',
    displayRange: '6:30 PM – 11:45 PM',
    schemaOpen24: '18:30',
    schemaClose24: '23:45',
    slots: [
      { label: '6:45 PM (Early Evening)', time24: '18:45' },
      { label: '8:00 PM (Prime Evening)', time24: '20:00' },
      { label: '9:15 PM (Late Evening)', time24: '21:15' },
      { label: '10:15 PM (Nightcap Seating)', time24: '22:15' },
    ],
  },
];

export const DEFAULT_RESTAURANT_CONFIG: RestaurantConfig = {
  brand: {
    name: 'Maison Restaurant',
    shortWordmark: 'Maison',
    monogram: 'M',
    tagline: 'Modern European & Contemporary Indian Hospitality',
    footerIntro:
      'An intimate dining room bringing together classical European culinary craft and the warmth of contemporary Indian hospitality.',
    copyrightText: 'Maison Restaurant. All rights reserved.',
  },
  theme: {
    colors: {
      charcoal: '#171717',
      ivory: '#F6F1E8',
      gold: '#C5A46D',
      goldAccessible: '#806230',
      goldHover: '#D4B681',
      beige: '#E5D9C8',
      white: '#FFFFFF',
      surfaceDark: '#1F1F1F',
      surfaceDarkElevated: '#262626',
      success: '#15803D',
      danger: '#991B1B',
    },
    typography: {
      serifFont: '"Cormorant Garamond Variable", "Cormorant Garamond", Georgia, serif',
      sansFont:
        '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    },
  },
  seo: {
    title: 'Maison Restaurant — Fine Dining in Mumbai',
    description:
      'Modern European and contemporary Indian fine dining at Maison Restaurant. View our seasonal menu, reserve a table, or send an order enquiry.',
    servesCuisine: ['Modern European', 'Contemporary Indian'],
    priceRange: '₹₹₹',
    geo: {
      latitude: '18.9278',
      longitude: '72.8323',
    },
  },
  navigation: {
    links: [
      { label: 'Home', href: '#home' },
      { label: 'About', href: '#about' },
      { label: 'Menu', href: '#menu' },
      { label: 'Gallery', href: '#gallery' },
      { label: 'Contact', href: '#contact' },
    ],
    primaryCtaLabel: 'Reserve Table',
    primaryCtaHref: '#reservations',
    orderBagLabel: 'Order Bag',
  },
  hero: {
    headline: 'An Experience Beyond Dining.',
    subtitle:
      'Discover exceptional flavours, thoughtfully prepared ingredients and unforgettable dining experiences.',
    locationLabel: 'Kala Ghoda, Mumbai',
    primaryCtaLabel: 'Explore Our Menu',
    primaryCtaHref: '#menu',
    secondaryCtaLabel: 'Reserve Your Table',
    secondaryCtaHref: '#reservations',
    scrollPrompt: 'Scroll to explore',
    imageKey: 'hero',
    imageAlt:
      'Candlelit fine-dining table at Maison Restaurant with seared signature course, linen runner, and crystal glassware',
  },
  about: {
    eyebrow: 'Our Story & Philosophy',
    heading: 'Where Passion Meets the Art of Cooking.',
    paragraphs: [
      'Maison Restaurant is conceived as an intimate sanctuary for unhurried dining—where classical European technique converses effortlessly with regional Indian provenance. Every detail, from limestone walls and brushed brass lighting to hand-thrown stoneware, sets a quiet stage for conversation.',
      'Our kitchen begins each morning with small-farm produce, single-estate spices, and coastal catch delivered straight from local purveyors. Stocks simmer over low heat for eighteen hours, breads are blistered fresh in clay and stone ovens, and sauces are finished at the pass.',
      'Hospitality at Maison balances refined precision with genuine warmth: attentive pacing, knowledgeable pairing guidance, and a dining room tailored equally for celebratory evenings and quiet weekday lunches.',
    ],
    pillars: [
      {
        index: '01',
        title: 'Seasonal Provenance',
        detail:
          'Heirloom vegetables, Kashmiri saffron, Malabar pepper, and line-caught seafood sourced daily.',
      },
      {
        index: '02',
        title: 'Measured Craft',
        detail:
          'Slow reductions, fermented aromatics, and wood-fired roasting executed with European discipline.',
      },
      {
        index: '03',
        title: 'Gracious Service',
        detail:
          'Thoughtful table pacing and tailored dietary care across lunch, tasting dinner, and private tables.',
      },
    ],
    imageKey: 'about',
    imageAlt:
      'Sunlight streaming through arched windows inside Maison Restaurant dining room with dark walnut wood and crisp ivory table linen',
    caption: 'The Main Dining Salon · Arched limestone colonnade & natural daylight',
  },
  signatureDishes: {
    eyebrow: 'Curated Signatures',
    heading: 'Four Plates That Define Our Kitchen.',
    intro:
      'Signature dishes crafted to showcase balanced spice, texture, and seasonal presentation.',
    exploreLinkLabel: 'Explore Full Menu',
    bestsellerLabel: 'Bestseller',
    chefSpecialLabel: "Chef's Special",
    addButtonLabel: 'Add to Order',
  },
  menu: {
    eyebrow: 'Digital Menu & Ordering',
    heading: 'Seasonal Kitchen Catalogue.',
    intro:
      'Filter by culinary chapter, dietary preference, or search ingredients. Add plates directly to your order enquiry bag.',
    notice:
      'Sample menu and prices shown for preview. Final dishes and pricing will be confirmed with the restaurant.',
    currencySymbol: '₹',
    searchPlaceholder: 'Search dishes, ingredients, or cuisine...',
    emptyHeading: 'No matching dishes found',
    emptyBody:
      'Try clearing your search keyword or switching to another culinary category.',
    emptyResetLabel: 'Show All Dishes',
    dietaryLabels: {
      all: 'All Dishes',
      veg: 'Veg Only',
      nonVeg: 'Non-Veg',
    },
    categories: [
      'All',
      'Starters',
      'Main Course',
      'Indian Specialities',
      'Chinese',
      'Italian',
      'Desserts',
      'Beverages',
    ],
    items: [
      {
        id: 'sig-truffle-kulcha',
        name: 'Wild Mushroom & Black Truffle Kulcha',
        category: 'Indian Specialities',
        description:
          'Tandoor-blistered sourdough kulcha stuffed with roasted chanterelles, aged cheddar, shaved black truffle, and whipped garlic labneh.',
        priceInr: 920,
        dietary: 'veg',
        isSignature: true,
        isBestseller: true,
        isChefSpecial: true,
        courseNote: 'Signature Starter',
        imageKey: 'truffleKulcha',
        imageAlt:
          'Blistered wild mushroom and black truffle kulcha served with whipped garlic labneh',
      },
      {
        id: 'sig-saffron-seabass',
        name: 'Saffron-Poached Chilean Sea Bass',
        category: 'Main Course',
        description:
          'Crispy-skinned sea bass fillet over Malabar coconut and Kashmiri saffron velouté, charred asparagus, and toasted curry leaf oil.',
        priceInr: 2250,
        dietary: 'non-veg',
        isSignature: true,
        isChefSpecial: true,
        courseNote: 'Signature Main',
        imageKey: 'saffronSeaBass',
        imageAlt:
          'Crispy-skinned sea bass fillet in golden saffron coconut velouté with charred asparagus',
      },
      {
        id: 'sig-lamb-rogan',
        name: 'Slow-Braised Kashmiri Lamb Rack',
        category: 'Main Course',
        description:
          'Herb-crusted lamb chops glazed in spiced pomegranate jus, velvety parsnip purée, and charred baby shallots.',
        priceInr: 2450,
        dietary: 'non-veg',
        isSignature: true,
        isBestseller: true,
        courseNote: 'Signature Main',
        imageKey: 'lambRoganJus',
        imageAlt:
          'Herb-crusted braised lamb rack chops with pomegranate jus and parsnip purée',
      },
      {
        id: 'sig-chai-tart',
        name: 'Valrhona Dark Chocolate & Masala Chai Tart',
        category: 'Desserts',
        description:
          'Single-origin 70% dark chocolate ganache infused with green cardamom and Assam tea on cocoa sablé with pistachio praline.',
        priceInr: 680,
        dietary: 'veg',
        isSignature: true,
        isBestseller: true,
        courseNote: 'Signature Dessert',
        imageKey: 'chocolateChaiTart',
        imageAlt:
          'Dark chocolate and cardamom chai ganache tart garnished with edible gold leaf and pistachios',
      },
      {
        id: 'starter-burrata',
        name: 'Heirloom Tomato & Pugliese Burrata',
        category: 'Starters',
        description:
          'Creamy burrata paired with vine-blistered heirloom tomatoes, cold-pressed basil oil, aged Modena balsamic pearls, and sourdough crisp.',
        priceInr: 890,
        dietary: 'veg',
        isBestseller: true,
        courseNote: 'Cold Starter',
        imageKey: 'burrataHeirloom',
        imageAlt:
          'Fresh Pugliese burrata with blistered heirloom tomatoes and grilled sourdough',
      },
      {
        id: 'starter-crystal-dimsum',
        name: 'Black Truffle & Edamame Crystal Dumplings',
        category: 'Starters',
        description:
          'Delicate hand-pleated translucent dumplings filled with shiitake, edamame, and water chestnut, served with house chili crisp.',
        priceInr: 780,
        dietary: 'veg',
        isChefSpecial: true,
        courseNote: 'Steamed Dim Sum',
        imageKey: 'dimsumTruffle',
        imageAlt:
          'Translucent crystal dumplings in bamboo steamer with chili dipping oil',
      },
      {
        id: 'indian-royal-biryani',
        name: 'Pardah Saffron & Subz Dum Biryani',
        category: 'Indian Specialities',
        description:
          'Aged basmati rice steamed under flaky pastry crust with wild morels, jackfruit, caramelized onions, rosewater, and burani raita.',
        priceInr: 1350,
        dietary: 'veg',
        isBestseller: true,
        courseNote: 'Handi Dum',
        imageKey: 'malabarBiryani',
        imageAlt:
          'Traditional brass handi biryani sealed with golden pastry crust and topped with rose petals',
      },
      {
        id: 'indian-awadhi-lamb-biryani',
        name: 'Awadhi Smoked Lamb Dum Handi',
        category: 'Indian Specialities',
        description:
          'Slow-cooked tender shoulder of lamb layered with saffron basmati, roasted cashews, kewra water, and mint-pomegranate raita.',
        priceInr: 1680,
        dietary: 'non-veg',
        isChefSpecial: true,
        courseNote: 'Handi Dum',
        imageKey: 'malabarBiryani',
        imageAlt: 'Aromatic slow-cooked Awadhi saffron biryani in brass handi pot',
      },
      {
        id: 'chinese-xo-noodles',
        name: 'Hand-Pulled Chili Sesame Dan Dan Noodles',
        category: 'Chinese',
        description:
          'Springy artisan wheat noodles tossed in smoky Sichuan sesame tare, crispy lotus root chips, charred bok choy, and scallions.',
        priceInr: 960,
        dietary: 'veg',
        isBestseller: true,
        courseNote: 'Wok & Noodle',
        imageKey: 'wokNoodles',
        imageAlt:
          'Hand-pulled dan dan noodles topped with crispy lotus chips and charred bok choy',
      },
      {
        id: 'chinese-truffle-har-gow',
        name: 'Bamboo-Steamed Shiitake & Ginger Parcels',
        category: 'Chinese',
        description:
          'Six house-folded dim sum parcels glazed with toasted sesame oil and accompanied by fermented black vinegar ginger dip.',
        priceInr: 820,
        dietary: 'veg',
        courseNote: 'Dim Sum Selection',
        imageKey: 'dimsumTruffle',
        imageAlt: 'Bamboo steamer of handcrafted Asian crystal dumplings',
      },
      {
        id: 'italian-saffron-risotto',
        name: 'Milanese Saffron & Chanterelle Risotto',
        category: 'Italian',
        description:
          'Acquerello carnaroli rice slowly finished with Kashmiri saffron broth, 24-month Parmigiano-Reggiano, butter-seared wild mushrooms, and crispy sage.',
        priceInr: 1480,
        dietary: 'veg',
        isChefSpecial: true,
        courseNote: 'Primi Piatti',
        imageKey: 'saffronRisotto',
        imageAlt:
          'Creamy saffron risotto topped with roasted chanterelles and fried sage leaves',
      },
      {
        id: 'italian-burrata-tartine',
        name: 'Charred Sourdough & Burrata Caprese',
        category: 'Italian',
        description:
          'Wood-grilled country bread rubbed with confit garlic, crowned with fresh Apulian burrata and roasted sweet cherry tomatoes.',
        priceInr: 890,
        dietary: 'veg',
        courseNote: 'Antipasti',
        imageKey: 'burrataHeirloom',
        imageAlt: 'Creamy burrata and roasted tomatoes with grilled country sourdough',
      },
      {
        id: 'dessert-pistachio-mille',
        name: 'Spiced Cacao & Roasted Hazelnut Tartlet',
        category: 'Desserts',
        description:
          'Warm dark cocoa pastry shell layered with silky salted caramel, toasted Iranian pistachios, and crushed cardamom.',
        priceInr: 640,
        dietary: 'veg',
        courseNote: 'Patisserie',
        imageKey: 'chocolateChaiTart',
        imageAlt: 'Rich dark chocolate tartlet topped with crushed green pistachios',
      },
      {
        id: 'bev-saffron-negroni',
        name: 'Smoked Saffron & Rosewater Old Fashioned',
        category: 'Beverages',
        description:
          'House botanical spirit infused with saffron threads, Damascus rose petals, and charred blood orange.',
        priceInr: 720,
        dietary: 'veg',
        isBestseller: true,
        courseNote: 'Signature Pour',
        imageKey: 'botanicalCocktail',
        imageAlt:
          'Cut crystal rocks glass with smoked saffron botanical drink and dried blood orange',
      },
      {
        id: 'bev-tamarind-spritz',
        name: 'Roasted Tamarind & Yuzu Botanical Spritz',
        category: 'Beverages',
        description:
          'Bright Japanese yuzu, house-roasted tamarind shrub, rosemary sprig, and crisp mineral tonic served chilled in fluted crystal.',
        priceInr: 490,
        dietary: 'veg',
        isChefSpecial: true,
        courseNote: 'Zero-Proof Craft',
        imageKey: 'tamarindSpritz',
        imageAlt:
          'Fluted coupe glass of sparkling yuzu and roasted tamarind botanical spritz with rosemary',
      },
    ],
  },
  // Offers stays hidden until the client supplies real seasonal packages
  offers: {
    eyebrow: 'Curated Experiences',
    heading: 'Seasonal Tables & Dining Privileges.',
    intro: 'Seasonal tasting menus, weekend dining, and private celebration tables.',
    ctaLabel: 'Inquire for This Table',
    items: [],
  },
  gallery: {
    eyebrow: 'Visual Archive',
    heading: 'Inside the Dining Room & Kitchen.',
    intro:
      'Click any frame to open the editorial lightbox. Navigate with arrow keys or swipe controls.',
    items: [
      {
        id: 'gal-dining-dusk',
        title: 'Twilight Table Service',
        category: 'Dining Room',
        caption: 'Candlelit evening atmosphere overlooking the main dining floor.',
        imageKey: 'hero',
        imageAlt:
          'Candlelit dining table with signature dish and crystal stemware at dusk',
        spanClass: 'lg:col-span-7 lg:row-span-2',
      },
      {
        id: 'gal-chef-pass',
        title: 'Precision at the Marble Pass',
        category: 'Kitchen',
        caption: 'Final garnishes placed with brass tweezers moments before service.',
        imageKey: 'chef',
        imageAlt: 'Head chef plating a course at the sunlit marble kitchen pass',
        spanClass: 'lg:col-span-5',
      },
      {
        id: 'gal-salon-interior',
        title: 'The Arched Limestone Salon',
        category: 'Interiors',
        caption: 'Warm walnut woodwork, minimalist brass pendants, and linen tables.',
        imageKey: 'about',
        imageAlt:
          'Architectural view of Maison Restaurant dining room with arched windows',
        spanClass: 'lg:col-span-5',
      },
      {
        id: 'gal-seabass',
        title: 'Malabar Saffron Velouté',
        category: 'Food',
        caption: 'Crispy-skinned sea bass resting on velvety golden saffron emulsion.',
        imageKey: 'saffronSeaBass',
        imageAlt:
          'Pan-seared sea bass over golden saffron velouté with charred asparagus',
        spanClass: 'lg:col-span-4',
      },
      {
        id: 'gal-cocktail',
        title: 'The Saffron & Rosewater Bar',
        category: 'Drinks & Desserts',
        caption: 'Smoked botanical infusions served over hand-carved crystal ice.',
        imageKey: 'botanicalCocktail',
        imageAlt:
          'Smoked saffron and rosewater cocktail in cut crystal glass on walnut bar',
        spanClass: 'lg:col-span-4',
      },
      {
        id: 'gal-chai-tart',
        title: 'Valrhona & Cardamom Patisserie',
        category: 'Drinks & Desserts',
        caption: 'Dark chocolate masala chai tart finished with edible gold leaf.',
        imageKey: 'chocolateChaiTart',
        imageAlt: 'Dark chocolate and masala chai ganache tart with pistachio crumble',
        spanClass: 'lg:col-span-4',
      },
      {
        id: 'gal-biryani',
        title: 'Hand-Hammered Brass Dum Handi',
        category: 'Food',
        caption: 'Aromatic basmati rice sealed beneath golden flaky pastry.',
        imageKey: 'malabarBiryani',
        imageAlt:
          'Brass handi saffron biryani topped with caramelized onions and rose petals',
        spanClass: 'lg:col-span-6',
      },
      {
        id: 'gal-dimsum',
        title: 'Steamed Truffle Crystal Dumplings',
        category: 'Food',
        caption: 'Delicate wild mushroom parcels accompanied by aged chili crisp.',
        imageKey: 'dimsumTruffle',
        imageAlt: 'Crystal dumplings inside bamboo steamer with chili dipping oil',
        spanClass: 'lg:col-span-6',
      },
    ],
  },
  // Testimonials stays hidden until client supplies verified reviews (verified: true)
  testimonials: {
    eyebrow: 'Guest Perspectives',
    heading: 'Words from the Table.',
    items: [],
  },
  openingHoursSchedule: [
    {
      dayIndex: 1,
      dayName: 'Monday',
      shortName: 'Mon',
      schemaDay: 'Monday',
      isClosed: true,
      closedNote: 'Closed for Kitchen Prep',
      windows: [],
    },
    {
      dayIndex: 2,
      dayName: 'Tuesday',
      shortName: 'Tue',
      schemaDay: 'Tuesday',
      isClosed: false,
      windows: TUE_TO_FRI_WINDOWS,
    },
    {
      dayIndex: 3,
      dayName: 'Wednesday',
      shortName: 'Wed',
      schemaDay: 'Wednesday',
      isClosed: false,
      windows: TUE_TO_FRI_WINDOWS,
    },
    {
      dayIndex: 4,
      dayName: 'Thursday',
      shortName: 'Thu',
      schemaDay: 'Thursday',
      isClosed: false,
      windows: TUE_TO_FRI_WINDOWS,
    },
    {
      dayIndex: 5,
      dayName: 'Friday',
      shortName: 'Fri',
      schemaDay: 'Friday',
      isClosed: false,
      windows: TUE_TO_FRI_WINDOWS,
    },
    {
      dayIndex: 6,
      dayName: 'Saturday',
      shortName: 'Sat',
      schemaDay: 'Saturday',
      isClosed: false,
      windows: WEEKEND_WINDOWS,
    },
    {
      dayIndex: 0,
      dayName: 'Sunday',
      shortName: 'Sun',
      schemaDay: 'Sunday',
      isClosed: false,
      windows: WEEKEND_WINDOWS,
    },
  ],
  reservation: {
    eyebrow: 'Table Reservations',
    heading: 'Reserve Your Evening at Maison.',
    intro:
      'Select your preferred date, seating window, and party size. Our hospitality desk reviews every request and confirms availability directly.',
    timeZone: 'Asia/Kolkata',
    maxPartySize: 12,
    advanceBookingDays: 60,
    minLeadMinutes: 120,
    confirmationNotice:
      'Reservation requests are enquiries only and are not confirmed until our hospitality desk verifies availability and replies directly.',
    seatingPolicy: [
      'Tables are held for 15 minutes past the requested seating time.',
      'For parties exceeding 12 guests or private salon buyouts, please call our team directly.',
      'Dietary allergies and celebrations noted below are shared with the kitchen ahead of arrival.',
    ],
    largePartyMessage:
      'For parties larger than 12 guests or private dining rooms, please call our hospitality desk directly so we can tailor seating for your group.',
    privacyConsentLabel:
      'I agree to the Privacy Policy for processing this reservation request.',
    submitLabel: 'Send Reservation Request',
    submittingLabel: 'Sending Request...',
  },
  ordering: {
    heading: 'Your Order Enquiry',
    maxQuantityPerItem: 20,
    taxRatePercent: 5,
    pricesIncludeGst: false,
    taxLabel: 'Estimated GST (5% excl. in menu price)',
    enquiryNotice:
      'Order Notice: Submitting prepares a WhatsApp order enquiry only. Orders are not accepted or confirmed until verified by the restaurant.',
    emptyTitle: 'Your order bag is empty',
    emptyDescription:
      'Explore our signature dishes or digital menu to prepare a WhatsApp order enquiry.',
    browseMenuLabel: 'Browse Digital Menu',
    pickupLabel: 'Self-Pickup',
    deliveryLabel: 'Delivery Enquiry',
    whatsappCtaLabel: 'Send Order Enquiry via WhatsApp',
    clearCartLabel: 'Clear Cart',
    clearCartConfirmPrompt: 'Remove all items from your order bag?',
  },
  contact: {
    eyebrow: 'Location & Hospitality Desk',
    heading: 'Visit Maison Restaurant.',
    intro:
      'Reach our hospitality desk for private dining, dietary queries, or directions.',
    addressLines: ['18 Rope Walk Lane, Kala Ghoda', 'Fort, Mumbai 400001'],
    cityCountry: 'India',
    googleMapsDirectionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Kala+Ghoda+Fort+Mumbai+400001',
    googleMapsEmbedUrl: '',
    phoneDisplay: '+91 88850 41485',
    phoneRaw: '+918885041485',
    whatsappNumber: '918885041485',
    email: 'vigneshnalla28@gmail.com',
    social: {
      instagramUrl: 'https://www.instagram.com/imvigneshnalla/',
      instagramHandle: '@imvigneshnalla',
      facebookUrl: '',
      facebookHandle: '',
    },
    formHeading: 'Send a Hospitality Enquiry',
    formNotice:
      'Our concierge team responds to private dining, dietary, and general enquiries during service hours.',
    privacyConsentLabel: 'I agree to the Privacy Policy for responding to my enquiry.',
    submitLabel: 'Send Enquiry',
    submittingLabel: 'Sending Enquiry...',
  },
  legal: {
    entityName: 'Maison Restaurant',
    fssaiLicense: 'To be added at launch',
    gstin: 'To be added at launch',
    privacyPolicy: {
      title: 'Privacy Policy',
      lastUpdated: '17 December 2026',
      paragraphs: [
        'Maison Restaurant collects the contact details you voluntarily submit through our reservation and enquiry forms—such as your name, email address, phone number, preferred dining date, and dietary notes—solely to respond to your request and coordinate hospitality service.',
        'We do not sell, rent, or trade guest contact information with third-party marketers. Form submissions are transmitted securely over HTTPS to our hospitality inbox and retained only as long as necessary to administer bookings and comply with applicable Indian hospitality regulations.',
        'Our website uses privacy-respecting, cookieless performance analytics. Order bag selections are stored only in your own browser storage for your convenience and can be cleared at any time.',
        'To request access, correction, or deletion of any enquiry details you have submitted, please contact our hospitality desk using the email or phone number listed on this website.',
      ],
    },
    termsOfService: {
      title: 'Terms of Service',
      lastUpdated: '17 December 2026',
      paragraphs: [
        'Submitting a reservation request or WhatsApp order enquiry through this website constitutes an enquiry only. No table booking or food order is confirmed until acknowledged directly by Maison Restaurant.',
        'Menu availability, seasonal ingredients, and INR prices are subject to change without prior notice. Please inform our service team of any food allergies or severe dietary restrictions before placing an order.',
        'For large group reservations, private dining buyouts, or special tasting menus, separate cancellation or advance deposit terms may be communicated directly by our hospitality desk.',
      ],
    },
  },
};
