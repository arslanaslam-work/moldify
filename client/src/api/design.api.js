import api from './client';

// The owner's design library and live website design
export const designApi = {
  themes: () => api.get('/design/themes'),
  // applyContent: also use the suggested headline / subtitle that came with the design
  apply: (themeId, { applyContent = false } = {}) => api.post(`/design/themes/${themeId}/apply`, { applyContent }),
  applyPreset: (key) => api.post(`/design/presets/${key}/apply`),
  update: (design) => api.put('/design', { design }), // manual customization
  saveAsTheme: (name) => api.post('/design/themes', { name }),
  history: () => api.get('/design/history'), // earlier versions, newest first
  restore: (index) => api.post('/design/restore', { index }),
  remove: (themeId) => api.delete(`/design/themes/${themeId}`),
};
