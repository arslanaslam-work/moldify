// Every option a design config may use. Shared by the Mongoose schema,
// the AI prompt/JSON schema, the validator and the fallback generator.
// (The client has matching lists in client/src/utils/design.js and fonts.js.)

export const FONT_LIST = {
  // name: kind (used to pick a sensible replacement for unknown fonts)
  'Instrument Serif': 'serif',
  'DM Serif Display': 'serif',
  'Playfair Display': 'serif',
  Fraunces: 'serif',
  'Cormorant Garamond': 'serif',
  Lora: 'serif',
  'Plus Jakarta Sans': 'sans',
  Inter: 'sans',
  'DM Sans': 'sans',
  Poppins: 'sans',
  Nunito: 'sans',
  Quicksand: 'sans',
  Jost: 'sans',
  'Space Grotesk': 'sans',
  Outfit: 'sans',
  Syne: 'sans',
};
export const FONTS = Object.keys(FONT_LIST);

export const HERO_STYLES = ['centered', 'split', 'editorial', 'curved', 'fullBleed'];
export const PRODUCT_DISPLAYS = ['grid', 'list', 'masonry', 'carousel', 'menu'];
export const NAV_STYLES = ['minimal', 'centered', 'bold'];
export const CARD_STYLES = ['flat', 'bordered', 'elevated'];
export const BUTTON_STYLES = ['solid', 'outline', 'pill'];
export const HEADING_WEIGHTS = [400, 500, 600, 700];
export const HEADING_CASES = ['normal', 'uppercase'];

// Page structures. Each one renders a different navigation, hero and page
// rhythm (not just different colours). 'classic' is the original Moldify
// layout, kept so existing stores look exactly as before.
export const TEMPLATES = ['classic', 'minimal', 'editorial', 'luxury', 'commercial', 'artistic', 'menu', 'showcase', 'bold'];

// Homepage sections. hero is always first, contact always last.
export const SECTION_TYPES = [
  'hero', 'highlights', 'categories', 'featured', 'products', 'promo', 'gallery', 'story', 'specs', 'marquee', 'about', 'contact',
];
export const DEFAULT_SECTIONS = ['hero', 'products', 'about', 'contact'];

// Visual identity
export const BACKGROUNDS = ['plain', 'gradient', 'dots', 'blobs'];
export const IMAGE_STYLES = ['rounded', 'square', 'arch', 'circle', 'polaroid'];
export const SPACINGS = ['compact', 'comfortable', 'airy'];
export const BORDERS = ['none', 'thin', 'bold'];
export const DECORATIONS = ['none', 'lines', 'shapes'];

// Design directions an owner (or the AI) can choose. Each maps to the page
// structures that express it, plus mood tags for palettes and fonts.
export const DIRECTIONS = {
  minimal: { label: 'Modern & minimalist', templates: ['minimal', 'showcase'], tags: ['minimal', 'modern', 'fresh'] },
  premium: { label: 'Premium & luxurious', templates: ['luxury'], tags: ['luxury', 'elegant', 'dark'] },
  creative: { label: 'Creative & artistic', templates: ['artistic'], tags: ['handmade', 'playful', 'pastel'] },
  editorial: { label: 'Editorial', templates: ['editorial'], tags: ['editorial', 'fashion', 'elegant'] },
  commercial: { label: 'Modern commercial', templates: ['commercial'], tags: ['modern', 'techy', 'bold'] },
  imagery: { label: 'Image-focused', templates: ['showcase'], tags: ['fresh', 'calm', 'modern'] },
  bold: { label: 'Bold & colourful', templates: ['bold'], tags: ['bold', 'vibrant', 'playful'] },
  elegant: { label: 'Elegant & sophisticated', templates: ['luxury', 'editorial'], tags: ['elegant', 'feminine', 'calm'] },
  menu: { label: 'Menu-first restaurant', templates: ['menu'], tags: ['food', 'warm', 'bold'] },
};
export const DIRECTION_KEYS = Object.keys(DIRECTIONS);

// Good starting directions per business type (used when the owner says "you choose")
export const CATEGORY_DIRECTIONS = {
  restaurant: ['menu', 'bold', 'premium'],
  clothing: ['editorial', 'minimal', 'bold'],
  bakery: ['creative', 'premium', 'imagery'],
  crochet: ['creative', 'minimal', 'imagery'],
  beauty: ['elegant', 'minimal', 'imagery'],
  electronics: ['commercial', 'minimal', 'bold'],
  jewellery: ['premium', 'elegant', 'imagery'],
  home: ['imagery', 'minimal', 'editorial'],
  stationery: ['creative', 'bold', 'minimal'],
  fitness: ['bold', 'commercial', 'minimal'],
  services: ['minimal', 'premium', 'bold'],
  other: ['minimal', 'commercial', 'creative'],
};
