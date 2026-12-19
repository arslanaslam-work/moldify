// Example AI Design Assistant output for the landing page.
// Each is a real design config, the same format the assistant will
// produce in Stage 4.
import { mergeDesign, DEFAULT_DESIGN } from '../utils/design';

const d = (o) => mergeDesign(DEFAULT_DESIGN, o);

export const AI_BRIEFS = [
  {
    id: 'bakery',
    store: { name: 'Crumb & Co.', category: 'bakery', slug: 'crumb-and-co' },
    brief: ['Bakery', 'Warm & cosy', 'Families', 'Handmade feel'],
    variations: [
      {
        name: 'Warm Hearth',
        why: 'Cream and cocoa tones feel fresh-baked and homely.',
        design: d({
          colors: { primary: '#6b3e26', secondary: '#f2b5c4', accent: '#d98e48', background: '#fdf6ec', surface: '#f7e9d7', text: '#3b2418', muted: '#8c6f5e' },
          typography: { headingFont: 'Fraunces', bodyFont: 'Nunito', headingWeight: 600 },
          layout: { hero: 'split', productDisplay: 'grid', nav: 'minimal', card: 'elevated' },
          buttons: { style: 'pill', radius: 40 }, radius: 20,
        }),
      },
      {
        name: 'Pastel Parlour',
        why: 'Soft pinks and round type for a playful, gift-able feel.',
        design: d({
          colors: { primary: '#d4587a', secondary: '#ffd6e0', accent: '#7cc6b6', background: '#fff7f9', surface: '#fde7ee', text: '#4a2633', muted: '#9a7080' },
          typography: { headingFont: 'Quicksand', bodyFont: 'Nunito', headingWeight: 700 },
          layout: { hero: 'centered', productDisplay: 'masonry', nav: 'centered', card: 'bordered' },
          buttons: { style: 'solid', radius: 999 }, radius: 26,
        }),
      },
      {
        name: 'Midnight Cocoa',
        why: 'A rich, premium look for celebration cakes and gifting.',
        design: d({
          colors: { primary: '#e8c48f', secondary: '#4a3326', accent: '#c97b5a', background: '#1e1612', surface: '#2b201a', text: '#f5ebe0', muted: '#b9a593' },
          typography: { headingFont: 'Playfair Display', bodyFont: 'DM Sans', headingWeight: 600 },
          layout: { hero: 'editorial', productDisplay: 'carousel', nav: 'minimal', card: 'flat' },
          buttons: { style: 'outline', radius: 0 }, radius: 4,
        }),
      },
    ],
  },
  {
    id: 'clothing',
    store: { name: 'Thread.', category: 'clothing', slug: 'thread' },
    brief: ['Clothing', 'Minimal & premium', 'Young adults', 'Streetwear'],
    variations: [
      {
        name: 'Gallery White',
        why: 'Lots of white space lets the clothes do the talking.',
        design: d({
          colors: { primary: '#111111', secondary: '#d9d6cf', accent: '#b89b72', background: '#ffffff', surface: '#efeeea', text: '#111111', muted: '#77746f' },
          typography: { headingFont: 'Instrument Serif', bodyFont: 'Inter', headingWeight: 400 },
          layout: { hero: 'curved', productDisplay: 'grid', nav: 'minimal', card: 'flat' },
          buttons: { style: 'pill', radius: 40 }, radius: 2,
        }),
      },
      {
        name: 'Concrete',
        why: 'Bold grotesk type and sharp edges for a street look.',
        design: d({
          colors: { primary: '#ff4d00', secondary: '#1a1a1a', accent: '#c6ff00', background: '#f0efeb', surface: '#e2e0da', text: '#121212', muted: '#5f5d58' },
          typography: { headingFont: 'Syne', bodyFont: 'Inter', headingWeight: 700, headingCase: 'uppercase' },
          layout: { hero: 'editorial', productDisplay: 'grid', nav: 'bold', card: 'flat' },
          buttons: { style: 'solid', radius: 0 }, radius: 0,
        }),
      },
      {
        name: 'Sand Dune',
        why: 'Earthy neutrals for a calm, slow-fashion story.',
        design: d({
          colors: { primary: '#7b5e45', secondary: '#d8c3a5', accent: '#8a9a5b', background: '#f6f1ea', surface: '#ebe2d6', text: '#2e261f', muted: '#85776a' },
          typography: { headingFont: 'Cormorant Garamond', bodyFont: 'Jost', headingWeight: 600 },
          layout: { hero: 'split', productDisplay: 'masonry', nav: 'centered', card: 'flat' },
          buttons: { style: 'outline', radius: 40 }, radius: 14,
        }),
      },
    ],
  },
  {
    id: 'restaurant',
    store: { name: 'Ember & Oak', category: 'restaurant', slug: 'ember-and-oak' },
    brief: ['Restaurant', 'Lively', 'Office crowd', 'Fast delivery'],
    variations: [
      {
        name: 'Firepit',
        why: 'Warm reds and big food imagery spark appetite.',
        design: d({
          colors: { primary: '#b3401f', secondary: '#e9a23b', accent: '#2f4a3a', background: '#fff8f1', surface: '#f6e7d8', text: '#2a1a12', muted: '#7a6152' },
          typography: { headingFont: 'Playfair Display', bodyFont: 'DM Sans', headingWeight: 700 },
          layout: { hero: 'fullBleed', productDisplay: 'list', nav: 'centered', card: 'flat' },
          buttons: { style: 'solid', radius: 4 }, radius: 6,
        }),
      },
      {
        name: 'Fresh Market',
        why: 'Greens and clean type for a healthy, quick-lunch vibe.',
        design: d({
          colors: { primary: '#2f6b3f', secondary: '#f2d16b', accent: '#e76f51', background: '#fbfaf4', surface: '#eaf1e4', text: '#1d2a1f', muted: '#667064' },
          typography: { headingFont: 'Outfit', bodyFont: 'Outfit', headingWeight: 700 },
          layout: { hero: 'split', productDisplay: 'grid', nav: 'minimal', card: 'elevated' },
          buttons: { style: 'pill', radius: 40 }, radius: 18,
        }),
      },
      {
        name: 'Night Kitchen',
        why: 'Dark and moody for evening dining and special menus.',
        design: d({
          colors: { primary: '#f2a541', secondary: '#3a2c25', accent: '#d1495b', background: '#141010', surface: '#221a17', text: '#f4ece4', muted: '#a8998d' },
          typography: { headingFont: 'DM Serif Display', bodyFont: 'DM Sans', headingWeight: 400 },
          layout: { hero: 'centered', productDisplay: 'list', nav: 'centered', card: 'flat' },
          buttons: { style: 'outline', radius: 4 }, radius: 8,
        }),
      },
    ],
  },
];
