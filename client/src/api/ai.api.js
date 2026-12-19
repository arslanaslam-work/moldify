import api from './client';

// AI Design Assistant (the Gemini key stays on the server)
export const aiApi = {
  status: () => api.get('/ai/status'),
  // body: { brief: { description, category, personality[], style, audience, colors, useLogo, logoColors[] }, count, exclude[] }
  // also: mode 'brief' | 'redesign', directions[] (up to 3 direction keys)
  generate: (body) => api.post('/ai/generate', body),
  review: () => api.get('/ai/review'), // weaknesses / strengths of the current storefront
};
