import type {
  GalleryRecord,
  MediaManifest,
  MediaSlotKey,
  TeamRecord,
} from '../utils/imageOptimizer';

export const WHATSAPP_NUMBER = '918056086842';
export const WHATSAPP_LINK = 'https://wa.me/918056086842';
export const PHONE_NUMBER = '+918056086842';
export const PHONE_DISPLAY = '+91 80560 86842';
export const CALL_LINK = 'tel:+918056086842';

// Replace with the official FEMILUXE Instagram profile URL when ready
export const INSTAGRAM_URL: string = 'YOUR_INSTAGRAM_PROFILE_URL';
export const isInstagramConfigured = () =>
  Boolean(INSTAGRAM_URL && INSTAGRAM_URL !== 'YOUR_INSTAGRAM_PROFILE_URL' && INSTAGRAM_URL.startsWith('http'));

export const GENERAL_WHATSAPP_MESSAGE =
  'Hello FEMILUXE, I would like to know more about your beauty services and appointment availability.';

export function getGeneralWhatsAppUrl(): string {
  return `${WHATSAPP_LINK}?text=${encodeURIComponent(GENERAL_WHATSAPP_MESSAGE)}`;
}

export function getServiceWhatsAppUrl(serviceName: string): string {
  const message = `Hello FEMILUXE, I am interested in booking ${serviceName}. Please share the available appointment details.`;
  return `${WHATSAPP_LINK}?text=${encodeURIComponent(message)}`;
}

export function getAppointmentWhatsAppUrl(details: {
  fullName: string;
  phone: string;
  email?: string;
  service: string;
  date: string;
  time: string;
  message?: string;
}): string {
  const lines = [
    'Hello FEMILUXE, I would like to request an appointment:',
    `Name: ${details.fullName}`,
    `Phone: ${details.phone}`,
    details.email ? `Email: ${details.email}` : null,
    `Service: ${details.service}`,
    `Preferred Date: ${details.date}`,
    `Preferred Time: ${details.time}`,
    details.message ? `Notes: ${details.message}` : null,
  ].filter(Boolean);

  return `${WHATSAPP_LINK}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export const BUSINESS_INFO = {
  brandName: 'FEMILUXE',
  fullName: 'FEMILUXE Professional Beauty Parlour',
  category: 'Professional Beauty Parlour',
  whatsappDisplay: PHONE_DISPLAY,
  phoneDisplay: PHONE_DISPLAY,
  email: 'femiluxe2023@gmail.com',
  emailLink: 'mailto:femiluxe2023@gmail.com',
  address:
    '1/91, Perumal Koil Street, Gerugambakkam Main Road, Near EuroKids International School, Gerugambakkam, Tamil Nadu – 600128, India.',
  // Editable business hours placeholder
  businessHours: [
    { days: 'Monday – Saturday', hours: '10:00 AM – 8:30 PM (Editable)' },
    { days: 'Sunday', hours: '10:00 AM – 7:00 PM (Editable)' },
  ],
  copyright: '© 2026 FEMILUXE Professional Beauty Parlour. All Rights Reserved.',
};

export const GOOGLE_MAPS_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  BUSINESS_INFO.address
)}`;

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Offers', href: '#offers' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Contact Us', href: '#contact' },
];

export interface ServiceItem {
  id: string;
  slotKey: MediaSlotKey;
  name: string;
  shortDescription: string;
  image: string;
  imagePosition?: string;
  treatments: string[];
}

