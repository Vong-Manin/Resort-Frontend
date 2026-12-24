/**
 * Shared local photography paths for the hero carousel and room galleries.
 * makeGallery() builds a consistent 5-photo gallery from a cover image.
 */

// High-resolution coastal resort photography (6 slides)
export const HERO_SLIDES = [
  {
    url: '/images/hero/slide-1.jpg',
    eyebrow: 'KEP BAY · PRIVATE COASTAL SANCTUARY',
    title: 'Where the tide sets the pace of your stay.',
    subtitle: 'Twelve architectural limestone villas and oceanfront suites along a tranquil 140-meter private shoreline.',
  },
  {
    url: '/images/hero/slide-2.jpg',
    eyebrow: 'SALTWATER INFINITY & WELLNESS',
    title: 'Unhurried mornings above the Gulf of Thailand.',
    subtitle: 'Handcrafted teak pavilions, botanical spa rituals, and farm-to-coast Khmer seafood dining.',
  },
  {
    url: '/images/hero/slide-3.jpg',
    eyebrow: 'ARCHITECTURAL SERENITY',
    title: 'Designed for quiet privacy and golden horizons.',
    subtitle: 'Seamless digital check-in, private plunge pools, and attentive coastal hospitality.',
  },
  {
    url: '/images/hero/slide-4.jpg',
    eyebrow: 'PRIVATE PLUNGE POOL VILLAS',
    title: 'Sun-washed stone terraces steps from the sea.',
    subtitle: 'Wake to calm turquoise tides, bespoke rattan interiors, and open-air limestone soaking tubs.',
  },
  {
    url: '/images/hero/slide-5.jpg',
    eyebrow: '140M SECLUDED SHORELINE',
    title: 'Warm Gulf breezes and untouched island horizons.',
    subtitle: 'Explore secluded Koh Tonsay coves by private yacht or unwind on quiet coastal cabanas.',
  },
  {
    url: '/images/hero/slide-6.jpg',
    eyebrow: 'TWILIGHT DINING & LANTERNS',
    title: 'Golden evenings crafted around local flavors.',
    subtitle: 'Savor freshly caught Kep blue crab and organic Kampot peppercorn beneath woven beachfront lanterns.',
  },
];

export const BATH_IMG = '/images/gallery/bath.jpg';
export const TERRACE_IMG = '/images/gallery/terrace.jpg';
export const TERRACE_IMG_2 = '/images/hero/slide-4.jpg';
export const LOUNGE_IMG = '/images/gallery/lounge.jpg';
export const EVENING_IMG = '/images/hero/slide-6.jpg';

export const makeGallery = (cover) => [
  { url: cover, label: 'Main Bedroom' },
  { url: BATH_IMG, label: 'Limestone Spa Bath' },
  { url: TERRACE_IMG, label: 'Private Sea Terrace' },
  { url: LOUNGE_IMG, label: 'Living Lounge' },
  { url: EVENING_IMG, label: 'Evening Ambience' },
];