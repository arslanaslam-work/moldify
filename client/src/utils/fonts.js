// Loads Google Fonts on demand, so storefront designs can use many fonts
// without the landing page downloading all of them up front.

// Axis spec per font (Google Fonts rejects weights a font doesn't have)
const FONT_AXES = {
  'Instrument Serif': 'ital@0;1',
  'DM Serif Display': 'ital@0;1',
  'Plus Jakarta Sans': 'wght@400;500;600;700',
  Inter: 'wght@400;500;600;700',
  'DM Sans': 'wght@400;500;700',
  Poppins: 'wght@400;500;600;700',
  Nunito: 'wght@400;600;700',
  Quicksand: 'wght@400;500;600;700',
  Jost: 'wght@400;500;600',
  'Space Grotesk': 'wght@400;500;700',
  Outfit: 'wght@400;500;600;700',
  Syne: 'wght@400;600;700',
  'Playfair Display': 'wght@400;600;700',
  Fraunces: 'wght@400;600;700',
  'Cormorant Garamond': 'wght@400;500;600;700',
  Lora: 'wght@400;600;700',
};

// Fonts offered in the customization tools (more can be added any time)
export const FONT_OPTIONS = Object.keys(FONT_AXES);

const loaded = new Set(['Instrument Serif', 'Plus Jakarta Sans']); // already in index.html

export function loadFonts(families = []) {
  if (typeof document === 'undefined') return;
  families.filter(Boolean).forEach((family) => {
    if (loaded.has(family)) return;
    loaded.add(family);
    const axis = FONT_AXES[family];
    const name = family.trim().replace(/ /g, '+');
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${name}${axis ? `:${axis}` : ''}&display=swap`;
    document.head.appendChild(link);
  });
}

// CSS font-family value with sensible fallbacks
export function fontStack(family = '') {
  const serif = ['Instrument Serif', 'DM Serif Display', 'Playfair Display', 'Fraunces', 'Cormorant Garamond', 'Lora'];
  return `'${family}', ${serif.includes(family) ? 'Georgia, serif' : 'system-ui, sans-serif'}`;
}
