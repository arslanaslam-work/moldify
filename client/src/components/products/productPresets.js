// Category-appropriate suggestions for the product editor
export const OPTION_PRESETS = {
  restaurant: [{ name: 'Portion', values: ['Half', 'Full'] }, { name: 'Spice level', values: ['Mild', 'Medium', 'Hot'] }],
  clothing: [{ name: 'Size', values: ['XS', 'S', 'M', 'L', 'XL'] }, { name: 'Colour', values: ['Black', 'White'] }],
  bakery: [{ name: 'Size', values: ['1 lb', '2 lb', '3 lb'] }, { name: 'Flavour', values: ['Chocolate', 'Vanilla'] }],
  crochet: [{ name: 'Colour', values: ['Pink', 'Blue', 'Cream'] }, { name: 'Size', values: ['Small', 'Medium', 'Large'] }],
  beauty: [{ name: 'Size', values: ['30 ml', '50 ml', '100 ml'] }, { name: 'Shade', values: ['Light', 'Medium', 'Deep'] }],
  electronics: [{ name: 'Colour', values: ['Black', 'White'] }, { name: 'Storage', values: ['128 GB', '256 GB'] }],
  jewellery: [{ name: 'Material', values: ['Silver', 'Gold-plated'] }, { name: 'Size', values: ['6', '7', '8'] }],
  home: [{ name: 'Finish', values: ['Natural', 'Walnut', 'Black'] }, { name: 'Size', values: ['Small', 'Large'] }],
  stationery: [{ name: 'Colour', values: ['Sage', 'Blush', 'Ink'] }, { name: 'Size', values: ['A5', 'A4'] }],
  fitness: [{ name: 'Size', values: ['S', 'M', 'L'] }, { name: 'Weight', values: ['5 kg', '10 kg'] }],
  services: [{ name: 'Duration', values: ['30 min', '60 min'] }, { name: 'Location', values: ['At your home', 'At our place'] }],
  other: [{ name: 'Size', values: ['Small', 'Medium', 'Large'] }, { name: 'Colour', values: ['Black', 'White'] }],
};

export const SPEC_PRESETS = {
  restaurant: ['Serves', 'Ingredients'],
  clothing: ['Fabric', 'Fit', 'Care'],
  bakery: ['Serves', 'Ingredients', 'Contains'],
  crochet: ['Yarn', 'Size', 'Care'],
  beauty: ['Skin type', 'Key ingredients', 'Volume'],
  electronics: ['Battery', 'Connectivity', 'Warranty', 'Weight'],
  jewellery: ['Material', 'Stones', 'Weight'],
  home: ['Material', 'Dimensions', 'Finish'],
  stationery: ['Pages', 'Paper', 'Size'],
  fitness: ['Weight', 'Material', 'Includes'],
  services: ['Duration', 'Includes', 'Area'],
  other: ['Material', 'Size'],
};

export const MADE_TO_ORDER_DEFAULT = ['bakery', 'crochet', 'home', 'services'];
