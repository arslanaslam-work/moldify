// Small colour helpers (no libraries): parsing, mixing and WCAG contrast.

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

// "#ABC" / "abc" / "#aabbcc" -> "#aabbcc" (or null if not a colour)
export function normalizeHex(value) {
  if (typeof value !== 'string') return null;
  const m = value.trim().match(HEX_RE);
  if (!m) return null;
  let h = m[1].toLowerCase();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return `#${h}`;
}

const toRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;

// Mix two colours: amount 0 = a, 1 = b
export const mix = (a, b, amount) => {
  const [x, y] = [toRgb(a), toRgb(b)];
  return toHex(x.map((v, i) => v + (y[i] - v) * amount));
};

export function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

export const isDark = (hex) => luminance(hex) < 0.2;

// HSL saturation (0–1), used to pick the most "colourful" logo colour
export function saturation(hex) {
  const [r, g, b] = toRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return 0;
  return l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
}

/**
 * Moves `color` toward black or white (whichever works against `against`)
 * until the contrast ratio reaches `target`. Keeps the hue where possible.
 */
export function ensureContrast(color, against, target) {
  if (contrast(color, against) >= target) return color;
  const toward = isDark(against) || luminance(against) < 0.4 ? '#ffffff' : '#000000';
  for (let step = 0.1; step <= 1.0001; step += 0.1) {
    const candidate = mix(color, toward, step);
    if (contrast(candidate, against) >= target) return candidate;
  }
  return toward;
}