export const SALON_IMAGES = {
  heroSalon: '/src/assets/images/hero_femiluxe_salon_1796315991108.jpg',
  hairStyling: '/src/assets/images/indian_hair_styling_1796318486596.jpg',
  makeup: '/src/assets/images/service_makeup_bridal_1796315991457.jpg',
  bridalMakeup: '/src/assets/images/indian_bridal_south_1796318487371.jpg',
  skinCare: '/src/assets/images/indian_skin_care_1796318486268.jpg',
  nailCare: '/src/assets/images/service_nail_care_1796315991942.jpg',
  hairColor: '/src/assets/images/indian_hair_colour_1796318486720.jpg',
  teamStudio: '/src/assets/images/indian_salon_team_1796318487941.jpg',
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'hair-styling',
    slotKey: 'hairStyling',
    name: 'Hair Styling',
    shortDescription:
      'Precision cuts, sculpted blowouts, and signature occasion styling tailored to your facial structure and personal aesthetic.',
    image: SALON_IMAGES.hairStyling,
    imagePosition: 'object-center',
    treatments: [
      'Precision Haircut & Layered Shaping',
      'Signature Silk Blowout & Sculpted Waves',
      'Classic & Contemporary Updos',
      'Deep Conditioning & Hair Spa Rituals',
      'Frizz Control & Smoothing Care',
    ],
  },
  {
    id: 'makeup',
    slotKey: 'makeup',
    name: 'Makeup',
    shortDescription:
      'Luminous editorial, party, and HD makeup artistry crafted with premium formulations for effortless radiance in every light.',
    image: SALON_IMAGES.makeup,
    imagePosition: 'object-center',
    treatments: [
      'HD & Airbrush Occasion Makeup',
      'Evening Glam & Red-Carpet Finish',
      'Soft Natural & Daytime Radiance',
      'Eye Detailing & Custom Lash Styling',
      'Pre-Event Skin Prep & Setting',
    ],
  },
  {
    id: 'skin-care',
    slotKey: 'skinCare',
    name: 'Skin Care',
    shortDescription:
      'Restorative facials, gentle exfoliation, and deeply hydrating skin rituals designed to nourish, clarify, and illuminate.',
    image: SALON_IMAGES.skinCare,
    imagePosition: 'object-center',
    treatments: [
      'Signature Radiance & Hydration Facial',
      'Gentle Botanical Clean-Up & Detox',
      'De-Tan & Tone-Balancing Care',
      'Soothing Sensitive Skin Therapy',
      'Under-Eye & Neck Rejuvenation',
    ],
  },
  {
    id: 'nail-care',
    slotKey: 'nailArt',
    name: 'Nail Care',
    shortDescription:
      'Refined manicure and pedicure treatments, gel polish artistry, and delicate metallic detailing in a sanitized studio.',
    image: SALON_IMAGES.nailCare,
    imagePosition: 'object-center',
    treatments: [
      'Classic Luxury Manicure & Pedicure',
      'Long-Wear Gel Polish Application',
      'Custom Gold-Accent & Minimalist Nail Art',
      'Cuticle Care & Hand Spa Hydration',
      'Nail Shaping & Strengthening Polish',
    ],
  },
  {
    id: 'hair-color',
    slotKey: 'hairColour',
    name: 'Hair Color',
    shortDescription:
      'Seamless balayage, dimensional highlights, root touch-ups, and rich gloss treatments crafted to protect hair integrity.',
    image: SALON_IMAGES.hairColor,
    imagePosition: 'object-top',
    treatments: [
      'Dimensional Balayage & Ombre',
      'Full Global Color & Gloss Toning',
      'Seamless Root Touch-Up & Coverage',
      'Face-Framing Ribbon Highlights',
      'Color-Lock Nourishing Mask',
    ],
  },
  {
    id: 'bridal-services',
    slotKey: 'bridalMakeup',
    name: 'Bridal Services',
    shortDescription:
      'Bespoke South Indian and contemporary bridal artistry covering saree draping, traditional hair styling, and pre-bridal prep.',
    image: SALON_IMAGES.bridalMakeup,
    imagePosition: 'object-top',
    treatments: [
      'Muhurtham & Reception Bridal Makeup',
      'Traditional Hair Styling & Floral Setting',
      'Precision Saree Draping & Pleating',
      'Engagement & Sangeet Look Curation',
      'Pre-Bridal Skin & Hair Conditioning',
    ],
  },
];

export const ABOUT_HIGHLIGHTS = [
  {
    title: 'Professional & Friendly Team',
    description:
      'Experienced beauty specialists dedicated to attentive consultation and refined execution.',
  },
  {
    title: 'Advanced Techniques & Trends',
    description:
      'Modern international artistry paired seamlessly with timeless traditional elegance.',
  },
  {
    title: 'Customer Satisfaction',
    description:
      'Every appointment is personalized around your comfort, complexion, and occasion.',
  },
  {
    title: 'Hygienic & Comfortable Environment',
    description:
      'Hospital-grade tool sanitization, fresh linens, and serene private styling spaces.',
  },
];

// Editable promotional banner copy (no invented discounts, prices, or expiry dates)
export const SPECIAL_OFFER_CONTENT = {
  eyebrow: 'Signature Salon Privilege',
  headline: 'Discover Your Beauty, Enjoy Exclusive Offers',
  description:
    'Inquire directly with our Gerugambakkam studio for current seasonal packages, bridal consultations, and curated multi-service privileges tailored to your upcoming occasions.',
  ctaLabel: 'Book Now',
};

export type GalleryCategory =
  | 'All'
  | 'Hair Styling'
  | 'Makeup'
  | 'Skin Care'
  | 'Nail Art'
  | 'Bridal Looks'
  | 'Salon Interior';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Hair Styling',
  'Makeup',
  'Skin Care',
  'Nail Art',
  'Bridal Looks',
  'Salon Interior',
];

