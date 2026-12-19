// Rule-based review of a store's current website. Used two ways:
//  1. as context for Gemini ("here is what looks weak"), and
//  2. as the design review shown when the AI is unavailable.
// It also describes, in plain words, what a new design changes.
import { contrast } from './colors.js';
import { THEME_PRESETS } from '../../data/themePresets.js';
import { DIRECTIONS } from '../../data/designOptions.js';

const TEMPLATE_NAMES = {
  classic: 'Classic', minimal: 'Minimal', editorial: 'Editorial', luxury: 'Luxury', commercial: 'Commercial',
  artistic: 'Artistic', menu: 'Menu-first', showcase: 'Image showcase', bold: 'Bold',
};
export const templateName = (t) => TEMPLATE_NAMES[t] || 'Classic';

const SECTION_NAMES = {
  highlights: 'highlights', categories: 'category tiles', featured: 'a featured-products spotlight', products: 'products',
  promo: 'a promo banner', gallery: 'a photo gallery', story: 'a “how ordering works” section', specs: 'a comparison table',
  marquee: 'a scrolling banner', about: 'an about section', contact: 'contact details',
};

/**
 * @param store        Store document/object (with design, content, logo, banner…)
 * @param productCount number of visible products
 * @returns {{ summary, weaknesses: string[], strengths: string[] }}
 */
export function analyzeStore(store, productCount = 0) {
  const d = store.design || {};
  const layout = d.layout || {};
  const c = d.colors || {};
  const t = d.typography || {};
  const content = store.content || {};
  const weaknesses = [];
  const strengths = [];

  const preset = THEME_PRESETS.find((p) => p.key === store.presetKey);
  const samePreset = Boolean(preset) && JSON.stringify(preset.design.colors) === JSON.stringify(c);
  if (samePreset) weaknesses.push(`It still uses the starter theme — every new ${store.category} store on Moldify starts with this exact look.`);

  if (!layout.template || layout.template === 'classic') {
    weaknesses.push('It uses the basic “classic” page structure, so the layout feels like a generic template rather than a brand.');
  }
  const sections = (layout.sections || []).filter((s) => s !== 'hero');
  if (sections.length <= 3) weaknesses.push(`The homepage has only ${sections.length} sections after the hero, so it feels thin and ends quickly.`);
  if (!store.banner) weaknesses.push('There is no hero photo, so the first thing visitors see is decoration instead of your products.');
  if (!store.logo) weaknesses.push('There is no logo, which makes the brand harder to recognise.');
  if (!content.heroTitle && !store.tagline) weaknesses.push('The main headline is generic — it doesn’t say what makes this business special.');
  if ((store.description || '').length < 80) weaknesses.push('The About text is very short; customers learn little about the business.');
  if (t.headingFont && t.headingFont === t.bodyFont) weaknesses.push('Headings and body text use the same font, so the page has weak visual hierarchy.');
  if (c.text && c.background && contrast(c.text, c.background) < 4.5) weaknesses.push('Some text has low contrast and is hard to read.');
  if (c.primary && c.background && contrast(c.primary, c.background) < 2.5) weaknesses.push('Buttons blend into the background and are easy to miss.');
  if (productCount === 0) weaknesses.push('No products are listed yet, so the product area shows “coming soon”.');

  if (store.logo) strengths.push('A logo is in place.');
  if (c.text && c.background && contrast(c.text, c.background) >= 7) strengths.push('Text is very easy to read.');
  if (store.contact?.phone || store.contact?.whatsapp) strengths.push('Customers can call or WhatsApp the business directly.');
  if ((store.description || '').length >= 120) strengths.push('There is a good description of the business.');
  if (layout.template && layout.template !== 'classic') strengths.push(`It already uses a distinctive ${templateName(layout.template)} layout.`);

  const summary = weaknesses.length >= 4
    ? 'The store works, but it looks like a starting template. A redesign can give it a clear identity.'
    : weaknesses.length
      ? 'The store has a solid base. A few changes would make it look more professional and distinctive.'
      : 'The store already looks polished. New directions can still offer a fresh look.';

  return { summary, weaknesses: weaknesses.slice(0, 6), strengths: strengths.slice(0, 4) };
}

// Plain-English list of what `next` changes compared with `current`
export function describeChanges(current = {}, next = {}, direction) {
  const out = [];
  const cl = current.layout || {};
  const nl = next.layout || {};
  if ((cl.template || 'classic') !== nl.template) {
    out.push(`New page structure: ${templateName(cl.template)} → ${templateName(nl.template)} (different navigation, hero and page rhythm).`);
  }
  const ct = current.typography || {};
  const nt = next.typography || {};
  if (ct.headingFont !== nt.headingFont || ct.bodyFont !== nt.bodyFont) {
    out.push(`New typography: ${nt.headingFont} headings with ${nt.bodyFont} text.`);
  }
  if ((current.colors || {}).primary !== (next.colors || {}).primary || (current.colors || {}).background !== (next.colors || {}).background) {
    out.push('A new colour palette for buttons, backgrounds and accents.');
  }
  if (cl.productDisplay !== nl.productDisplay) out.push(`Products shown as a ${nl.productDisplay === 'menu' ? 'menu with categories' : nl.productDisplay} instead of a ${cl.productDisplay || 'grid'}.`);
  const added = (nl.sections || []).filter((s) => !(cl.sections || []).includes(s) && SECTION_NAMES[s]);
  if (added.length) out.push(`Adds ${added.map((s) => SECTION_NAMES[s]).join(', ')}.`);
  const cs = current.style || {};
  const ns = next.style || {};
  if (cs.imageStyle !== ns.imageStyle || cs.background !== ns.background) out.push(`${ns.imageStyle[0].toUpperCase()}${ns.imageStyle.slice(1)} image frames on a ${ns.background} background.`);
  if (cs.spacing !== ns.spacing) out.push(`${ns.spacing[0].toUpperCase()}${ns.spacing.slice(1)} spacing between sections.`);
  if (direction && DIRECTIONS[direction]) out.unshift(`Direction: ${DIRECTIONS[direction].label}.`);
  return out.slice(0, 6);
}
