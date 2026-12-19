// Finds the main colours in a logo image using a <canvas> (no libraries).
// Ignores transparent, near-white and near-black pixels, groups similar
// colours, and returns up to `max` hex colours, most common first.
export function extractLogoColors(src, max = 4) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const buckets = new Map();
        for (let i = 0; i < data.length; i += 4) {
          const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
          if (a < 128) continue;
          const max3 = Math.max(r, g, b);
          const min3 = Math.min(r, g, b);
          if (max3 > 240 && min3 > 225) continue; // near white
          if (max3 < 22) continue; // near black
          const key = `${r >> 4},${g >> 4},${b >> 4}`; // 16 levels per channel
          const bucket = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
          bucket.n += 1;
          bucket.r += r;
          bucket.g += g;
          bucket.b += b;
          buckets.set(key, bucket);
        }

        const toHex = (v) => Math.round(v).toString(16).padStart(2, '0');
        const colors = [...buckets.values()]
          .sort((x, y) => y.n - x.n)
          .map((c) => `#${toHex(c.r / c.n)}${toHex(c.g / c.n)}${toHex(c.b / c.n)}`);

        // Drop colours that are almost the same as one already picked
        const distinct = [];
        const dist = (a, b) => {
          const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
          const [x, y] = [p(a), p(b)];
          return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
        };
        colors.forEach((c) => {
          if (distinct.length < max && distinct.every((d) => dist(c, d) > 48)) distinct.push(c);
        });
        resolve(distinct);
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}
