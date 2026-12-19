// Talks to Google Gemini (free tier) and asks for complete design configs
// as structured JSON. Only the backend ever sees the API key.
import { GoogleGenAI } from '@google/genai';
import config from '../../config/env.js';
import {
  FONTS, HERO_STYLES, PRODUCT_DISPLAYS, NAV_STYLES, CARD_STYLES, BUTTON_STYLES, HEADING_WEIGHTS, HEADING_CASES,
  SECTION_TYPES, BACKGROUNDS, IMAGE_STYLES, SPACINGS, BORDERS, DECORATIONS, TEMPLATES, DIRECTIONS, DIRECTION_KEYS,
} from '../../data/designOptions.js';

// Why the AI couldn't be used — the assistant turns this into a friendly notice
export class AiUnavailableError extends Error {
  constructor(reason, message) {
    super(message);
    this.reason = reason; // not_configured | invalid_key | quota | unavailable | invalid_response | blocked
  }
}

let client = null;
const getClient = () => {
  if (!client) client = new GoogleGenAI({ apiKey: config.gemini.apiKey });
  return client;
};

// Short pause after a 429 so we don't hammer the free quota
let cooldownUntil = 0;
export const aiCooldownSeconds = () => Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));

// ---------- JSON schema the model must follow ----------
const str = (description, extra = {}) => ({ type: 'string', description, ...extra });
const hexColor = (description) => str(`${description}. Hex colour like #1a2b3c`);

export function buildResponseSchema(count, { withAnalysis = false } = {}) {
  const design = {
    type: 'object',
    properties: {
      colors: {
        type: 'object',
        properties: {
          primary: hexColor('Main brand colour: buttons, key accents'),
          secondary: hexColor('Supporting colour for image tiles and highlights'),
          accent: hexColor('Small pops of colour: badges, decorative lines'),
          background: hexColor('Page background'),
          surface: hexColor('Cards and section backgrounds, slightly different from background'),
          text: hexColor('Main text, high contrast with background'),
          muted: hexColor('Secondary text'),
        },
        required: ['primary', 'secondary', 'accent', 'background', 'surface', 'text', 'muted'],
      },
      typography: {
        type: 'object',
        properties: {
          headingFont: str('Heading font', { enum: FONTS }),
          bodyFont: str('Body text font', { enum: FONTS }),
          headingWeight: { type: 'integer', enum: HEADING_WEIGHTS },
          headingCase: str('Heading letter case', { enum: HEADING_CASES }),
        },
        required: ['headingFont', 'bodyFont', 'headingWeight', 'headingCase'],
      },
      layout: {
        type: 'object',
        properties: {
          template: str(
            'Page structure (biggest visual decision): minimal, editorial (magazine), luxury (premium), commercial (shop/tech), artistic (handmade/creative), menu (restaurant), showcase (image-led), bold (colour-blocked), classic',
            { enum: TEMPLATES }
          ),
          hero: str('Hero section design', { enum: HERO_STYLES }),
          productDisplay: str('How products are shown', { enum: PRODUCT_DISPLAYS }),
          nav: str('Navigation style', { enum: NAV_STYLES }),
          card: str('Card style', { enum: CARD_STYLES }),
          sections: {
            type: 'array',
            description: 'Homepage section order. Start with hero, end with contact, include products.',
            items: str('Section', { enum: SECTION_TYPES }),
            minItems: 4,
            maxItems: 7,
          },
        },
        required: ['template', 'hero', 'productDisplay', 'nav', 'card', 'sections'],
      },
      buttons: {
        type: 'object',
        properties: {
          style: str('Button style', { enum: BUTTON_STYLES }),
          radius: { type: 'integer', minimum: 0, maximum: 40 },
        },
        required: ['style', 'radius'],
      },
      radius: { type: 'integer', minimum: 0, maximum: 32, description: 'Corner radius of cards and images in px' },
      style: {
        type: 'object',
        properties: {
          background: str('Page background treatment', { enum: BACKGROUNDS }),
          imageStyle: str('How product images are framed', { enum: IMAGE_STYLES }),
          spacing: str('Whitespace between sections', { enum: SPACINGS }),
          borders: str('Border weight for cards and dividers', { enum: BORDERS }),
          decoration: str('Decorative elements', { enum: DECORATIONS }),
        },
        required: ['background', 'imageStyle', 'spacing', 'borders', 'decoration'],
      },
    },
    required: ['colors', 'typography', 'layout', 'buttons', 'radius', 'style'],
  };

  const schema = {
    type: 'object',
    properties: {
      variations: {
        type: 'array',
        minItems: count,
        maxItems: count,
        items: {
          type: 'object',
          properties: {
            name: str('Short evocative name for this design direction, 2-3 words'),
            direction: str('Which design direction this variation expresses', { enum: DIRECTION_KEYS }),
            summary: str('One sentence describing the look and feel'),
            rationale: {
              type: 'array',
              description: '3 short reasons, in plain friendly English for a non-designer',
              items: { type: 'string' },
              minItems: 2,
              maxItems: 4,
            },
            changes: {
              type: 'array',
              description: 'What this redesign changes compared with the current website, as short plain sentences',
              items: { type: 'string' },
              minItems: 2,
              maxItems: 6,
            },
            content: {
              type: 'object',
              description: 'Suggested homepage copy in this direction’s voice. Facts only from the brief — no invented awards, years, ratings, prices or discounts.',
              properties: {
                heroTitle: str('Main headline, max 60 characters'),
                heroSubtitle: str('One supporting sentence, max 140 characters'),
                announcement: str('Short top-bar message, max 70 characters, e.g. ordering or delivery info'),
              },
              required: ['heroTitle', 'heroSubtitle'],
            },
            design,
          },
          required: ['name', 'direction', 'summary', 'rationale', 'changes', 'content', 'design'],
        },
      },
    },
    required: ['variations'],
  };
  if (withAnalysis) {
    schema.properties.analysis = {
      type: 'object',
      description: 'Your professional review of the CURRENT website before redesigning it',
      properties: {
        summary: str('One or two sentences: overall verdict'),
        weaknesses: { type: 'array', items: { type: 'string' }, minItems: 2, maxItems: 6 },
        strengths: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 4 },
      },
      required: ['summary', 'weaknesses', 'strengths'],
    };
    schema.required.push('analysis');
  }
  return schema;
}

