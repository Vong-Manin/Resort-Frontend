/**
 * Filter options, tier section metadata, and filtering/sorting helper
 * for the Accommodations (Suites & Private Villas) page.
 */

export const COLLECTION_OPTIONS = [
  { id: 'all', label: 'All Collections' },
  { id: 'vip', label: 'VIP Villas' },
  { id: 'suite', label: 'Signature Suites' },
  { id: 'best', label: 'Best Price Deluxe' },
];

export const BED_OPTIONS = [
  { id: 'any', label: 'Any Beds' },
  { id: '1', label: '1 Bed' },
  { id: '2', label: '2 Beds' },
  { id: '3', label: '3 Beds' },
];

export const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any Rate' },
  { id: 'under-200', label: 'Under $200' },
  { id: '200-350', label: '$200 – $350' },
  { id: 'over-350', label: '$350+' },
];

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'rating-desc', label: 'Highest Rated' },
];

export const DEFAULT_FILTERS = {
  tier: 'all',
  beds: 'any',
  budget: 'any',
  sort: 'featured',
};

export const BLOCK_META = [
  {
    tier: 'vip',
    eyebrow: 'EXCLUSIVE VILLAS',
    title: 'VIP & Private Pool Villas',
    subtitle: 'Infinity plunge pools, butler service, and unobstructed Gulf horizons.',
  },
  {
    tier: 'suite',
    eyebrow: 'ARCHITECTURAL COMFORT',
    title: 'Signature Coastal Suites',
    subtitle: 'Handcrafted teak interiors, generous balconies, and calm bay views.',
  },
  {
    tier: 'best',
    eyebrow: 'SMART VALUE',
    title: 'Best Price & Coastal Deluxe',
    subtitle: 'Refined resort stays with full beachfront and pool access.',
  },
];

/**
 * Filters and sorts suites according to the active filter state.
 */
export function applySuiteFilters(list, f) {
  const matched = list.filter((r) => {
    if (f.tier !== 'all' && r.tier !== f.tier) return false;
    if (f.beds !== 'any' && Number(r.beds) !== Number(f.beds)) return false;
    if (f.budget === 'under-200' && r.price >= 200) return false;
    if (f.budget === '200-350' && (r.price < 200 || r.price > 350)) return false;
    if (f.budget === 'over-350' && r.price <= 350) return false;
    return true;
  });

  if (f.sort === 'price-asc') return [...matched].sort((a, b) => a.price - b.price);
  if (f.sort === 'price-desc') return [...matched].sort((a, b) => b.price - a.price);
  if (f.sort === 'rating-desc') return [...matched].sort((a, b) => b.rating - a.rating);
  return matched;
}
