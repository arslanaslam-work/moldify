// Predefined design suggestions — used when Gemini is not configured, is
// unavailable, or the free quota is used up.
//
// Not a fixed list of templates: it combines a library of colour palettes,
// font pairings and layout "recipes", scores each against the owner's brief
// (category, personality, style, colour wishes, logo colours) and assembles
// different, complete designs that still fit the business.
import { sanitizeDesign } from './sanitizeDesign.js';
import { describeChanges } from './analyzeStore.js';
import { DIRECTIONS, DIRECTION_KEYS, CATEGORY_DIRECTIONS } from '../../data/designOptions.js';
import { normalizeHex, saturation, contrast } from './colors.js';

const P = (name, tags, [primary, secondary, accent, background, surface, text, muted], why) => ({
  name, tags, why, colors: { primary, secondary, accent, background, surface, text, muted },
});

export const PALETTES = [
  P('Ink & Linen', ['minimal', 'editorial', 'fashion', 'elegant', 'black', 'white', 'modern'], ['#111111', '#d9d6cf', '#b89b72', '#ffffff', '#efeeea', '#111111', '#77746f'], 'Black and linen keep the focus on your products, like a gallery wall.'),
  P('Terracotta Table', ['warm', 'food', 'bold', 'red', 'orange', 'traditional', 'vibrant'], ['#b3401f', '#e9a23b', '#2f4a3a', '#fff8f1', '#f6e7d8', '#2a1a12', '#7a6152'], 'Warm reds and saffron feel appetising and welcoming.'),
  P('Cocoa Cream', ['warm', 'cozy', 'brown', 'cream', 'pink', 'soft', 'food'], ['#6b3e26', '#f2b5c4', '#d98e48', '#fdf6ec', '#f7e9d7', '#3b2418', '#8c6f5e'], 'Cream and cocoa with a pink accent feel fresh-baked and homely.'),
  P('Lavender Yarn', ['pastel', 'soft', 'handmade', 'purple', 'playful', 'calm'], ['#7a5c99', '#9cc5a1', '#f0a37f', '#fbf7f2', '#efe6f5', '#3a3042', '#857a8c'], 'Soft lavender and sage feel gentle and handmade.'),
  P('Blush Ritual', ['feminine', 'elegant', 'pink', 'beauty', 'soft', 'calm', 'luxury'], ['#9b4d5c', '#e8c4bd', '#c9a66b', '#fbf3f1', '#f3e1dc', '#3d2327', '#8f6f72'], 'Blush and rose-gold tones feel gentle and premium.'),
  P('Circuit Night', ['techy', 'dark', 'blue', 'modern', 'bold'], ['#3b82f6', '#22d3ee', '#a3e635', '#0d1117', '#161b22', '#e6edf3', '#8b949e'], 'A dark base with electric blue reads as modern tech.'),
  P('Sage Garden', ['natural', 'earthy', 'green', 'calm', 'fresh'], ['#3f5e4b', '#cfdcc6', '#d39a5c', '#f7f8f3', '#e6ece0', '#1e2a22', '#6c786f'], 'Sage greens feel natural, calm and trustworthy.'),
  P('Candy Pop', ['playful', 'vibrant', 'pink', 'yellow', 'kids', 'bold'], ['#e0457b', '#ffd166', '#06b6d4', '#fffafc', '#ffe4ef', '#2b1b24', '#8a6a78'], 'Bright candy colours feel fun and full of energy.'),
  P('Midnight Cocoa', ['dark', 'luxury', 'gold', 'brown', 'elegant'], ['#e8c48f', '#4a3326', '#c97b5a', '#1e1612', '#2b201a', '#f5ebe0', '#b9a593'], 'Deep cocoa with warm gold feels rich and special-occasion.'),
  P('Ocean Breeze', ['fresh', 'calm', 'blue', 'teal', 'modern'], ['#1f6f8b', '#a7d8de', '#f4a259', '#f7fbfc', '#e3f1f4', '#14303a', '#5f7b85'], 'Cool blues feel clean, fresh and reliable.'),
  P('Concrete Orange', ['bold', 'edgy', 'orange', 'modern', 'fashion', 'vibrant'], ['#ff4d00', '#1a1a1a', '#c6ff00', '#f0efeb', '#e2e0da', '#121212', '#5f5d58'], 'Concrete grey with a loud orange feels urban and confident.'),
  P('Mint Parlour', ['fresh', 'pastel', 'green', 'mint', 'soft', 'food'], ['#2f8f83', '#ffd6e0', '#f2b880', '#fbfdf9', '#e6f4ef', '#1d3330', '#6b807b'], 'Mint and strawberry pink feel light and sweet.'),
  P('Gold Noir', ['luxury', 'dark', 'gold', 'black', 'elegant'], ['#c9a227', '#2a2a2a', '#e8e1d4', '#0f0f0f', '#1b1b1b', '#f3efe6', '#a39e94'], 'Black and gold signal luxury and exclusivity.'),
  P('Sand Dune', ['earthy', 'natural', 'vintage', 'brown', 'calm', 'handmade'], ['#7b5e45', '#d8c3a5', '#8a9a5b', '#f6f1ea', '#ebe2d6', '#2e261f', '#85776a'], 'Sandy neutrals tell a slow, natural, handmade story.'),
  P('Sunny Citrus', ['warm', 'vibrant', 'yellow', 'orange', 'fresh', 'food', 'playful'], ['#d9641e', '#ffe08a', '#2a9d8f', '#fffdf6', '#fff1cf', '#2b2112', '#7f6c4f'], 'Sunny citrus tones feel cheerful and fresh.'),
  P('Navy Classic', ['traditional', 'modern', 'blue', 'navy', 'calm'], ['#1d3557', '#a8dadc', '#e63946', '#f8f9fb', '#e9eef4', '#14213d', '#5c677d'], 'Navy with a red accent feels dependable and classic.'),
];

