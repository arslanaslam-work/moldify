// The "design config" — the single shape that describes how a storefront looks.
// It is stored on every Store (the live design) and in the Theme collection
// (presets, AI-generated variations and saved designs). The frontend turns it
// into CSS variables + layout choices, so the same object drives the editor,
// the AI previews and the real public storefront.
import mongoose from 'mongoose';
import {
  HERO_STYLES, PRODUCT_DISPLAYS, NAV_STYLES, CARD_STYLES, BUTTON_STYLES, HEADING_WEIGHTS,
  HEADING_CASES, SECTION_TYPES, DEFAULT_SECTIONS, TEMPLATES, BACKGROUNDS, IMAGE_STYLES, SPACINGS, BORDERS, DECORATIONS,
} from '../../data/designOptions.js';

export {
  HERO_STYLES, PRODUCT_DISPLAYS, NAV_STYLES, BUTTON_STYLES, CARD_STYLES,
};

const hex = {
  type: String,
  match: [/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, 'Colours must be hex values like #1a1a1a'],
};

const designSchema = new mongoose.Schema(
  {
    colors: {
      primary: { ...hex, default: '#111111' },
      secondary: { ...hex, default: '#6b6b6b' },
      accent: { ...hex, default: '#c4522c' },
      background: { ...hex, default: '#ffffff' },
      surface: { ...hex, default: '#f4f4f2' },
      text: { ...hex, default: '#141414' },
      muted: { ...hex, default: '#6f6f6f' },
    },
    typography: {
      headingFont: { type: String, default: 'Instrument Serif' },
      bodyFont: { type: String, default: 'Plus Jakarta Sans' },
      headingWeight: { type: Number, enum: HEADING_WEIGHTS, default: 400 },
      headingCase: { type: String, enum: HEADING_CASES, default: 'normal' },
    },
    layout: {
      // Page structure; missing on old designs -> 'classic' (the original look)
      template: { type: String, enum: TEMPLATES, default: 'classic' },
      hero: { type: String, enum: HERO_STYLES, default: 'centered' },
      productDisplay: { type: String, enum: PRODUCT_DISPLAYS, default: 'grid' },
      nav: { type: String, enum: NAV_STYLES, default: 'minimal' },
      card: { type: String, enum: CARD_STYLES, default: 'flat' },
      sections: {
        type: [{ type: String, enum: SECTION_TYPES }],
        default: () => [...DEFAULT_SECTIONS],
      },
    },
    buttons: {
      style: { type: String, enum: BUTTON_STYLES, default: 'solid' },
      radius: { type: Number, min: 0, max: 40, default: 8 },
    },
    radius: { type: Number, min: 0, max: 32, default: 12 }, // cards & images
    // Visual identity
    style: {
      background: { type: String, enum: BACKGROUNDS, default: 'plain' },
      imageStyle: { type: String, enum: IMAGE_STYLES, default: 'rounded' },
      spacing: { type: String, enum: SPACINGS, default: 'comfortable' },
      borders: { type: String, enum: BORDERS, default: 'none' },
      decoration: { type: String, enum: DECORATIONS, default: 'none' },
    },
  },
  { _id: false }
);

export default designSchema;
