// The AI Design Assistant: turns an owner's brief into saved, ready-to-apply
// design variations. Uses Gemini when possible and Moldify's design library
// (fallbackDesigns) when the AI is not configured, busy, or out of quota.
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import config from '../../config/env.js';
import { Theme, Product } from '../../models/index.js';
import { UPLOAD_DIR } from '../../config/upload.js';
import { requestDesigns, AiUnavailableError, aiCooldownSeconds } from './geminiDesigner.js';
import { sanitizeDesign, diversify, sanitizeContent } from '../design/sanitizeDesign.js';
import { analyzeStore, describeChanges } from '../design/analyzeStore.js';
import { DIRECTIONS, CATEGORY_DIRECTIONS } from '../../data/designOptions.js';
import { generateFallbackDesigns } from '../design/fallbackDesigns.js';
import { getPresetForCategory } from '../../data/themePresets.js';

// Gemini's free quotas reset at midnight Pacific time, so our daily count does too
export const quotaDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());

export function usageFor(store) {
  const limit = config.ai.dailyLimitPerStore;
  const used = store.aiUsage?.day === quotaDay() ? store.aiUsage.count : 0;
  return { used, limit, remaining: Math.max(0, limit - used) };
}

const NOTICES = {
  not_configured: 'The AI isn’t connected yet (no Gemini API key on the server), so these designs come from Moldify’s design library, matched to your brief.',
  invalid_key: 'The AI service rejected Moldify’s API key, so these designs come from Moldify’s design library, matched to your brief.',
  quota: 'The free AI quota is used up for now, so these designs come from Moldify’s design library, matched to your brief. Try the AI again later.',
  daily_limit: 'You’ve used today’s AI generations, so these designs come from Moldify’s design library, matched to your brief. Your AI generations reset at midnight (Pacific time).',
  unavailable: 'The AI service is busy or unreachable right now, so these designs come from Moldify’s design library, matched to your brief.',
  invalid_response: 'The AI sent back a design we couldn’t use, so these come from Moldify’s design library, matched to your brief.',
  blocked: 'The AI couldn’t process this request, so these designs come from Moldify’s design library, matched to your brief.',
};

// Reads the store's uploaded logo so Gemini can "see" it (local uploads only)
async function loadLogo(logoUrl) {
  const match = /^\/uploads\/([\w.-]+)$/.exec(logoUrl || '');
  if (!match) return null;
  const file = path.join(UPLOAD_DIR, match[1]);
  if (!file.startsWith(UPLOAD_DIR)) return null;
  const mimeType = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(file).toLowerCase()];
  if (!mimeType) return null;
  try {
    const data = await fs.readFile(file);
    if (data.length > 2 * 1024 * 1024) return null;
    return { mimeType, base64: data.toString('base64') };
  } catch {
    return null;
  }
}

const cleanText = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

// Facts about the catalogue for the AI (no customer data)
async function summarizeProducts(storeId) {
  const products = await Product.find({ store: storeId, isVisible: true }).select('name price category stock specs').limit(80);
  const list = Array.isArray(products) ? products : [];
  const categories = [...new Set(list.map((p) => p.category).filter(Boolean))];
  const prices = list.map((p) => p.price).filter((n) => Number.isFinite(n));
  return {
    count: list.length,
    categories: categories.slice(0, 12),
    priceRange: prices.length ? `Rs ${Math.min(...prices)}–${Math.max(...prices)}` : undefined,
    examples: list.slice(0, 8).map((p) => p.name),
    hasSpecs: list.some((p) => p.specs?.length),
  };
}

// Owner's chosen directions first, then good ones for the category
export function planDirections(category, chosen = [], count = 3) {
  return [...chosen, ...(CATEGORY_DIRECTIONS[category] || CATEGORY_DIRECTIONS.other), ...Object.keys(DIRECTIONS)]
    .filter((d, i, all) => DIRECTIONS[d] && all.indexOf(d) === i)
    .slice(0, count);
}

const cleanList = (list, max, len = 240) =>
  (Array.isArray(list) ? list : []).map((r) => cleanText(r, len)).filter(Boolean).slice(0, max);

/**
 * @param store  Mongoose Store document (owner's store)
 * @param brief  validated brief from the request
 * @param opts   { count, exclude, mode: 'brief' | 'redesign', directions: [] }
 * @returns { mode, source, model, notice, analysis, usage, batch, themes }
 */
