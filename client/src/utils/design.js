// Helpers for the "design config" — the object that describes how a
// storefront looks (same shape as server/src/models/schemas/designSchema.js).
import { fontStack } from './fonts';

// ---- Allowed options (match server/src/data/designOptions.js) ----
export const OPTIONS = {
  template: ['classic', 'minimal', 'editorial', 'luxury', 'commercial', 'artistic', 'menu', 'showcase', 'bold'],
  hero: ['centered', 'split', 'editorial', 'curved', 'fullBleed'],
  productDisplay: ['grid', 'list', 'masonry', 'carousel', 'menu'],
  nav: ['minimal', 'centered', 'bold'],
  card: ['flat', 'bordered', 'elevated'],
  buttonStyle: ['solid', 'outline', 'pill'],
  headingWeight: [400, 500, 600, 700],
  headingCase: ['normal', 'uppercase'],
  sections: ['hero', 'highlights', 'categories', 'featured', 'products', 'promo', 'gallery', 'story', 'specs', 'marquee', 'about', 'contact'],
  background: ['plain', 'gradient', 'dots', 'blobs'],
  imageStyle: ['rounded', 'square', 'arch', 'circle', 'polaroid'],
  spacing: ['compact', 'comfortable', 'airy'],
  borders: ['none', 'thin', 'bold'],
  decoration: ['none', 'lines', 'shapes'],
};

// What each page structure is good at (shown in the editor)
export const TEMPLATE_INFO = {
  classic: 'The original Moldify layout with five hero styles.',
  minimal: 'Quiet and airy. A big statement headline and clean product grid.',
  editorial: 'Magazine masthead, giant headline over a photo, numbered sections.',
  luxury: 'Centred logo, tall cinematic hero, hairline details, slow spacing.',
  commercial: 'Search bar, category navigation, promo tiles and dense product cards.',
  artistic: 'Collage hero with tilted photos, wavy dividers and stickers.',
  menu: 'Restaurant layout: food hero, featured dishes and a menu by category.',
  showcase: 'Image-led: full-screen hero and alternating photo stories.',
  bold: 'Huge type, colour blocks, a scrolling ticker and chunky cards.',
};

export const DIRECTION_LABELS = {
  minimal: 'Modern & minimalist', premium: 'Premium & luxurious', creative: 'Creative & artistic', editorial: 'Editorial',
  commercial: 'Modern commercial', imagery: 'Image-focused', bold: 'Bold & colourful', elegant: 'Elegant & sophisticated',
  menu: 'Menu-first restaurant',
};

// Friendly names for the UI
export const LABELS = {
  template: {
    classic: 'Classic', minimal: 'Minimal', editorial: 'Editorial', luxury: 'Luxury', commercial: 'Commercial',
    artistic: 'Artistic', menu: 'Menu-first', showcase: 'Image showcase', bold: 'Bold',
  },
  hero: { centered: 'Centered', split: 'Split', editorial: 'Editorial', curved: 'Curved gallery', fullBleed: 'Full-bleed banner' },
  productDisplay: { grid: 'Grid', list: 'List', masonry: 'Masonry', carousel: 'Carousel', menu: 'Menu by category' },
  nav: { minimal: 'Minimal', centered: 'Centered logo', bold: 'Bold bar' },
  card: { flat: 'Flat', bordered: 'Bordered', elevated: 'Elevated' },
  buttonStyle: { solid: 'Solid', outline: 'Outline', pill: 'Pill' },
  sections: {
    hero: 'Hero', highlights: 'Highlights', categories: 'Categories', featured: 'Featured spotlight', products: 'Products',
    promo: 'Promo banner', gallery: 'Gallery', story: 'How ordering works', specs: 'Comparison table',
    marquee: 'Scrolling ticker', about: 'About', contact: 'Contact',
  },
  background: { plain: 'Plain', gradient: 'Soft gradient', dots: 'Dotted texture', blobs: 'Organic shapes' },
  imageStyle: { rounded: 'Rounded', square: 'Square', arch: 'Arch', circle: 'Circle', polaroid: 'Polaroid' },
  spacing: { compact: 'Compact', comfortable: 'Comfortable', airy: 'Airy' },
  borders: { none: 'None', thin: 'Thin', bold: 'Bold' },
  decoration: { none: 'None', lines: 'Fine lines', shapes: 'Shapes' },
};

export const DEFAULT_DESIGN = {
  colors: {
    primary: '#111111', secondary: '#6b6b6b', accent: '#c4522c',
    background: '#ffffff', surface: '#f4f4f2', text: '#141414', muted: '#6f6f6f',
  },
  typography: { headingFont: 'Instrument Serif', bodyFont: 'Plus Jakarta Sans', headingWeight: 400, headingCase: 'normal' },
  layout: { template: 'classic', hero: 'centered', productDisplay: 'grid', nav: 'minimal', card: 'flat', sections: ['hero', 'products', 'about', 'contact'] },
  buttons: { style: 'solid', radius: 8 },
  radius: 12,
  style: { background: 'plain', imageStyle: 'rounded', spacing: 'comfortable', borders: 'none', decoration: 'none' },
};

// Two-level deep merge: mergeDesign(base, { colors: { primary: '#f00' } })
export function mergeDesign(base = DEFAULT_DESIGN, override = {}) {
  const out = { ...base };
  Object.entries(override || {}).forEach(([key, value]) => {
    out[key] = value && typeof value === 'object' && !Array.isArray(value) ? { ...(base[key] || {}), ...value } : value;
  });
  return out;
}

// Full design with every field filled in
export const completeDesign = (design) => mergeDesign(DEFAULT_DESIGN, design);

const toRgb = (hex = '#000') => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// Relative luminance (WCAG)
export function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// Picks white or near-black text for a background colour
export const readableOn = (hex) => (luminance(hex) > 0.42 ? '#111111' : '#ffffff');

const SPACE = { compact: 0.72, comfortable: 1, airy: 1.32 };
const BORDER = { none: '0px', thin: '1px', bold: '2px' };

// Turns a design config into CSS custom properties for a storefront wrapper
export function designToCssVars(input) {
  const d = completeDesign(input);
  const { colors: c, typography: t, style: s } = d;
  return {
    '--sf-primary': c.primary,
    '--sf-on-primary': readableOn(c.primary),
    '--sf-secondary': c.secondary,
    '--sf-on-secondary': readableOn(c.secondary),
    '--sf-accent': c.accent,
    '--sf-bg': c.background,
    '--sf-surface': c.surface,
    '--sf-text': c.text,
    '--sf-muted': c.muted,
    '--sf-heading-font': fontStack(t.headingFont),
    '--sf-body-font': fontStack(t.bodyFont),
    '--sf-heading-weight': t.headingWeight,
    '--sf-heading-case': t.headingCase === 'uppercase' ? 'uppercase' : 'none',
    '--sf-btn-radius': `${d.buttons.radius}px`,
    '--sf-radius': `${d.radius}px`,
    '--sf-space': SPACE[s.spacing] ?? 1,
    '--sf-bw': BORDER[s.borders] ?? '0px',
  };
}

// Sections in display order: hero first, contact last, no duplicates
export function orderedSections(design) {
  const list = (completeDesign(design).layout.sections || []).filter((s) => OPTIONS.sections.includes(s));
  const middle = [...new Set(list)].filter((s) => s !== 'hero' && s !== 'contact');
  if (!middle.includes('products')) middle.unshift('products');
  return ['hero', ...middle, 'contact'];
}

export const formatPrice = (amount, currency = 'Rs') => `${currency} ${Number(amount).toLocaleString('en-PK')}`;
