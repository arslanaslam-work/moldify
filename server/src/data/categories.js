// Business categories supported by Moldify.
// Used by the Store model, validators and the theme presets.
export const BUSINESS_CATEGORIES = [
  'restaurant',
  'clothing',
  'bakery',
  'crochet',
  'beauty',
  'electronics',
  'jewellery',
  'home', // furniture & home decor
  'stationery', // stationery & gifts
  'fitness', // fitness & wellness
  'services', // service businesses (tailoring, salons, repairs, tutoring…)
  'other',
];

// Businesses where made-to-order / custom requests are a normal part of selling
export const CUSTOM_ORDER_CATEGORIES = ['bakery', 'crochet', 'jewellery', 'home', 'services', 'stationery'];

// Store URLs that cannot be claimed because the app uses them
export const RESERVED_SLUGS = [
  'admin', 'api', 'app', 'dashboard', 'login', 'register', 'signup', 'onboarding',
  'store', 'stores', 'moldify', 'settings', 'help', 'support', 'about', 'pricing', 'uploads',
];
