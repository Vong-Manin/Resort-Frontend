/**
 * Static configuration data for the Contact page (Kep Bay Desk,
 * inquiry topics, department directory, transfer routes, and FAQs).
 */

import {
  Car,
  Compass,
  Mail,
  MapPin,
  Phone,
  Plane,
  Users,
  Utensils,
} from 'lucide-react';

export const HERO_HIGHLIGHTS = [
  { label: 'Concierge Desk', value: '24 / 7 Live' },
  { label: 'Average Reply', value: '< 30 mins' },
  { label: 'Check-In / Out', value: '14:00 · 12:00' },
  { label: 'Direct Transfers', value: 'Phnom Penh & KOS' },
];

export const INQUIRY_TOPICS = [
  'Suite Reservation',
  'Airport Transfer',
  'Dining & Spa',
  'Private Events',
  'General Inquiry',
];

export const CONTACT_ITEMS = [
  {
    id: 'address',
    label: 'Address',
    value: 'Krabey Coastal Road, Kep, Cambodia',
    icon: MapPin,
    href: 'https://maps.google.com/?q=Kep+Bay+Cambodia',
    external: true,
  },
  {
    id: 'phone',
    label: 'Reservations & Desk',
    value: '+855 36 882 900',
    icon: Phone,
    href: 'tel:+85536882900',
    external: false,
  },
  {
    id: 'email',
    label: 'Concierge Email',
    value: 'concierge@seabreezeresort.com',
    icon: Mail,
    href: 'mailto:concierge@seabreezeresort.com',
    external: false,
  },
];

export const DEPARTMENTS = [
  {
    icon: Phone,
    title: 'Reservations & Concierge',
    hours: 'Open 24/7',
    email: 'concierge@seabreezeresort.com',
    phone: '+855 36 882 900',
    desc: 'Room availability, tailor-made itineraries, private transfers, and express check-in assistance.',
  },
  {
    icon: Utensils,
    title: 'Coastal Dining & Spa',
    hours: 'Daily · 07:00 – 22:00',
    email: 'dining@seabreezeresort.com',
    phone: '+855 36 882 905',
    desc: 'Sunset beachfront tables, private lantern-lit crab tastings, dietary requests, and wellness rituals.',
  },
  {
    icon: Users,
    title: 'Weddings & Retreats',
    hours: 'Mon – Sun · 09:00 – 18:00',
    email: 'events@seabreezeresort.com',
    phone: '+855 36 882 910',
    desc: 'Full-sanctuary buyouts, intimate shoreline ceremonies, and executive coastal offsites.',
  },
];

export const TRANSFER_ROUTES = [
  { icon: Car, from: 'Phnom Penh', time: '2 hrs 30 mins' },
  { icon: Plane, from: 'Sihanoukville Airport (KOS)', time: '1 hr 35 mins' },
  { icon: Compass, from: 'Kampot Riverside', time: '25 mins' },
];

export const FAQS = [
  {
    q: 'What are the standard Check-In and Check-Out times?',
    a: 'Express Check-In begins at 14:00 and Check-Out is at 12:00 noon. Early check-in or late check-out can be arranged subject to suite availability—simply note your flight or arrival time in the inquiry form.',
  },
  {
    q: 'How do I arrange a private airport or Phnom Penh transfer?',
    a: 'Our concierge operates private chauffeured SUV transfers from Phnom Penh (approx. 2 hrs 30 mins), Sihanoukville International Airport (1 hr 35 mins), and Kampot (25 mins) with complimentary chilled towels and onboard Wi-Fi.',
  },
  {
    q: 'What is your cancellation and date-change policy?',
    a: 'Direct reservations enjoy complimentary date modifications or free cancellation up to 48 hours prior to arrival. Signed-in guests can also manage upcoming bookings directly from the My Stays portal.',
  },
  {
    q: 'Can the kitchen accommodate vegetarian, halal-friendly, or allergy requests?',
    a: 'Yes. Chef Bopha and our culinary team tailor menus around vegetarian, vegan, gluten-free, and allergy requirements using fresh daily Kep produce when notified before arrival.',
  },
  {
    q: 'Are children and extra beds welcome in the villas?',
    a: 'Families are warmly welcome. Select Ocean Villas and Coastal Residences support rollaway beds and baby cots on request at no extra charge for infants under 3.',
  },
];
