/**
 * Filter options, category classifier, section metadata, and filtering/grouping
 * utilities for the Activities & Spa Rituals page.
 */

export const ACTIVITY_CATEGORIES = [
  'spa',
  'wellness',
  'yoga',
  'excursions',
  'tours',
  'transfers',
  'charters',
];

export const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Categories' },
  { id: 'spa', label: 'Spa & Wellness' },
  { id: 'yoga', label: 'Yoga & Breathwork' },
  { id: 'excursions', label: 'Island Excursions' },
  { id: 'transfers', label: 'Transfers & Charters' },
];

export const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any Price' },
  { id: 'under-60', label: 'Under $60' },
  { id: '60-150', label: '$60 – $150' },
  { id: 'over-150', label: '$150+' },
];

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

export const BLOCK_META = [
  {
    id: 'spa',
    eyebrow: 'BOTANICAL SANCTUARY',
    title: 'Spa & Wellness Rituals',
    subtitle:
      'Kru Khmer herbal compresses, hydrotherapy, and restorative body glows.',
  },
  {
    id: 'yoga',
    eyebrow: 'MINDFUL MOVEMENT',
    title: 'Yoga & Breathwork',
    subtitle:
      'Cliffside sunrise flows, sound baths, and guided coastal meditation.',
  },
  {
    id: 'excursions',
    eyebrow: 'COASTAL DISCOVERY',
    title: 'Island Excursions',
    subtitle:
      'National park hikes, pepper farm tours, and Koh Tonsay boat trips.',
  },
  {
    id: 'transfers',
    eyebrow: 'PRIVATE ARRIVALS',
    title: 'Transfers & Charters',
    subtitle: 'Chauffeur SUVs, sunset catamarans, and bespoke bay crossings.',
  },
];

/**
 * Classifies a service item into one of the four activity buckets:
 * 'transfers', 'yoga', 'excursions', or 'spa'.
 */
export function classifyActivity(item) {
  const cat = String(item.category || '').toLowerCase();
  const title = String(item.name || '').toLowerCase();

  if (
    cat.includes('transfer') ||
    cat.includes('charter') ||
    title.includes('transfer') ||
    title.includes('catamaran') ||
    title.includes('speedboat') ||
    title.includes('chauffeur') ||
    title.includes('tender')
  ) {
    return 'transfers';
  }

  if (
    cat.includes('yoga') ||
    cat.includes('breath') ||
    title.includes('yoga') ||
    title.includes('sound bath') ||
    title.includes('yin') ||
    title.includes('aerial')
  ) {
    return 'yoga';
  }

  if (
    cat.includes('excursion') ||
    cat.includes('tour') ||
    title.includes('hike') ||
    title.includes('tour') ||
    title.includes('snorkel') ||
    title.includes('market') ||
    title.includes('salt fields')
  ) {
    return 'excursions';
  }

  return 'spa';
}

/**
 * Extracts only wellness, excursion, and transfer services from the full API list.
 */
export function getActivityServices(services = []) {
  return services.filter((s) =>
    ACTIVITY_CATEGORIES.includes(String(s.category || '').toLowerCase())
  );
}

/**
 * Applies category, price tier, and sorting filters to activities.
 */
export function applyActivityFilters(items, { category, budget, sort }) {
  const matched = items.filter((item) => {
    const bucket = classifyActivity(item);
    if (category !== 'all' && bucket !== category) return false;

    const price = Number(item.price || 0);
    if (budget === 'under-60' && price >= 60) return false;
    if (budget === '60-150' && (price < 60 || price > 150)) return false;
    if (budget === 'over-150' && price <= 150) return false;
    return true;
  });

  if (sort === 'price-asc') {
    return [...matched].sort((a, b) => Number(a.price) - Number(b.price));
  }
  if (sort === 'price-desc') {
    return [...matched].sort((a, b) => Number(b.price) - Number(a.price));
  }
  return matched;
}

/**
 * Groups filtered activities into their respective display sections,
 * omitting empty sections.
 */
export function groupActivitiesByBlock(items = []) {
  return BLOCK_META.map((meta) => ({
    ...meta,
    items: items.filter((item) => classifyActivity(item) === meta.id),
  })).filter((group) => group.items.length > 0);
}