const F = (name, tags, headingFont, bodyFont, headingWeight, headingCase = 'normal') => ({
  name, tags, headingFont, bodyFont, headingWeight, headingCase,
});

export const FONT_PAIRS = [
  F('Editorial', ['editorial', 'minimal', 'elegant', 'fashion'], 'Instrument Serif', 'Inter', 400),
  F('Classic', ['traditional', 'food', 'elegant', 'luxury'], 'Playfair Display', 'DM Sans', 700),
  F('Soft serif', ['cozy', 'warm', 'soft', 'food'], 'Fraunces', 'Nunito', 600),
  F('Rounded', ['playful', 'pastel', 'handmade', 'kids', 'soft'], 'Quicksand', 'Nunito', 700),
  F('Graceful', ['feminine', 'elegant', 'beauty', 'luxury', 'calm'], 'Cormorant Garamond', 'Jost', 600),
  F('Tech', ['techy', 'modern', 'bold'], 'Space Grotesk', 'Inter', 700),
  F('Poster', ['bold', 'edgy', 'fashion', 'vibrant'], 'Syne', 'Inter', 700, 'uppercase'),
  F('Friendly', ['fresh', 'modern', 'calm', 'playful'], 'Outfit', 'Outfit', 700),
  F('Vintage', ['vintage', 'traditional', 'food', 'warm'], 'DM Serif Display', 'DM Sans', 400),
  F('Literary', ['natural', 'earthy', 'calm', 'handmade'], 'Lora', 'Poppins', 600),
  F('Clean', ['minimal', 'modern', 'fresh'], 'Plus Jakarta Sans', 'Plus Jakarta Sans', 700),
];

// One recipe per page structure: the layout, rhythm and visual style that
// make that structure look its best. Colours and fonts are chosen separately.
const R = (template, name, tags, layout, buttons, radius, style, why) => ({
  template, name, tags, layout: { template, ...layout }, buttons, radius, style, why,
});