export async function generateDesignsForStore(store, brief, { count = 3, exclude = [], mode = 'brief', directions = [] } = {}) {
  const fullBrief = {
    ...brief,
    category: brief.category || store.category,
    logo: brief.useLogo && store.logo ? await loadLogo(store.logo) : null,
  };
  const productSummary = await summarizeProducts(store._id);
  const current = store.toObject ? store.toObject().design : store.design;
  const plan = planDirections(fullBrief.category, directions, count);
  let analysis = mode === 'redesign' ? analyzeStore(store, productSummary.count) : null;

  const usage = usageFor(store);
  let source = 'ai';
  let model = '';
  let reason = null;
  let variations = [];

  if (usage.remaining <= 0) {
    reason = 'daily_limit';
  } else {
    try {
      const ai = await requestDesigns({
        brief: fullBrief, store, count, exclude, mode, directions: plan, analysis, productSummary,
      });
      model = ai.model;
      const base = getPresetForCategory(fullBrief.category).design;

      // Validate & repair every AI design. The page structure must match the
      // direction it claims; anything invalid falls back to safe values.
      const cleaned = ai.variations.slice(0, count).map((v, i) => {
        const direction = DIRECTIONS[v.direction] ? v.direction : plan[i] || plan[0];
        const design = sanitizeDesign(v.design, base).design;
        const allowed = DIRECTIONS[direction].templates;
        if (!allowed.includes(design.layout.template)) design.layout.template = allowed[0];
        return {
          name: cleanText(v.name, 40) || 'Untitled design',
          direction,
          summary: cleanText(v.summary, 240),
          rationale: cleanList(v.rationale, 4),
          changes: cleanList(v.changes, 6),
          content: sanitizeContent(v.content),
          design,
        };
      });
      const designs = diversify(cleaned.map((v) => v.design), cleaned.map((v) => DIRECTIONS[v.direction].templates));
      variations = cleaned.map((v, i) => ({
        ...v,
        design: designs[i],
        changes: v.changes.length >= 2 ? v.changes : describeChanges(current, designs[i], v.direction),
      }));

      if (mode === 'redesign' && ai.analysis) {
        const aiWeak = cleanList(ai.analysis.weaknesses, 6);
        if (aiWeak.length) {
          analysis = {
            summary: cleanText(ai.analysis.summary, 300) || analysis.summary,
            weaknesses: aiWeak,
            strengths: cleanList(ai.analysis.strengths, 4),
            by: 'ai',
          };
        }
      }

      // Count only successful AI generations against the daily cap
      const day = quotaDay();
      store.aiUsage = { day, count: (store.aiUsage?.day === day ? store.aiUsage.count : 0) + 1 };
    } catch (err) {
      reason = err instanceof AiUnavailableError ? err.reason : 'unavailable';
      if (!(err instanceof AiUnavailableError)) console.error('[ai] unexpected error', err);
    }
  }

  // Fallback (or top up if the AI returned fewer designs than asked)
  if (variations.length < count) {
    if (variations.length === 0) source = 'fallback';
    const usedDirections = variations.map((v) => v.direction);
    const extra = generateFallbackDesigns(fullBrief, {
      count: count - variations.length,
      exclude: [...exclude, ...variations.map((v) => v.name)],
      directions: plan.filter((d) => !usedDirections.includes(d)),
      current: mode === 'redesign' ? current : null,
    });
    variations = [...variations, ...extra.map((v) => ({ ...v, fromLibrary: true }))];
  }

  // Remember the brief so the form is pre-filled next time
  store.brand = {
    description: fullBrief.description || '',
    personality: fullBrief.personality || [],
    audience: fullBrief.audience || '',
    style: fullBrief.style || '',
    colors: fullBrief.colors || '',
    useLogo: Boolean(brief.useLogo),
  };
  await store.save();

  // Save every variation to the store's design library
  const batch = crypto.randomUUID();
  const themes = await Theme.insertMany(
    variations.map((v) => ({
      store: store._id,
      name: v.name,
      description: v.summary,
      summary: v.summary,
      rationale: v.rationale,
      changes: v.changes || [],
      direction: v.direction || '',
      content: v.content || undefined,
      source: v.fromLibrary ? 'fallback' : 'ai',
      model: v.fromLibrary ? '' : model,
      design: v.design,
      batch,
      prompt: {
        category: fullBrief.category,
        description: fullBrief.description,
        personality: fullBrief.personality,
        audience: fullBrief.audience,
        style: fullBrief.style,
        colors: fullBrief.colors,
        usedLogo: Boolean(fullBrief.logo),
      },
    }))
  );

  return {
    mode,
    source,
    model,
    notice: reason ? { code: reason, message: NOTICES[reason] || NOTICES.unavailable } : null,
    analysis: analysis ? { by: 'moldify', ...analysis } : null,
    usage: { ...usageFor(store), cooldownSeconds: aiCooldownSeconds() },
    batch,
    themes,
  };
}
