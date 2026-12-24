/**
 * Static editorial data for the Sea Breeze Resort About page.
 * Edit team profiles, photos, accolades, sustainability stats, and arrival routes here.
 */

import {
  Car,
  Compass,
  Leaf,
  Plane,
  ShieldCheck,
  Waves,
} from 'lucide-react';

export const PILLARS = [
  {
    num: '01',
    eyebrow: 'Spatial Harmony',
    title: 'Architectural Calm',
    description:
      'Low-rise Kampot limestone pavilions oriented toward natural coastal breezes with hand-finished teak louvers and zero visual clutter.',
    image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    num: '02',
    eyebrow: 'Regional Heritage',
    title: 'Local Coastal Sourcing',
    description:
      'Daily Kep blue crab, organic Kampot peppercorn harvested minutes away, and hand-woven Khmer textiles crafted by regional artisans.',
    image:
      'https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=1000&q=80',
  },
  {
    num: '03',
    eyebrow: 'Effortless Care',
    title: 'Seamless Hospitality',
    description:
      'Express QR check-in, private concierge messaging, and transparent nightly rates designed around unhurried privacy with zero hidden fees.',
    image:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80',
  },
];

export const SUSTAINABILITY = [
  {
    icon: Leaf,
    num: 100,
    suffix: '%',
    title: 'Plastic-Free Sanctuary',
    detail:
      'Refillable glass water vessels, botanical amenities, and solar-heated villa water across the grounds.',
  },
  {
    icon: Waves,
    num: 14,
    suffix: 'km',
    title: 'Direct Farm-to-Coast',
    detail:
      'Over 80% of kitchen ingredients are sourced directly from Kep crab fishers and organic Kampot pepper estates.',
  },
  {
    icon: ShieldCheck,
    num: 65,
    suffix: '%',
    title: 'Preserved Green Canopy',
    detail:
      'Low-density coastal siting protects native palms, sea-almond trees, and natural shoreline drainage.',
  },
];

// Architecture highlights shown in the centered pill bar above team cards
export const TEAM_STACK_PILLARS = [
  'Next.js Guest UI',
  'Owner & Desk Suite',
  'Laravel & MySQL',
];

// Upload photos into /public/team/ and adjust imagePosition (e.g. '50% 15%') if needed
export const TEAM = [
  {
    name: 'DARO RA',
    role: 'User UI Handler',
    note: '“Designing a calm, intuitive guest experience where every suite, booking step, and mobile screen feels effortless from first glance to check-in.”',
    tags: ['Next.js UI', 'Responsive Design'],
    image: '/team/daro.png',
    imagePosition: '50% 15%',
  },
  {
    name: 'MANIN VONG',
    role: 'Owner & Admin Handler',
    note: '“Building clear, high-control Owner and Front Desk dashboards so resort teams can manage reservations, revenue, and daily operations without friction.”',
    tags: ['Owner Suite', 'Front Desk'],
    image: '/team/manin.jpg',
    imagePosition: '50% 15%',
  },
  {
    name: 'SOPHEAKNEATH PHIN',
    role: 'Backend Handler',
    note: '“Engineering a fast, secure Laravel and MySQL backbone that keeps live room availability, pricing, and guest reservations synchronized in real time.”',
    tags: ['Laravel API', 'MySQL'],
    // Replace with '/team/sopheakneath.jpg' once uploaded to /public/team/
    image:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    imagePosition: '50% 15%',
  },
];

export const ACCOLADES = [
  { label: 'Condé Nast Traveler', sub: 'Southeast Asia Hot List' },
  { label: 'Architectural Digest', sub: 'New Khmer Coastal Design' },
  { label: 'TripAdvisor', sub: 'Travelers’ Choice Best of Best' },
  { label: 'ASEAN Green Hotel', sub: 'Certified Eco Sanctuary' },
];

export const ARRIVAL_ROUTES = [
  {
    icon: Car,
    origin: 'Phnom Penh',
    duration: '2 hrs 30 mins',
    detail:
      'Scenic coastal drive via National Road 3. Private resort SUV transfers available on request.',
  },
  {
    icon: Plane,
    origin: 'Sihanoukville Airport (KOS)',
    duration: '1 hr 35 mins',
    detail:
      'Chauffeur meet-and-greet at arrivals with chilled towels and Wi-Fi onboard.',
  },
  {
    icon: Compass,
    origin: 'Kampot & Koh Tonsay',
    duration: '20 – 25 mins',
    detail:
      'Short coastal ride from Kampot riverside or private wooden boat charter to Rabbit Island.',
  },
];