export const TEMPLATE_RECIPES = {
  minimal: R('minimal', 'Quiet Gallery', ['minimal', 'modern', 'fresh', 'fashion'],
    { hero: 'centered', productDisplay: 'grid', nav: 'minimal', card: 'flat', sections: ['hero', 'products', 'categories', 'about', 'contact'] },
    { style: 'solid', radius: 2 }, 0,
    { background: 'plain', imageStyle: 'square', spacing: 'airy', borders: 'none', decoration: 'none' },
    'A calm, minimal structure with lots of white space, so your products are the hero.'),
  editorial: R('editorial', 'Magazine', ['editorial', 'fashion', 'elegant', 'luxury'],
    { hero: 'editorial', productDisplay: 'masonry', nav: 'centered', card: 'flat', sections: ['hero', 'featured', 'products', 'gallery', 'about', 'contact'] },
    { style: 'outline', radius: 0 }, 0,
    { background: 'plain', imageStyle: 'square', spacing: 'airy', borders: 'thin', decoration: 'lines' },
    'A magazine-style masthead, numbered sections and a lookbook grid tell your story like a fashion editorial.'),
  luxury: R('luxury', 'Maison', ['luxury', 'elegant', 'dark', 'beauty', 'calm'],
    { hero: 'fullBleed', productDisplay: 'grid', nav: 'centered', card: 'flat', sections: ['hero', 'featured', 'products', 'story', 'about', 'contact'] },
    { style: 'outline', radius: 0 }, 0,
    { background: 'plain', imageStyle: 'arch', spacing: 'airy', borders: 'thin', decoration: 'lines' },
    'A tall cinematic hero, centred navigation and slow, spacious sections feel premium and exclusive.'),
  commercial: R('commercial', 'Storefront Pro', ['modern', 'techy', 'bold', 'fresh'],
    { hero: 'split', productDisplay: 'grid', nav: 'bold', card: 'bordered', sections: ['hero', 'categories', 'products', 'specs', 'highlights', 'promo', 'contact'] },
    { style: 'solid', radius: 8 }, 10,
    { background: 'plain', imageStyle: 'rounded', spacing: 'compact', borders: 'thin', decoration: 'none' },
    'A shop-first layout with search, category navigation, side promos and comparison — built to help people buy.'),
  artistic: R('artistic', 'Craft Studio', ['handmade', 'playful', 'pastel', 'soft', 'kids'],
    { hero: 'centered', productDisplay: 'masonry', nav: 'centered', card: 'bordered', sections: ['hero', 'gallery', 'products', 'story', 'about', 'contact'] },
    { style: 'solid', radius: 40 }, 22,
    { background: 'dots', imageStyle: 'polaroid', spacing: 'comfortable', borders: 'thin', decoration: 'shapes' },
    'A collage-style hero, polaroid photos and hand-drawn touches give a creative, handmade personality.'),
  menu: R('menu', 'Dining Room', ['food', 'warm', 'traditional', 'bold'],
    { hero: 'fullBleed', productDisplay: 'menu', nav: 'minimal', card: 'flat', sections: ['hero', 'featured', 'products', 'promo', 'about', 'contact'] },
    { style: 'solid', radius: 4 }, 8,
    { background: 'gradient', imageStyle: 'rounded', spacing: 'comfortable', borders: 'thin', decoration: 'none' },
    'A full-bleed food hero, a featured-dishes spotlight and a real menu grouped by category — like a great restaurant site.'),
  showcase: R('showcase', 'Lookbook', ['fresh', 'calm', 'modern', 'beauty', 'food'],
    { hero: 'fullBleed', productDisplay: 'carousel', nav: 'minimal', card: 'flat', sections: ['hero', 'featured', 'gallery', 'products', 'about', 'contact'] },
    { style: 'pill', radius: 40 }, 6,
    { background: 'plain', imageStyle: 'rounded', spacing: 'airy', borders: 'none', decoration: 'none' },
    'Big, image-led storytelling: a full-screen hero, alternating photo rows and a swipeable product strip.'),
  bold: R('bold', 'Loud & Proud', ['bold', 'vibrant', 'playful', 'edgy'],
    { hero: 'editorial', productDisplay: 'grid', nav: 'bold', card: 'bordered', sections: ['hero', 'marquee', 'products', 'promo', 'categories', 'about', 'contact'] },
    { style: 'solid', radius: 0 }, 0,
    { background: 'plain', imageStyle: 'square', spacing: 'compact', borders: 'bold', decoration: 'shapes' },
    'Huge type, colour-blocked sections, a scrolling ticker and chunky cards — impossible to ignore.'),
  classic: R('classic', 'Classic', ['fresh', 'modern', 'warm'],
    { hero: 'split', productDisplay: 'grid', nav: 'minimal', card: 'elevated', sections: ['hero', 'highlights', 'products', 'about', 'contact'] },
    { style: 'pill', radius: 40 }, 14,
    { background: 'gradient', imageStyle: 'rounded', spacing: 'comfortable', borders: 'none', decoration: 'shapes' },
    'A familiar, friendly layout with a split hero and highlights.'),
};

