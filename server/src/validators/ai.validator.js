import { BUSINESS_CATEGORIES } from '../data/categories.js';
import { DIRECTION_KEYS } from '../data/designOptions.js';

const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const isShortString = (v, max) => v === undefined || (typeof v === 'string' && v.length <= max);

export const generateValidator = (body) => {
  const errors = [];
  const { brief = {}, count, exclude, mode, directions } = body;
  if (mode !== undefined && !['brief', 'redesign'].includes(mode)) errors.push('mode must be "brief" or "redesign"');
  if (directions !== undefined && (!Array.isArray(directions) || directions.length > 3 || directions.some((d) => !DIRECTION_KEYS.includes(d)))) {
    errors.push('Choose up to 3 design directions');
  }

  if (brief === null || typeof brief !== 'object' || Array.isArray(brief)) return ['brief must be an object'];
  if (brief.category !== undefined && !BUSINESS_CATEGORIES.includes(brief.category)) errors.push('Unknown business category');
  if (!isShortString(brief.description, 500)) errors.push('Description must be 500 characters or fewer');
  if (!isShortString(brief.style, 60)) errors.push('Style must be 60 characters or fewer');
  if (!isShortString(brief.audience, 150)) errors.push('Audience must be 150 characters or fewer');
  if (!isShortString(brief.colors, 150)) errors.push('Colour wishes must be 150 characters or fewer');
  if (brief.personality !== undefined) {
    if (!Array.isArray(brief.personality) || brief.personality.length > 6 || brief.personality.some((p) => !isShortString(p, 30))) {
      errors.push('Choose up to 6 personality words');
    }
  }
  if (brief.logoColors !== undefined && (!Array.isArray(brief.logoColors) || brief.logoColors.length > 6 || !brief.logoColors.every(isHex))) {
    errors.push('logoColors must be up to 6 hex colours');
  }
  if (brief.useLogo !== undefined && typeof brief.useLogo !== 'boolean') errors.push('useLogo must be true or false');
  if (count !== undefined && (!Number.isInteger(count) || count < 1 || count > 4)) errors.push('count must be between 1 and 4');
  if (exclude !== undefined && (!Array.isArray(exclude) || exclude.length > 40 || exclude.some((n) => !isShortString(n, 60)))) {
    errors.push('exclude must be a list of design names');
  }
  return errors;
};

export const themeNameValidator = ({ name }) =>
  typeof name === 'string' && name.trim() && name.trim().length <= 40 ? [] : ['Give the design a name (up to 40 characters)'];

export const designBodyValidator = ({ design }) =>
  design && typeof design === 'object' && !Array.isArray(design) ? [] : ['design must be an object'];
