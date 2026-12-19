// Predefined design themes — one starting point per business category.
// Used when a store is created, and later as the fallback when the
// Gemini API is unavailable or its free quota is used up.
// Every preset follows the design shape in models/schemas/designSchema.js.

export const THEME_PRESETS = [
  {
    key: 'ember-table',
    name: 'Ember Table',
    category: 'restaurant',
    description: 'Warm, appetising and bold — food takes centre stage.',
    design: {
      colors: { primary: '#b3401f', secondary: '#e9a23b', accent: '#2f4a3a', background: '#fff8f1', surface: '#f6e7d8', text: '#2a1a12', muted: '#7a6152' },
      typography: { headingFont: 'Playfair Display', bodyFont: 'DM Sans', headingWeight: 700, headingCase: 'normal' },
      layout: { hero: 'fullBleed', productDisplay: 'list', nav: 'centered', card: 'flat', sections: ['hero', 'highlights', 'products', 'promo', 'about', 'contact'] },
      buttons: { style: 'solid', radius: 4 },
      radius: 6,
      style: { background: 'gradient', imageStyle: 'rounded', spacing: 'comfortable', borders: 'thin', decoration: 'none' },
    },
  },
  {
    key: 'atelier-mono',
    name: 'Atelier Mono',
    category: 'clothing',
    description: 'Editorial, minimalist and premium — like a fashion magazine.',
    design: {
      colors: { primary: '#111111', secondary: '#8a8a85', accent: '#b89b72', background: '#ffffff', surface: '#f2f1ee', text: '#111111', muted: '#77746f' },
      typography: { headingFont: 'Instrument Serif', bodyFont: 'Inter', headingWeight: 400, headingCase: 'normal' },
      layout: { hero: 'curved', productDisplay: 'grid', nav: 'minimal', card: 'flat', sections: ['hero', 'products', 'gallery', 'about', 'contact'] },
      buttons: { style: 'pill', radius: 40 },
      radius: 2,
      style: { background: 'plain', imageStyle: 'square', spacing: 'airy', borders: 'none', decoration: 'lines' },
    },
  },
  {
    key: 'sugar-crumb',
    name: 'Sugar Crumb',
    category: 'bakery',
    description: 'Cream, cocoa and pastel pink — sweet and inviting.',
    design: {
      colors: { primary: '#6b3e26', secondary: '#f2b5c4', accent: '#d98e48', background: '#fdf6ec', surface: '#f7e9d7', text: '#3b2418', muted: '#8c6f5e' },
      typography: { headingFont: 'Fraunces', bodyFont: 'Nunito', headingWeight: 600, headingCase: 'normal' },
      layout: { hero: 'split', productDisplay: 'grid', nav: 'minimal', card: 'elevated', sections: ['hero', 'products', 'highlights', 'about', 'contact'] },
      buttons: { style: 'pill', radius: 40 },
      radius: 20,
      style: { background: 'gradient', imageStyle: 'arch', spacing: 'comfortable', borders: 'none', decoration: 'shapes' },
    },
  },
  {
    key: 'soft-loop',
    name: 'Soft Loop',
    category: 'crochet',
    description: 'Soft pastels and playful shapes for handmade makers.',
    design: {
      colors: { primary: '#7a5c99', secondary: '#9cc5a1', accent: '#f0a37f', background: '#fbf7f2', surface: '#efe6f5', text: '#3a3042', muted: '#857a8c' },
      typography: { headingFont: 'Quicksand', bodyFont: 'Nunito', headingWeight: 700, headingCase: 'normal' },
      layout: { hero: 'centered', productDisplay: 'masonry', nav: 'centered', card: 'bordered', sections: ['hero', 'gallery', 'products', 'about', 'highlights', 'contact'] },
      buttons: { style: 'solid', radius: 40 },
      radius: 24,
      style: { background: 'dots', imageStyle: 'polaroid', spacing: 'comfortable', borders: 'thin', decoration: 'shapes' },
    },
  },
  {
    key: 'bloom-ritual',
    name: 'Bloom Ritual',
    category: 'beauty',
    description: 'Blush tones and elegant serif type for beauty brands.',
    design: {
      colors: { primary: '#9b4d5c', secondary: '#e8c4bd', accent: '#c9a66b', background: '#fbf3f1', surface: '#f3e1dc', text: '#3d2327', muted: '#8f6f72' },
      typography: { headingFont: 'Cormorant Garamond', bodyFont: 'Jost', headingWeight: 600, headingCase: 'normal' },
      layout: { hero: 'editorial', productDisplay: 'carousel', nav: 'minimal', card: 'flat', sections: ['hero', 'products', 'about', 'gallery', 'contact'] },
      buttons: { style: 'outline', radius: 0 },
      radius: 0,
      style: { background: 'blobs', imageStyle: 'arch', spacing: 'airy', borders: 'none', decoration: 'lines' },
    },
  },
  {
    key: 'circuit',
    name: 'Circuit',
    category: 'electronics',
    description: 'Dark, sharp and techy with an electric accent.',
    design: {
      colors: { primary: '#3b82f6', secondary: '#22d3ee', accent: '#a3e635', background: '#0d1117', surface: '#161b22', text: '#e6edf3', muted: '#8b949e' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'Inter', headingWeight: 700, headingCase: 'normal' },
      layout: { hero: 'split', productDisplay: 'grid', nav: 'bold', card: 'bordered', sections: ['hero', 'highlights', 'products', 'promo', 'contact'] },
      buttons: { style: 'solid', radius: 8 },
      radius: 10,
      style: { background: 'plain', imageStyle: 'rounded', spacing: 'compact', borders: 'thin', decoration: 'none' },
    },
  },
  {
    key: 'fresh-start',
    name: 'Fresh Start',
    category: 'other',
    description: 'A clean, friendly theme that suits any small business.',
    design: {
      colors: { primary: '#1f6f5c', secondary: '#f4c95d', accent: '#e76f51', background: '#ffffff', surface: '#eef5f2', text: '#18231f', muted: '#66756f' },
      typography: { headingFont: 'Plus Jakarta Sans', bodyFont: 'Plus Jakarta Sans', headingWeight: 700, headingCase: 'normal' },
      layout: { hero: 'centered', productDisplay: 'grid', nav: 'minimal', card: 'elevated', sections: ['hero', 'highlights', 'products', 'about', 'contact'] },
      buttons: { style: 'solid', radius: 10 },
      radius: 14,
      style: { background: 'plain', imageStyle: 'rounded', spacing: 'comfortable', borders: 'none', decoration: 'none' },
    },
  },
];

export const getPresetForCategory = (category) =>
  THEME_PRESETS.find((p) => p.category === category) || THEME_PRESETS.find((p) => p.category === 'other');