// Kept for older imports
export const RECIPES = Object.values(TEMPLATE_RECIPES);

// What each category usually wants (used when the brief is short)
const CATEGORY_TAGS = {
  restaurant: ['warm', 'food', 'bold', 'vibrant'],
  clothing: ['editorial', 'minimal', 'fashion', 'elegant'],
  bakery: ['warm', 'cozy', 'pastel', 'soft', 'food'],
  crochet: ['soft', 'pastel', 'handmade', 'playful'],
  beauty: ['elegant', 'feminine', 'soft', 'calm', 'beauty'],
  electronics: ['techy', 'modern', 'dark', 'bold'],
  jewellery: ['luxury', 'elegant', 'gold', 'editorial'],
  home: ['natural', 'earthy', 'calm', 'minimal'],
  stationery: ['playful', 'vibrant', 'pastel', 'fresh'],
  fitness: ['bold', 'vibrant', 'modern', 'dark'],
  services: ['fresh', 'modern', 'calm', 'minimal'],
  other: ['fresh', 'modern', 'minimal'],
};

// Words owners use -> our tags
const WORD_TAGS = {
  warm: ['warm'], cozy: ['cozy', 'warm'], cosy: ['cozy', 'warm'], playful: ['playful'], fun: ['playful', 'vibrant'],
  elegant: ['elegant'], luxurious: ['luxury', 'elegant'], luxury: ['luxury'], premium: ['luxury', 'editorial'],
  bold: ['bold'], minimal: ['minimal'], clean: ['minimal', 'fresh'], natural: ['natural', 'earthy'], organic: ['natural', 'earthy'],
  friendly: ['playful', 'warm'], modern: ['modern'], traditional: ['traditional'], classic: ['traditional', 'vintage'],
  vintage: ['vintage'], rustic: ['earthy', 'vintage', 'handmade'], handmade: ['handmade'], soft: ['soft'], calm: ['calm'],
  vibrant: ['vibrant'], colourful: ['vibrant', 'playful'], colorful: ['vibrant', 'playful'], dark: ['dark'],
  editorial: ['editorial'], edgy: ['edgy', 'bold'], street: ['edgy', 'bold', 'fashion'], cute: ['playful', 'pastel', 'kids'],
  feminine: ['feminine'], kids: ['kids', 'playful'], tech: ['techy'], fresh: ['fresh'], pastel: ['pastel', 'soft'],
  // colours
  pink: ['pink'], green: ['green'], blue: ['blue'], purple: ['purple'], lavender: ['purple'], red: ['red'], orange: ['orange'],
  yellow: ['yellow'], brown: ['brown'], black: ['black'], white: ['white'], gold: ['gold'], cream: ['cream'], beige: ['cream'],
  teal: ['teal'], navy: ['navy'], mint: ['mint', 'green'], earthy: ['earthy'],
  // kinds of business (for "Other" stores described in the owner's words)
  jewel: ['luxury', 'elegant', 'gold'], gold: ['gold', 'luxury'], silver: ['elegant', 'minimal'], wood: ['earthy', 'natural'],
  furniture: ['earthy', 'natural', 'calm'], decor: ['calm', 'natural', 'editorial'], gift: ['playful', 'warm'],
  stationery: ['playful', 'pastel'], book: ['vintage', 'calm'], gym: ['bold', 'dark'], fitness: ['bold', 'vibrant'], yoga: ['calm', 'natural'],
  plant: ['green', 'natural'], flower: ['soft', 'pink', 'natural'], pet: ['playful', 'warm'], toy: ['playful', 'kids', 'vibrant'],
  salon: ['elegant', 'soft'], tailor: ['editorial', 'traditional'], print: ['bold', 'vibrant'], tea: ['earthy', 'calm'], coffee: ['brown', 'warm'],
};

export function briefTags({ category, personality = [], style = '', description = '', colors = '', audience = '' }) {
  const tags = [...(CATEGORY_TAGS[category] || CATEGORY_TAGS.other)];
  const text = [...personality, style, description, colors, audience].join(' ').toLowerCase();
  Object.entries(WORD_TAGS).forEach(([word, mapped]) => {
    if (new RegExp(`\\b${word}`).test(text)) tags.push(...mapped);
  });
  return tags;
}

