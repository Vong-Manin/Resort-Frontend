/**
 * Seed data for dining, spa, and excursion add-on experiences.
 * The `active` flag controls whether an item appears on the guest site.
 */

export const INITIAL_SERVICES = [
  {
    id: 'SRV-1', name: 'Artisan Coastal Breakfast', category: 'Dining', price: 25, duration: '90 min', bookingsCount: 28, active: true,
    description: 'Freshly baked sourdough, tropical orchard fruits, single-origin coffee, and cooked-to-order Khmer & Western classics.',
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'SRV-2', name: 'Lantern Beachfront Crab Tasting', category: 'Dining', price: 68, duration: '120 min', bookingsCount: 19, active: true,
    description: 'Four-course Kep blue crab and Kampot peppercorn tasting menu served under private woven beach lanterns.',
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'SRV-7', name: 'Sunset Pier Craft Cocktails', category: 'Dining', price: 38, duration: '90 min', bookingsCount: 24, active: true,
    description: 'Small-batch Kampot peppercorn infusions, coastal botanical spritzes, and freshly shucked bay oysters at golden hour.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'SRV-3', name: 'Tide & Stone Couples Spa Ritual', category: 'Spa', price: 110, duration: '90 min', bookingsCount: 16, active: true,
    description: 'Warm coastal basalt stone massage with wild lemongrass oil and herbal steam in our open-air sea pavilion.',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'SRV-4', name: 'Sunrise Cliffside Yoga & Sound Bath', category: 'Spa', price: 30, duration: '60 min', bookingsCount: 22, active: true,
    description: 'Guided vinyasa flow and crystal bowl meditation overlooking calm morning tides.',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'SRV-5', name: 'Private Airport Chauffeur SUV', category: 'Excursions', price: 55, duration: '90 min', bookingsCount: 14, active: true,
    description: 'Direct luxury SUV transfer from Phnom Penh or Sihanoukville with chilled towels and coastal refreshments.',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'SRV-6', name: 'Private Yacht Island Charter', category: 'Excursions', price: 240, duration: '4 hrs', bookingsCount: 11, active: true,
    description: 'Sail to secluded Koh Tonsay coral coves aboard our custom cruiser with snorkeling gear and private captain.',
    image: 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1000&q=80',
  },
];