// ---------- Prompt ----------
const DIRECTION_GUIDE = Object.entries(DIRECTIONS)
  .map(([key, d]) => `   - ${key} ("${d.label}"): use template ${d.templates.join(' or ')}`)
  .join('\n');

const SYSTEM_INSTRUCTION = `You are Moldify's creative director and senior web designer. You redesign
small businesses' online stores (many are in Pakistan; prices in PKR) into polished,
professional, clearly branded websites. You reply ONLY with JSON matching the schema.

How Moldify renders a design: "layout.template" chooses the whole page structure —
navigation, hero, product presentation and page rhythm. It is the most important choice:
  - minimal: quiet, airy, big statement headline, product grid with lots of white space
  - editorial: magazine masthead, giant serif headline over an image, numbered sections, lookbook grid
  - luxury: centred logo, tall cinematic hero, hairline details, slow spacious sections
  - commercial: search bar, category navigation, promo tiles, dense product cards, comparison table
  - artistic: collage hero with tilted photos, wavy dividers, stickers, handmade feel
  - menu: restaurant site — full-bleed food hero, featured dishes, menu grouped by category
  - showcase: image-led — full-screen hero, alternating photo/text rows, swipeable products
  - bold: huge type, colour-blocked sections, scrolling ticker, chunky bordered cards
  - classic: the basic Moldify layout (avoid unless it truly fits)

Rules:
1. Each variation follows ONE design direction and its template:
${DIRECTION_GUIDE}
   Variations must use DIFFERENT templates and feel like different agencies designed them:
   different structure, typography, palette, image style, spacing and section order.
2. A redesign must be substantial — never just new colours. Fix the weaknesses of the
   current site: hierarchy, spacing, hero, product presentation and section arrangement.
3. Fit the business: restaurants need appetising, menu-first pages; clothing needs editorial
   or bold fashion layouts; bakeries feel warm and inviting; handmade shops feel artistic
   and personal; electronics need clean commercial layouts with categories and comparison;
   beauty needs elegant, premium presentation.
4. Colours are hex. Text on background needs at least 4.5:1 contrast; the primary colour must
   stand out as a button. Dark themes are welcome when they suit the brand.
5. If a logo image or logo colours are given, at least one variation is built around them.
6. Only use the allowed fonts. Pair a characterful heading font with a readable body font.
   Instrument Serif and DM Serif Display use headingWeight 400.
7. Sections: start with "hero", end with "contact", include "products", 5–8 in total.
   "specs" suits electronics, "categories" suits shops with several product types,
   "featured" spotlights best items, "story" explains how ordering works, "marquee" is a
   scrolling ticker (bold layouts), "gallery" shows photos.
8. Copy (content): write in the business's voice, using only facts from the brief. Never
   invent awards, founding years, ratings, prices, discounts or guarantees.
9. Rationale and changes are written for a shop owner, plainly and specifically.`;

function summarizeDesign(d = {}) {
  const l = d.layout || {};
  const t = d.typography || {};
  return {
    template: l.template || 'classic',
    hero: l.hero,
    productDisplay: l.productDisplay,
    sections: l.sections,
    fonts: `${t.headingFont} / ${t.bodyFont}`,
    colors: d.colors,
    style: d.style,
  };
}