// How well an item's tags match the brief (+ a little randomness so "regenerate" gives new ideas)
const score = (item, tags, jitter = 0.6, rand = Math.random) => item.tags.reduce((s, t) => s + tags.filter((x) => x === t).length, 0) + rand() * jitter;

// Logo colours: the 1st variation is built around the logo, the 2nd uses it
// as an accent, the rest stay as contrasting directions.
function applyLogoColors(colors, logoColors, index) {
  const usable = logoColors
    .map(normalizeHex)
    .filter(Boolean)
    .filter((c) => contrast(c, colors.background) >= 2.2)
    .sort((a, b) => saturation(b) - saturation(a));
  if (!usable.length || index > 1) return colors;
  if (index === 0) return { ...colors, primary: usable[0], accent: usable[1] || colors.accent };
  return { ...colors, accent: usable[0] };
}

/**
 * @returns [{ name, summary, rationale[], design }]
 */

/**
 * Builds `count` complete designs, one per design direction.
 * @param brief  { category, personality, style, description, colors, logoColors }
 * @param opts   { count, exclude: names to avoid, directions: direction keys, current: current design }
 * @returns [{ name, direction, summary, rationale[], changes[], content: null, design }]
 */
export function generateFallbackDesigns(brief, { count = 3, exclude = [], directions = [], current = null, rand = Math.random } = {}) {
  const tags = briefTags(brief);
  const excluded = new Set(exclude.map((n) => n.toLowerCase()));

  // Which directions to explore: the owner's choice, then good ones for the category
  const wanted = [...directions, ...(CATEGORY_DIRECTIONS[brief.category] || CATEGORY_DIRECTIONS.other), ...DIRECTION_KEYS]
    .filter((d, i, all) => DIRECTIONS[d] && all.indexOf(d) === i);

  const results = [];
  const usedTemplates = new Set();
  const usedPalettes = new Set();
  const usedFonts = new Set();

  for (const direction of wanted) {
    if (results.length >= count) break;
    const dir = DIRECTIONS[direction];
    const template = dir.templates.find((t) => !usedTemplates.has(t));
    if (!template) continue;
    const recipe = TEMPLATE_RECIPES[template];
    const moodTags = [...tags, ...dir.tags, ...recipe.tags];

    // score once per item so the (seeded) randomness is stable during the sort
    const paletteScores = new Map(PALETTES.map((p) => [p.name, score(p, moodTags, 1.6, rand)]));
    const palette = [...PALETTES]
      .sort((a, b) => paletteScores.get(b.name) - paletteScores.get(a.name))
      .find((p) => !usedPalettes.has(p.name) && !excluded.has(`${p.name} · ${recipe.name}`.toLowerCase()));
    const fontScores = new Map(FONT_PAIRS.map((f) => [f.name, score(f, [...dir.tags, ...recipe.tags], 1.2, rand)]));
    const font = [...FONT_PAIRS].sort((a, b) => fontScores.get(b.name) - fontScores.get(a.name)).find((f) => !usedFonts.has(f.name)) || FONT_PAIRS[0];
    if (!palette) continue;

    usedTemplates.add(template);
    usedPalettes.add(palette.name);
    usedFonts.add(font.name);

    const index = results.length;
    const colors = brief.logoColors?.length ? applyLogoColors(palette.colors, brief.logoColors, index) : palette.colors;
    const { design } = sanitizeDesign({
      colors,
      typography: { headingFont: font.headingFont, bodyFont: font.bodyFont, headingWeight: font.headingWeight, headingCase: font.headingCase },
      layout: recipe.layout,
      buttons: recipe.buttons,
      radius: recipe.radius,
      style: recipe.style,
    });

    results.push({
      name: `${palette.name} · ${recipe.name}`,
      direction,
      summary: recipe.why,
      rationale: [
        palette.why +
          (brief.logoColors?.length && index === 0 ? ' Built around your logo’s main colour.' : '') +
          (brief.logoColors?.length && index === 1 ? ' Your logo colour appears as the accent.' : ''),
        `${font.headingFont} headings with ${font.bodyFont} text — a ${font.name.toLowerCase()} pairing.`,
        recipe.why,
      ],
      changes: current ? describeChanges(current, design, direction) : [`Direction: ${dir.label}.`],
      content: null,
      design,
    });
  }
  return results;
}
