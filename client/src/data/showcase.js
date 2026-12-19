// Example storefronts shown on the landing page.
// They show how differently Moldify stores can look. Store names are
// made-up examples, labelled as such on the page.

export const SHOWCASE = [
  {
    id: 'clothing',
    label: 'Clothing',
    store: { name: 'Thread.', slug: 'thread', category: 'clothing' },
    styleName: 'Editorial minimal',
    design: {
      colors: { primary: '#111111', secondary: '#8a8a85', accent: '#b89b72', background: '#ffffff', surface: '#efeeea', text: '#111111', muted: '#77746f' },
      typography: { headingFont: 'Instrument Serif', bodyFont: 'Inter', headingWeight: 400 },
      layout: { hero: 'curved', productDisplay: 'grid', nav: 'minimal', card: 'flat' },
      buttons: { style: 'pill', radius: 40 },
      radius: 2,
    },
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    store: { name: 'Ember & Oak', slug: 'ember-and-oak', category: 'restaurant' },
    styleName: 'Warm & bold',
    design: {
      colors: { primary: '#b3401f', secondary: '#e9a23b', accent: '#2f4a3a', background: '#fff8f1', surface: '#f6e7d8', text: '#2a1a12', muted: '#7a6152' },
      typography: { headingFont: 'Playfair Display', bodyFont: 'DM Sans', headingWeight: 700 },
      layout: { hero: 'fullBleed', productDisplay: 'list', nav: 'centered', card: 'flat' },
      buttons: { style: 'solid', radius: 4 },
      radius: 6,
    },
  },
  {
    id: 'bakery',
    label: 'Bakery',
    store: { name: 'Crumb & Co.', slug: 'crumb-and-co', category: 'bakery' },
    styleName: 'Sweet & soft',
    design: {
      colors: { primary: '#6b3e26', secondary: '#f2b5c4', accent: '#d98e48', background: '#fdf6ec', surface: '#f7e9d7', text: '#3b2418', muted: '#8c6f5e' },
      typography: { headingFont: 'Fraunces', bodyFont: 'Nunito', headingWeight: 600 },
      layout: { hero: 'split', productDisplay: 'grid', nav: 'minimal', card: 'elevated' },
      buttons: { style: 'pill', radius: 40 },
      radius: 20,
    },
  },
  {
    id: 'crochet',
    label: 'Handmade',
    store: { name: 'Loop Studio', slug: 'loop-studio', category: 'crochet' },
    styleName: 'Playful pastel',
    design: {
      colors: { primary: '#7a5c99', secondary: '#9cc5a1', accent: '#f0a37f', background: '#fbf7f2', surface: '#efe6f5', text: '#3a3042', muted: '#857a8c' },
      typography: { headingFont: 'Quicksand', bodyFont: 'Nunito', headingWeight: 700 },
      layout: { hero: 'centered', productDisplay: 'masonry', nav: 'centered', card: 'bordered' },
      buttons: { style: 'solid', radius: 999 },
      radius: 24,
    },
  },
  {
    id: 'beauty',
    label: 'Beauty',
    store: { name: 'Bloom Ritual', slug: 'bloom-ritual', category: 'beauty' },
    styleName: 'Elegant blush',
    design: {
      colors: { primary: '#9b4d5c', secondary: '#e8c4bd', accent: '#c9a66b', background: '#fbf3f1', surface: '#f3e1dc', text: '#3d2327', muted: '#8f6f72' },
      typography: { headingFont: 'Cormorant Garamond', bodyFont: 'Jost', headingWeight: 600, headingCase: 'normal' },
      layout: { hero: 'editorial', productDisplay: 'carousel', nav: 'minimal', card: 'flat' },
      buttons: { style: 'outline', radius: 0 },
      radius: 0,
    },
  },
  {
    id: 'electronics',
    label: 'Electronics',
    store: { name: 'Voltline', slug: 'voltline', category: 'electronics' },
    styleName: 'Dark tech',
    design: {
      colors: { primary: '#3b82f6', secondary: '#22d3ee', accent: '#a3e635', background: '#0d1117', surface: '#161b22', text: '#e6edf3', muted: '#8b949e' },
      typography: { headingFont: 'Space Grotesk', bodyFont: 'Inter', headingWeight: 700 },
      layout: { hero: 'split', productDisplay: 'grid', nav: 'bold', card: 'bordered' },
      buttons: { style: 'solid', radius: 8 },
      radius: 10,
    },
  },
];
