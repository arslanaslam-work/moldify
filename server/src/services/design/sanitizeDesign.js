// Validates and repairs a design config before it is saved or applied.
// AI output is never trusted as-is: every field is checked against the
// allowed options, numbers are clamped, and colours are fixed so text
// stays readable (WCAG contrast).
import {
  FONT_LIST, FONTS, HERO_STYLES, PRODUCT_DISPLAYS, NAV_STYLES, CARD_STYLES, BUTTON_STYLES,
  HEADING_WEIGHTS, HEADING_CASES, SECTION_TYPES, BACKGROUNDS, IMAGE_STYLES, SPACINGS, BORDERS, DECORATIONS, TEMPLATES,
} from '../../data/designOptions.js';
import { normalizeHex, contrast, ensureContrast, mix } from './colors.js';

export const BASE_DESIGN = {
  colors: {
    primary: '#111111', secondary: '#d9d6cf', accent: '#c4522c',
    background: '#ffffff', surface: '#f4f4f2', text: '#141414', muted: '#6f6f6f',
  },
  typography: { headingFont: 'Instrument Serif', bodyFont: 'Inter', headingWeight: 400, headingCase: 'normal' },
  layout: { template: 'classic', hero: 'centered', productDisplay: 'grid', nav: 'minimal', card: 'flat', sections: ['hero', 'products', 'about', 'contact'] },
  buttons: { style: 'solid', radius: 8 },
  radius: 12,
  style: { background: 'plain', imageStyle: 'rounded', spacing: 'comfortable', borders: 'none', decoration: 'none' },
};

const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const clampInt = (value, min, max, fallback) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

// Case-insensitive font match; unknown fonts get a same-kind replacement
function pickFont(name, fallback) {
  if (typeof name !== 'string') return fallback;
  const exact = FONTS.find((f) => f.toLowerCase() === name.trim().toLowerCase());
  if (exact) return exact;
  const kind = /serif|garamond|playfair|didot|bodoni|georgia/i.test(name) && !/sans/i.test(name) ? 'serif' : 'sans';
  return FONT_LIST[fallback] === kind ? fallback : kind === 'serif' ? 'Fraunces' : 'Inter';
}

export function cleanSections(list) {
  const valid = Array.isArray(list) ? list.filter((s) => SECTION_TYPES.includes(s)) : [];
  const middle = [...new Set(valid)].filter((s) => s !== 'hero' && s !== 'contact');
  if (!middle.includes('products')) middle.unshift('products');
  return ['hero', ...middle.slice(0, 7), 'contact'];
}

/**
 * @param raw   anything (AI output, request body)
 * @param base  values used for missing/invalid fields
 * @returns { design, fixes } — fixes lists what had to be repaired
 */
export function sanitizeDesign(raw = {}, base = BASE_DESIGN) {
  const fixes = [];
  const r = raw && typeof raw === 'object' ? raw : {};
  const rc = r.colors || {};
  const rt = r.typography || {};
  const rl = r.layout || {};
  const rb = r.buttons || {};
  const rs = r.style || {};

  // ---- Colours ----
  const colors = {};
  Object.keys(BASE_DESIGN.colors).forEach((k) => {
    const v = normalizeHex(rc[k]);
    if (!v) fixes.push(`colors.${k} was missing or invalid`);
    colors[k] = v || base.colors?.[k] || BASE_DESIGN.colors[k];
  });

  // Readability rules
  if (contrast(colors.text, colors.background) < 4.5) {
    colors.text = ensureContrast(colors.text, colors.background, 7);
    fixes.push('text colour darkened/lightened for readability');
  }
  if (contrast(colors.muted, colors.background) < 3) {
    colors.muted = ensureContrast(mix(colors.text, colors.background, 0.4), colors.background, 3.2);
    fixes.push('muted colour adjusted for readability');
  }
  if (contrast(colors.primary, colors.background) < 2.2) {
    colors.primary = ensureContrast(colors.primary, colors.background, 3);
    fixes.push('primary colour adjusted so buttons stand out');
  }
  if (contrast(colors.surface, colors.background) > 6) {
    colors.surface = mix(colors.background, colors.text, 0.06);
    fixes.push('surface colour softened');
  }

  // ---- Typography ----
  const typography = {
    headingFont: pickFont(rt.headingFont, base.typography?.headingFont || 'Instrument Serif'),
    bodyFont: pickFont(rt.bodyFont, base.typography?.bodyFont || 'Inter'),
    headingWeight: HEADING_WEIGHTS.includes(Number(rt.headingWeight)) ? Number(rt.headingWeight) : 600,
    headingCase: oneOf(rt.headingCase, HEADING_CASES, 'normal'),
  };
  // Display serifs look wrong when forced bold
  if (['Instrument Serif', 'DM Serif Display'].includes(typography.headingFont)) typography.headingWeight = 400;

  // ---- Layout ----
  const layout = {
    template: oneOf(rl.template, TEMPLATES, base.layout?.template || 'classic'),
    hero: oneOf(rl.hero, HERO_STYLES, base.layout?.hero || 'centered'),
    productDisplay: oneOf(rl.productDisplay, PRODUCT_DISPLAYS, base.layout?.productDisplay || 'grid'),
    nav: oneOf(rl.nav, NAV_STYLES, base.layout?.nav || 'minimal'),
    card: oneOf(rl.card, CARD_STYLES, base.layout?.card || 'flat'),
    sections: cleanSections(rl.sections || base.layout?.sections),
  };

  const buttons = {
    style: oneOf(rb.style, BUTTON_STYLES, base.buttons?.style || 'solid'),
    radius: clampInt(rb.radius, 0, 40, base.buttons?.radius ?? 8),
  };
  if (buttons.style === 'pill') buttons.radius = 40;

  const style = {
    background: oneOf(rs.background, BACKGROUNDS, base.style?.background || 'plain'),
    imageStyle: oneOf(rs.imageStyle, IMAGE_STYLES, base.style?.imageStyle || 'rounded'),
    spacing: oneOf(rs.spacing, SPACINGS, base.style?.spacing || 'comfortable'),
    borders: oneOf(rs.borders, BORDERS, base.style?.borders || 'none'),
    decoration: oneOf(rs.decoration, DECORATIONS, base.style?.decoration || 'none'),
  };

  return {
    design: { colors, typography, layout, buttons, radius: clampInt(r.radius, 0, 32, base.radius ?? 12), style },
    fixes,
  };
}