export const GALLERY_ITEMS: GalleryRecord[] = [
  {
    id: 'gal-salon-interior',
    title: 'Illuminated Gold Styling Suite',
    category: 'Salon Interior',
    imageUrl: SALON_IMAGES.heroSalon,
    caption: 'Private black marble & brushed gold styling stations at FEMILUXE.',
  },
  {
    id: 'gal-bridal-look',
    title: 'South Indian Bridal Elegance',
    category: 'Bridal Looks',
    imageUrl: SALON_IMAGES.bridalMakeup,
    caption: 'Traditional temple jewellery, jasmine braid & luminous bridal makeup.',
  },
  {
    id: 'gal-hair-waves',
    title: 'Sculpted Signature Waves',
    category: 'Hair Styling',
    imageUrl: SALON_IMAGES.hairStyling,
    caption: 'Luminous volume and sleek golden-pin editorial hair finishing.',
  },
  {
    id: 'gal-skin-ritual',
    title: 'Botanical Glow Facial',
    category: 'Skin Care',
    imageUrl: SALON_IMAGES.skinCare,
    caption: 'Calm candlelit skin therapy for restored hydration and luminosity.',
  },
  {
    id: 'gal-nail-art',
    title: '24K Gold Foil Manicure',
    category: 'Nail Art',
    imageUrl: SALON_IMAGES.nailCare,
    caption: 'Pearl-finish manicure elevated with hand-placed metallic gold accents.',
  },
  {
    id: 'gal-makeup-artistry',
    title: 'Royal Occasion Makeup',
    category: 'Makeup',
    imageUrl: SALON_IMAGES.makeup,
    caption: 'Soft-focus luminous complexion and golden shimmer eye detailing.',
  },
];

export const DEFAULT_TEAM_MEMBERS: TeamRecord[] = [
  {
    id: 'team-studio-specialists',
    name: 'FEMILUXE Beauty Specialists',
    role: 'Bridal, Hair & Skin Care Team',
    imageUrl: SALON_IMAGES.teamStudio,
  },
];

export const DEFAULT_MEDIA_MANIFEST: MediaManifest = {
  slots: {
    hero: SALON_IMAGES.heroSalon,
    bridalMakeup: SALON_IMAGES.bridalMakeup,
    makeup: SALON_IMAGES.makeup,
    hairStyling: SALON_IMAGES.hairStyling,
    skinCare: SALON_IMAGES.skinCare,
    nailArt: SALON_IMAGES.nailCare,
    hairColour: SALON_IMAGES.hairColor,
    salonInterior: SALON_IMAGES.heroSalon,
    aboutUs: SALON_IMAGES.heroSalon,
    promotionalBanner: SALON_IMAGES.skinCare,
  },
  gallery: GALLERY_ITEMS,
  team: DEFAULT_TEAM_MEMBERS,
  updatedAt: '',
};

// Replace with the official FEMILUXE Google Reviews URL when ready
export const GOOGLE_REVIEWS_URL: string = 'YOUR_GOOGLE_REVIEWS_URL';
export const isGoogleReviewsConfigured = () =>
  Boolean(
    GOOGLE_REVIEWS_URL &&
      GOOGLE_REVIEWS_URL !== 'YOUR_GOOGLE_REVIEWS_URL' &&
      GOOGLE_REVIEWS_URL.startsWith('http')
  );

export interface GoogleReviewItem {
  id: string;
  customerName: string;
  initials: string;
  rating: number;
  timeShown: string;
  reviewText: string;
  isExcerpt: boolean;
  sourceLabel: string;
}

// Verified customer reviews from supplied Google Review screenshots.
// Add new customer reviews below as needed.
export const GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    id: 'google-review-1',
    customerName: 'Vanisri Adhikayan',
    initials: 'VA',
    rating: 5,
    timeShown: '5 months ago',
    reviewText:
      'One of the best parlour in gerugambakkam. I had a great experience with swati mam. She is very kind and her working experience was superb. Highly recommended.',
    isExcerpt: false,
    sourceLabel: 'Google Reviews',
  },
  {
    id: 'google-review-2',
    customerName: 'Mahalakshmi D',
    initials: 'MD',
    rating: 5,
    timeShown: '1 year ago',
    reviewText:
      'I had a wonderful experience at this makeup parlour! They were professional, friendly, & really listened to what I wanted. The makeup looked flawless, natural, and lasted the entire day without any touch-ups.',
    isExcerpt: true,
    sourceLabel: 'Google Reviews',
  },
  {
    id: 'google-review-3',
    customerName: 'Shikha Jaiswal',
    initials: 'SJ',
    rating: 5,
    timeShown: '3 years ago',
    reviewText:
      'Very good service. Very clean and neat ambience. So much impressed that this salon is maintaining such high standards and affordable prices. Services done very nicely for Nail art, hair cut, party makeup. Swati is very friendly...',
    isExcerpt: true,
    sourceLabel: 'Google Reviews',
  },
  {
    id: 'google-review-4',
    customerName: 'Anjali Kumari Shaw B',
    initials: 'AK',
    rating: 5,
    timeShown: '8 months ago',
    reviewText:
      'Neat and clean. I had a great experience at this parlour. The staff were very friendly and professional, and the service was excellent.',
    isExcerpt: false,
    sourceLabel: 'Google Reviews',
  },
];

export const APPOINTMENT_TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:30 PM',
  '04:00 PM',
  '05:30 PM',
  '07:00 PM',
];
