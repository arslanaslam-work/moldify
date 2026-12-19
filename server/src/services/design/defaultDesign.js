// The first design a new store gets. Instead of one fixed starter theme per
// category (which made every bakery look the same), it picks one of the
// design-library directions that suit the category and the owner's own
// words, seeded by the store's link — so two stores in the same category
// start from different layouts, palettes and fonts, and the result is stable.
import { generateFallbackDesigns } from './fallbackDesigns.js';

const hashString = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// Small deterministic random generator (mulberry32)
const seededRandom = (seed) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export function defaultDesignFor(store) {
  const seed = hashString(`${store.slug}|${store.name}`);
  const brief = {
    category: store.category,
    description: [store.businessType, store.tagline, store.description].filter(Boolean).join('. '),
    personality: [],
    style: '',
    colors: '',
    audience: '',
  };
  const options = generateFallbackDesigns(brief, { count: 3, rand: seededRandom(seed) });
  const pick = options[seed % options.length];
  return { name: pick.name, summary: pick.summary, direction: pick.direction, design: pick.design, rationale: pick.rationale };
}