// Short "fingerprint" of a layout: two designs with the same one look alike
export const layoutSignature = (d) =>
  [d.layout.template, d.layout.hero, d.layout.productDisplay, d.style.imageStyle, d.layout.sections.join('>')].join('|');

/**
 * Makes sure a set of variations is genuinely different — not one template
 * in three colours. Duplicate heroes/product displays/fonts are swapped
 * for unused ones.
 */
export function diversify(designs, alternatives = []) {
  const usedTemplate = new Set();
  const usedHero = new Set();
  const usedDisplay = new Set();
  const usedFonts = new Set();
  return designs.map((d, i) => {
    const out = structuredClone(d);
    // Different page structures first — that's what makes stores look different
    if (usedTemplate.has(out.layout.template)) {
      const options = [...(alternatives[i] || []), ...TEMPLATES.filter((t) => t !== 'classic')];
      out.layout.template = options.find((t) => !usedTemplate.has(t)) || out.layout.template;
    }
    usedTemplate.add(out.layout.template);
    if (usedHero.has(out.layout.hero)) out.layout.hero = HERO_STYLES.find((h) => !usedHero.has(h)) || out.layout.hero;
    if (usedDisplay.has(out.layout.productDisplay)) {
      out.layout.productDisplay = PRODUCT_DISPLAYS.find((p) => !usedDisplay.has(p)) || out.layout.productDisplay;
    }
    if (usedFonts.has(out.typography.headingFont)) {
      const kind = FONT_LIST[out.typography.headingFont];
      const alt = FONTS.find((f) => FONT_LIST[f] === kind && !usedFonts.has(f) && f !== out.typography.bodyFont);
      if (alt) out.typography.headingFont = alt;
    }
    usedHero.add(out.layout.hero);
    usedDisplay.add(out.layout.productDisplay);
    usedFonts.add(out.typography.headingFont);
    return sanitizeDesign(out, out).design;
  });
}

// ---------- Copy suggested by the AI ----------
// Short, factual text only: no invented awards, years, ratings or discounts.
const RISKY = /(award|best in|#\s?1|no\.?\s?1|since\s+\d{4}|\d+\s?%|percent|discount|sale|off\b|guarantee|certified|rated|stars?\b|years? of)/i;

export function sanitizeContent(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const clean = (v, max) => {
    if (typeof v !== 'string') return '';
    const t = v.replace(/\s+/g, ' ').trim().slice(0, max);
    return RISKY.test(t) ? '' : t;
  };
  const content = {
    heroTitle: clean(raw.heroTitle, 90),
    heroSubtitle: clean(raw.heroSubtitle, 200),
    announcement: clean(raw.announcement, 100),
  };
  return content.heroTitle || content.heroSubtitle || content.announcement ? content : null;
}
