import api from './client';

export const contactApi = {
  submit: (email) => api.post('/contact', { email }),
};
