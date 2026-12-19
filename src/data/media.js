/**
 * Shared photography URLs for the hero carousel and room galleries.
 * makeGallery() builds a consistent 5-photo gallery from a cover image.
 */

// High-resolution coastal resort photography (6 slides)
export const HERO_SLIDES = [
  {
    url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1800&q=85',
    eyebrow: 'KEP BAY · PRIVATE COASTAL SANCTUARY',
    title: 'Where the tide sets the pace of your stay.',
    subtitle: 'Twelve architectural limestone villas and oceanfront suites along a tranquil 140-meter private shoreline.',
  },
  {
    url: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1800&q=85',
    eyebrow: 'SALTWATER INFINITY & WELLNESS',
    title: 'Unhurried mornings above the Gulf of Thailand.',
    subtitle: 'Handcrafted teak pavilions, botanical spa rituals, and farm-to-coast Khmer seafood dining.',
  },
  {
    url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1800&q=85',
    eyebrow: 'ARCHITECTURAL SERENITY',
    title: 'Designed for quiet privacy and golden horizons.',
    subtitle: 'Seamless digital check-in, private plunge pools, and attentive coastal hospitality.',
  },
  {
    url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1800&q=85',
    eyebrow: 'PRIVATE PLUNGE POOL VILLAS',
    title: 'Sun-washed stone terraces steps from the sea.',
    subtitle: 'Wake to calm turquoise tides, bespoke rattan interiors, and open-air limestone soaking tubs.',
  },
  {
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85',
    eyebrow: '140M SECLUDED SHORELINE',
    title: 'Warm Gulf breezes and untouched island horizons.',
    subtitle: 'Explore secluded Koh Tonsay coves by private yacht or unwind on quiet coastal cabanas.',
  },
  {
    url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=85',
    eyebrow: 'TWILIGHT DINING & LANTERNS',
    title: 'Golden evenings crafted around local flavors.',
    subtitle: 'Savor freshly caught Kep blue crab and organic Kampot peppercorn beneath woven beachfront lanterns.',
  },
];

export const BATH_IMG = 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80';
export const TERRACE_IMG = 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=80';
export const TERRACE_IMG_2 = 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80';
export const LOUNGE_IMG = 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80';
export const EVENING_IMG = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80';

export const makeGallery = (cover) => [
  { url: cover, label: 'Main Bedroom' },
  { url: BATH_IMG, label: 'Limestone Spa Bath' },
  { url: TERRACE_IMG, label: 'Private Sea Terrace' },
  { url: LOUNGE_IMG, label: 'Living Lounge' },
  { url: EVENING_IMG, label: 'Evening Ambience' },
];