function buildPrompt({ brief, store, count, exclude, mode, directions, analysis, productSummary }) {
  const info = {
    businessName: store.name,
    category: brief.category,
    tagline: store.tagline || undefined,
    aboutTheBusiness: (store.description || '').slice(0, 400) || undefined,
    whatTheOwnerWants: brief.description || undefined,
    brandPersonality: brief.personality?.length ? brief.personality : undefined,
    preferredStyle: brief.style || undefined,
    targetAudience: brief.audience || undefined,
    colourWishes: brief.colors || undefined,
    logoColours: brief.logoColors?.length ? brief.logoColors : undefined,
    city: store.contact?.city || undefined,
    products: productSummary || undefined,
  };
  const parts = [
    mode === 'redesign'
      ? `REDESIGN this business's existing website. First review the current site (analysis), then create ${count} substantially better design variations.`
      : `Create ${count} different website design variations for this business.`,
    `Business brief (JSON):\n${JSON.stringify(info, null, 2)}`,
  ];
  if (mode === 'redesign') {
    parts.push(`Current website design (JSON):\n${JSON.stringify(summarizeDesign(store.design), null, 2)}`);
    parts.push(`Current homepage copy: headline "${store.content?.heroTitle || store.tagline || store.name}", subtitle "${store.content?.heroSubtitle || ''}". Hero photo: ${store.banner ? 'yes' : 'none'}. Logo: ${store.logo ? 'yes' : 'none'}.`);
    if (analysis?.weaknesses?.length) parts.push(`An automatic check found these issues (confirm or add your own):\n- ${analysis.weaknesses.join('\n- ')}`);
  }
  parts.push(`Use these design directions, one per variation, in this order: ${directions.join(', ')}.`);
  if (exclude.length) parts.push(`Do not reuse these design names, and make the new designs clearly different from them: ${exclude.join(', ')}.`);
  if (brief.logo) parts.push('The business logo is attached as an image — take colour and style inspiration from it.');
  return parts.join('\n\n');
}

// ---------- Error classification ----------
function classify(err) {
  const status = err?.status ?? err?.code;
  const msg = String(err?.message || '').toLowerCase();
  if (err?.name === 'AbortError' || err?.name === 'TimeoutError' || msg.includes('timed out') || msg.includes('aborted')) {
    return 'unavailable';
  }
  if (status === 429 || msg.includes('resource_exhausted') || msg.includes('quota')) return 'quota';
  if (status === 401 || status === 403 || msg.includes('api key not valid') || msg.includes('permission_denied')) return 'invalid_key';
  if (status === 404 || (status === 400 && (msg.includes('not found') || msg.includes('not supported')))) return 'model_missing';
  if (status >= 500 || msg.includes('fetch failed') || msg.includes('econn') || msg.includes('enotfound')) return 'unavailable';
  return 'unavailable';
}

/**
 * Asks Gemini for `count` design variations.
 * Tries the configured model first, then the fallback models (each free model
 * has its own quota). Throws AiUnavailableError if none work.
 * @returns {{ variations: object[], model: string }}
 */
export async function requestDesigns({ brief, store, count = 3, exclude = [], mode = 'brief', directions = [], analysis = null, productSummary = null }) {
  if (!config.gemini.apiKey) throw new AiUnavailableError('not_configured', 'GEMINI_API_KEY is not set');
  if (aiCooldownSeconds() > 0) throw new AiUnavailableError('quota', 'Cooling down after a rate-limit response');

  const models = [...new Set([config.gemini.model, ...config.gemini.fallbackModels])].filter(Boolean);
  const parts = [{ text: buildPrompt({ brief, store, count, exclude, mode, directions, analysis, productSummary }) }];
  if (brief.logo) parts.push({ inlineData: { mimeType: brief.logo.mimeType, data: brief.logo.base64 } });

  let lastReason = 'unavailable';
  for (const model of models) {
    try {
      const response = await getClient().models.generateContent({
        model,
        contents: [{ role: 'user', parts }],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 1,
          responseMimeType: 'application/json',
          responseJsonSchema: buildResponseSchema(count, { withAnalysis: mode === 'redesign' }),
          abortSignal: AbortSignal.timeout(config.gemini.timeoutMs),
        },
      });

      if (response?.promptFeedback?.blockReason) {
        throw new AiUnavailableError('blocked', `Request blocked: ${response.promptFeedback.blockReason}`);
      }

      const text = response?.text;
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        lastReason = 'invalid_response';
        console.warn(`[ai] ${model} returned text that is not valid JSON`);
        continue;
      }
      if (!Array.isArray(data?.variations) || data.variations.length === 0) {
        lastReason = 'invalid_response';
        console.warn(`[ai] ${model} returned JSON without variations`);
        continue;
      }
      return { variations: data.variations, analysis: data.analysis || null, model };
    } catch (err) {
      if (err instanceof AiUnavailableError) throw err;
      const reason = classify(err);
      console.warn(`[ai] ${model} failed (${reason}): ${String(err.message).slice(0, 160)}`);
      if (reason === 'invalid_key') throw new AiUnavailableError('invalid_key', 'The Gemini API key was rejected');
      if (reason === 'quota') cooldownUntil = Date.now() + 60 * 1000;
      lastReason = reason === 'model_missing' ? lastReason : reason;
      // try the next model
    }
  }
  throw new AiUnavailableError(lastReason, 'All Gemini models failed');
}
