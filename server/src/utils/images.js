// Only our own uploads (or https URLs, e.g. Cloudinary later) are accepted as images
export const isImageUrl = (url) => url === '' || /^\/uploads\/[\w.-]+$/.test(url) || /^https:\/\//.test(url);
