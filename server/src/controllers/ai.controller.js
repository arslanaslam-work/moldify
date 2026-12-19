import config from '../config/env.js';
import { generateDesignsForStore, usageFor } from '../services/ai/designAssistant.js';
import { aiCooldownSeconds } from '../services/ai/geminiDesigner.js';
import { analyzeStore } from '../services/design/analyzeStore.js';
import { DIRECTIONS, CATEGORY_DIRECTIONS } from '../data/designOptions.js';
import { Product } from '../models/index.js';

// GET /api/ai/status — is the AI connected, and how many generations are left today?
export const getStatus = async (req, res) => {
  res.json({
    success: true,
    aiConfigured: Boolean(config.gemini.apiKey),
    model: config.gemini.model,
    usage: { ...usageFor(req.store), cooldownSeconds: aiCooldownSeconds() },
    brief: req.store.brand,
    directions: Object.entries(DIRECTIONS).map(([key, d]) => ({ key, label: d.label, templates: d.templates })),
    recommendedDirections: CATEGORY_DIRECTIONS[req.store.category] || CATEGORY_DIRECTIONS.other,
  });
};

// GET /api/ai/review — quick automatic review of the current website (no AI quota used)
export const reviewCurrent = async (req, res) => {
  const count = await Product.countDocuments({ store: req.store._id, isVisible: true });
  res.json({ success: true, analysis: { by: 'moldify', ...analyzeStore(req.store, count) } });
};

// POST /api/ai/generate  { brief, count?, exclude? }
export const generate = async (req, res) => {
  const { brief = {}, count = 3, exclude = [], mode = 'brief', directions = [] } = req.body;
  const result = await generateDesignsForStore(req.store, brief, { count, exclude, mode, directions });
  res.status(201).json({ success: true, ...result });
};
