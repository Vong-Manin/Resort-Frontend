/**
 * Filter options, category helpers, and filtering/sorting utilities
 * for the Coastal Restaurant & Drinks page.
 */

export const RESTAURANT_CATEGORIES = [
  'dining',
  'drinks',
  'bar',
  'restaurant',
  'cocktails',
];

export const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Offerings' },
  { id: 'dining', label: 'Dining & Tasting' },
  { id: 'drinks', label: 'Cocktails & Bar' },
];

export const BUDGET_OPTIONS = [
  { id: 'any', label: 'Any Price' },
  { id: 'under-35', label: 'Under $35' },
  { id: '35-65', label: '$35 – $65' },
  { id: 'over-65', label: '$65+' },
];

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

/**
 * Returns true when a service category belongs to the bar/cocktails group.
 */
export function isDrinkCategory(cat) {
  return ['drinks', 'bar', 'cocktails'].includes(String(cat || '').toLowerCase());
}

/**
 * Extracts only dining and drinks services from the full API list.
 */
export function getRestaurantServices(services = []) {
  return services.filter((s) =>
    RESTAURANT_CATEGORIES.includes(String(s.category || '').toLowerCase())
  );
}

/**
 * Applies category, budget, and sort filters to restaurant offerings.
 */
export function applyRestaurantFilters(items, { category, budget, sort }) {
  const matched = items.filter((item) => {
    const drink = isDrinkCategory(item.category);
    if (category === 'dining' && drink) return false;
    if (category === 'drinks' && !drink) return false;

    const price = Number(item.price || 0);
    if (budget === 'under-35' && price >= 35) return false;
    if (budget === '35-65' && (price < 35 || price > 65)) return false;
    if (budget === 'over-65' && price <= 65) return false;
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
