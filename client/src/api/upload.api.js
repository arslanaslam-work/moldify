import api from './client';

export const uploadApi = {
  // Sends one image as multipart/form-data. Returns { url }
  image: (file) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/uploads/image', form);
  },
};
