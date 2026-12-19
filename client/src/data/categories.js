// Business categories (must match server/src/data/categories.js)
import { UtensilsCrossed, Shirt, CakeSlice, Flower2, Sparkles, Headphones, Store, Gem, Sofa, PenTool, Dumbbell, Briefcase } from 'lucide-react';

export const CATEGORIES = [
  { id: 'restaurant', label: 'Restaurant & café', short: 'Restaurant', icon: UtensilsCrossed, text: 'Menus, dishes and deals' },
  { id: 'clothing', label: 'Clothing & fashion', short: 'Clothing', icon: Shirt, text: 'Collections and new drops' },
  { id: 'bakery', label: 'Bakery & desserts', short: 'Bakery', icon: CakeSlice, text: 'Cakes, bakes and orders' },
  { id: 'crochet', label: 'Crochet & handmade', short: 'Handmade', icon: Flower2, text: 'Crafts made with love' },
  { id: 'beauty', label: 'Beauty & cosmetics', short: 'Beauty', icon: Sparkles, text: 'Skincare and makeup' },
  { id: 'electronics', label: 'Electronics & gadgets', short: 'Electronics', icon: Headphones, text: 'Tech and accessories' },
  { id: 'jewellery', label: 'Jewellery & accessories', short: 'Jewellery', icon: Gem, text: 'Collections and materials' },
  { id: 'home', label: 'Furniture & home décor', short: 'Home', icon: Sofa, text: 'Furniture, décor, made to order' },
  { id: 'stationery', label: 'Stationery & gifts', short: 'Stationery', icon: PenTool, text: 'Notebooks, gifts and craft' },
  { id: 'fitness', label: 'Fitness & wellness', short: 'Fitness', icon: Dumbbell, text: 'Gear, nutrition, coaching' },
  { id: 'services', label: 'Services', short: 'Services', icon: Briefcase, text: 'Salons, tailors, repairs, tutors' },
  { id: 'other', label: 'Something else', short: 'Other', icon: Store, text: 'Any small business' },
];

// Businesses where made-to-order / custom requests are normal (must match the server)
export const CUSTOM_ORDER_CATEGORIES = ['bakery', 'crochet', 'jewellery', 'home', 'services', 'stationery'];

// How each kind of business talks about its products in the storefront
const EXPERIENCE = {
  restaurant: { shop: 'Menu', products: 'Our menu', add: 'Add to order', cart: 'Your order', custom: 'Catering & large orders' },
  clothing: { shop: 'Shop', products: 'The collection', add: 'Add to bag', cart: 'Your bag', custom: 'Custom stitching' },
  bakery: { shop: 'Menu', products: 'Fresh from the oven', add: 'Add to cart', cart: 'Your cart', custom: 'Order a custom cake' },
  crochet: { shop: 'Shop', products: 'Handmade pieces', add: 'Add to cart', cart: 'Your cart', custom: 'Request a custom piece' },
  beauty: { shop: 'Shop', products: 'Our products', add: 'Add to bag', cart: 'Your bag', custom: 'Ask an expert' },
  electronics: { shop: 'Shop', products: 'All products', add: 'Add to cart', cart: 'Your cart', custom: 'Request a product' },
  jewellery: { shop: 'Collection', products: 'The collection', add: 'Add to bag', cart: 'Your bag', custom: 'Design a custom piece' },
  home: { shop: 'Shop', products: 'Pieces for your home', add: 'Add to cart', cart: 'Your cart', custom: 'Request custom furniture' },
  stationery: { shop: 'Shop', products: 'New in', add: 'Add to cart', cart: 'Your cart', custom: 'Custom & bulk orders' },
  fitness: { shop: 'Shop', products: 'Gear & plans', add: 'Add to cart', cart: 'Your cart', custom: 'Ask about coaching' },
  services: { shop: 'Services', products: 'Our services', add: 'Book', cart: 'Your bookings', custom: 'Request a quote' },
  other: { shop: 'Shop', products: 'Our products', add: 'Add to cart', cart: 'Your cart', custom: 'Request a custom order' },
};
export const getExperience = (id) => EXPERIENCE[id] || EXPERIENCE.other;

export const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
