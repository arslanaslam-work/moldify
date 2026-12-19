// The owner's design library and live design (apply, customize, save).
import { Theme } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { sanitizeDesign } from '../services/design/sanitizeDesign.js';

const HISTORY_LIMIT = 10;

// Saves the current live design (and headline copy) before it is replaced
function pushHistory(store, label) {
  const c = store.content || {};
  const entry = {
    design: store.toObject().design,
    content: { heroTitle: c.heroTitle || '', heroSubtitle: c.heroSubtitle || '', announcement: c.announcement || '' },
    label,
    at: new Date(),
  };
  store.designHistory = [entry, ...(store.designHistory || [])].slice(0, HISTORY_LIMIT);
}
import { THEME_PRESETS } from '../data/themePresets.js';

const findMyTheme = async (store, id) => {
  const theme = await Theme.findOne({ _id: id, store: store._id });
  if (!theme) throw new ApiError(404, 'Design not found');
  return theme;
};

// GET /api/design/themes — newest first
export const listThemes = async (req, res) => {
  const themes = await Theme.find({ store: req.store._id }).sort({ createdAt: -1 }).limit(60);
  res.json({ success: true, themes, activeTheme: req.store.activeTheme });
};

// POST /api/design/themes/:id/apply { applyContent? } — put a saved design live.
// The previous design is kept in history so the owner can undo.
export const applyTheme = async (req, res) => {
  const theme = await findMyTheme(req.store, req.params.id);
  const { design } = sanitizeDesign(theme.toObject().design, req.store.toObject().design);
  pushHistory(req.store, `Before applying “${theme.name}”`);
  req.store.design = design;
  const suggested = theme.content || {};
  if (req.body?.applyContent && (suggested.heroTitle || suggested.heroSubtitle)) {
    if (suggested.heroTitle) req.store.set('content.heroTitle', suggested.heroTitle);
    if (suggested.heroSubtitle) req.store.set('content.heroSubtitle', suggested.heroSubtitle);
    if (suggested.announcement) req.store.set('content.announcement', suggested.announcement);
  }
  req.store.activeTheme = theme._id;
  req.store.designCustomized = false;
  await req.store.save();
  res.json({ success: true, store: req.store, theme });
};

// POST /api/design/presets/:key/apply — start again from a predefined theme
export const applyPreset = async (req, res) => {
  const preset = THEME_PRESETS.find((p) => p.key === req.params.key);
  if (!preset) throw new ApiError(404, 'Preset not found');
  pushHistory(req.store, `Before switching to the ${preset.name} starter theme`);
  req.store.design = sanitizeDesign(preset.design, preset.design).design;
  req.store.activeTheme = null;
  req.store.presetKey = preset.key;
  req.store.designCustomized = false;
  await req.store.save();
  res.json({ success: true, store: req.store });
};

// PUT /api/design — save manual customizations { design }
export const updateDesign = async (req, res) => {
  const { design, fixes } = sanitizeDesign(req.body.design, req.store.toObject().design);
  if (JSON.stringify(design) !== JSON.stringify(req.store.toObject().design)) pushHistory(req.store, 'Before your manual edits');
  req.store.design = design;
  req.store.designCustomized = true;
  await req.store.save();
  res.json({ success: true, store: req.store, fixes });
};

// POST /api/design/themes — save the current live design to the library { name }
export const saveCurrentAsTheme = async (req, res) => {
  const theme = await Theme.create({
    store: req.store._id,
    name: req.body.name.trim(),
    summary: 'Saved from your customized design.',
    source: 'manual',
    design: req.store.toObject().design,
  });
  req.store.activeTheme = theme._id;
  req.store.designCustomized = false;
  await req.store.save();
  res.status(201).json({ success: true, theme, store: req.store });
};

// DELETE /api/design/themes/:id
export const deleteTheme = async (req, res) => {
  const theme = await findMyTheme(req.store, req.params.id);
  await theme.deleteOne();
  if (String(req.store.activeTheme) === String(theme._id)) {
    req.store.activeTheme = null; // the live design itself stays as it is
    await req.store.save();
  }
  res.json({ success: true });
};

// GET /api/design/history — previous designs, newest first
export const listHistory = async (req, res) => {
  const history = (req.store.designHistory || []).map((h, index) => ({
    index, label: h.label, at: h.at, design: h.design, content: h.content,
  }));
  res.json({ success: true, history });
};

// POST /api/design/restore { index = 0 } — bring back a previous design.
// The design being replaced goes into history too, so a restore can be undone.
export const restoreDesign = async (req, res) => {
  const index = Number.isInteger(req.body?.index) ? req.body.index : 0;
  const history = [...(req.store.designHistory || [])];
  const entry = history[index];
  if (!entry) throw new ApiError(404, 'There is no earlier design to restore');

  history.splice(index, 1);
  req.store.designHistory = history;
  pushHistory(req.store, 'Before restoring an earlier design');
  req.store.design = sanitizeDesign(entry.toObject ? entry.toObject().design : entry.design, req.store.toObject().design).design;
  const c = entry.content || {};
  ['heroTitle', 'heroSubtitle', 'announcement'].forEach((k) => req.store.set(`content.${k}`, c[k] || ''));
  req.store.activeTheme = null;
  req.store.designCustomized = true;
  await req.store.save();
  res.json({ success: true, store: req.store });
};
