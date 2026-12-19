// Turns a store (+ its products) into the one data shape every storefront
// template renders. Previews and the live public store go through this same
// function, so what owners preview is exactly what customers see.
//
//  - live store:  real products, real contact details, real copy
//  - preview:     the store's real name/logo/copy/photos when it has them,
//                 and sample products for its category so layouts can be judged
import { Banknote, MessageCircle, MapPin, Mail, Truck, Search, ShoppingBag } from 'lucide-react';
import { getMockContent } from '../../data/mockContent';
import { getCategory, getExperience, CUSTOM_ORDER_CATEGORIES } from '../../data/categories';
import { whatsappLink } from '../../utils/contactLinks';

const shorten = (text = '', max = 170) => (text.length > max ? `${text.slice(0, max).trim()}…` : text);

export function buildStoreData({ store = {}, products = null, live = false }) {
  const mock = getMockContent(store.category);
  const cat = getCategory(store.category);
  const content = store.content || {};
  const isRealStore = Boolean(store._id);
  const usesSamples = !products;

  // Preview-only contact details so the layout can be judged
  const contact = live || store.contact ? store.contact || {} : { phone: '0300 1234567', city: 'Your city' };
  const chat = contact.whatsapp || contact.phone;

  const exp = getExperience(store.category);
  const base = store.slug ? `/store/${store.slug}` : '';

  const items = (products || mock.products).map((p, i) => ({
    id: p._id || `sample-${i}`,
    slug: p.slug || '',
    name: p.name,
    price: p.price,
    compareAtPrice: p.compareAtPrice || null,
    image: p.images?.[0] || p.image || null,
    images: p.images || [],
    icon: p.icon || mock.products[i % mock.products.length].icon,
    category: p.category || p.cat || 'General',
    // null = made to order (no stock count)
    stock: p.madeToOrder ? null : typeof p.stock === 'number' ? p.stock : 10,
    desc: p.description ?? p.desc ?? '',
    specs: p.specs || [],
    options: p.options || [],
    madeToOrder: Boolean(p.madeToOrder),
    leadTime: p.leadTime || '',
    featured: Boolean(p.featured),
  }));

  // Categories in first-seen order, with counts
  const categoryMap = new Map();
  items.forEach((p) => {
    const entry = categoryMap.get(p.category) || { name: p.category, count: 0, icon: p.icon, image: p.image };
    entry.count += 1;
    if (!entry.image && p.image) entry.image = p.image;
    categoryMap.set(p.category, entry);
  });
  const categories = [...categoryMap.values()];

  const featured = (items.some((p) => p.featured) ? items.filter((p) => p.featured) : items).slice(0, 3);
  // Live stores only show real photos; previews fall back to illustrations
  const gallery = content.gallery?.length
    ? content.gallery.map((image) => ({ image }))
    : items.some((p) => p.image)
      ? items.filter((p) => p.image).map((p) => ({ image: p.image }))
      : live
        ? []
        : items.map((p) => ({ icon: p.icon }));
  const shop = store.shop || {};
  const acceptCustom = live ? Boolean(shop.acceptCustomOrders) : CUSTOM_ORDER_CATEGORIES.includes(store.category);

  const name = store.name || 'Your store';
  const description = store.description || (isRealStore ? '' : 'A small local business that cares about every order. Tell your story here — what you make and why customers love it.');
  const hasProducts = items.length > 0;

  const title = content.heroTitle || (isRealStore ? store.tagline || name : store.headline || mock.headline);
  const subtitle = content.heroSubtitle || (isRealStore ? shorten(description) || mock.sub : store.tagline || mock.sub);

  // Only true statements about how this store works
  const highlights = live || isRealStore
    ? [
        { icon: Banknote, title: 'Cash on delivery', text: 'Pay when your order arrives.' },
        shop.deliveryNote && { icon: Truck, title: shop.deliveryFee ? 'Delivery' : 'Free delivery', text: shop.deliveryNote },
        chat && { icon: MessageCircle, title: 'Questions? WhatsApp us', text: acceptCustom ? 'Ask about custom orders any time.' : 'We usually reply quickly.' },
        contact.city && { icon: MapPin, title: `Based in ${contact.city}`, text: `A local ${cat.short.toLowerCase()} business.` },
        !chat && contact.email && { icon: Mail, title: 'Email us', text: contact.email },
      ].filter(Boolean)
    : [
        { icon: Truck, title: 'Delivery in your city', text: 'Quick, careful delivery to your door.' },
        { icon: Banknote, title: 'Cash on delivery', text: 'Pay when your order arrives.' },
        { icon: MessageCircle, title: 'Order on WhatsApp', text: 'Questions or custom orders? Just message us.' },
      ];

  return {
    live,
    usesSamples,
    name,
    logo: store.logo || '',
    category: store.category || 'other',
    categoryLabel: cat.label,
    categoryShort: store.businessType || cat.short,
    description,
    contact,
    social: store.social || {},
    currency: 'Rs',
    announcement: content.announcement || '',
    hero: {
      eyebrow: isRealStore ? [store.businessType || cat.short, contact.city].filter(Boolean).join(' · ') : mock.eyebrow,
      title,
      subtitle,
      image: store.banner || null,
      cta: {
        label: hasProducts ? (isRealStore ? (exp.shop === 'Menu' ? 'See the menu' : exp.shop === 'Services' ? 'See our services' : 'Shop now') : mock.cta) : 'Get in touch',
        href: hasProducts ? '#products' : '#contact',
      },
      secondary: { label: 'Our story', href: '#about' },
    },
    productsTitle: isRealStore && !usesSamples ? exp.products : mock.section,
    products: items,
    categories,
    featured,
    gallery,
    highlights,
    // Ordering on Moldify works the same for every store, so this is always true
    story: [
      { icon: Search, title: 'Choose', text: `Browse ${name} and pick what you love.` },
      { icon: ShoppingBag, title: exp.add, text: 'Add items to your cart and check out in a minute — no account needed.' },
      { icon: Banknote, title: 'Pay on delivery', text: 'Pay in cash when your order arrives.' },
    ],
    promo: acceptCustom
      ? { eyebrow: 'Made just for you', title: exp.custom, text: 'Tell us what you have in mind — we’ll reply with the details and price.', cta: 'Send a request', href: `${base}/custom-order`, external: false }
      : chat
        ? { eyebrow: 'Questions?', title: 'We’re one message away', text: 'Chat with us on WhatsApp — we usually reply quickly.', cta: 'Message on WhatsApp', href: whatsappLink(chat, `Hi ${name}!`), external: true }
        : { eyebrow: 'Get in touch', title: 'We’d love to hear from you', text: 'Questions or feedback — just ask.', cta: 'Contact us', href: '#contact', external: false },
    marquee: [name, store.businessType || cat.label, 'Cash on delivery', acceptCustom ? 'Custom orders' : null, contact.city].filter(Boolean),
    // Shop wiring
    storeId: store._id || null,
    slug: store.slug || '',
    base,
    exp,
    shop,
    acceptCustom,
    chat: chat ? whatsappLink(chat, `Hi ${name}!`) : null,
    productHref: (p) => `${base}/p/${p.slug || p.id}`,
  };
}
