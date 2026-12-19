// The customer's cart, kept in this browser per store (key: store id), so a
// cart from one store can never end up in another store's checkout. The
// server re-checks every item, price and stock when the order is placed.
import { useSyncExternalStore } from 'react';

const KEY = (storeId) => `moldify_cart_${storeId}`;
const ADDED_EVENT = 'moldify:cart-added';
const listeners = new Set();
const cache = new Map(); // storeId -> { raw, lines }

const readRaw = (storeId) => {
  try {
    return localStorage.getItem(KEY(storeId)) || '[]';
  } catch {
    return '[]';
  }
};

function snapshot(storeId) {
  if (!storeId) return EMPTY;
  const raw = readRaw(storeId);
  const hit = cache.get(storeId);
  if (hit && hit.raw === raw) return hit.lines;
  let lines;
  try {
    lines = JSON.parse(raw);
    if (!Array.isArray(lines)) lines = [];
  } catch {
    lines = [];
  }
  cache.set(storeId, { raw, lines });
  return lines;
}
const EMPTY = [];

function write(storeId, lines) {
  try {
    localStorage.setItem(KEY(storeId), JSON.stringify(lines));
  } catch {
    /* private mode: the cart still works until the page is closed */
    cache.set(storeId, { raw: JSON.stringify(lines), lines });
  }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  const onStorage = (e) => e.key?.startsWith('moldify_cart_') && fn();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
};

export const lineKey = (productId, options = {}) =>
  `${productId}#${Object.keys(options)
    .sort()
    .map((k) => `${k}=${options[k]}`)
    .join('|')}`;

export const cartActions = (storeId) => ({
  // product: { id, slug, name, price, image, stock (null = made to order), madeToOrder }
  add(product, quantity = 1, options = {}) {
    const lines = [...snapshot(storeId)];
    const key = lineKey(product.id, options);
    const max = product.madeToOrder || product.stock == null ? 99 : Math.min(99, product.stock);
    const existing = lines.find((l) => l.key === key);
    if (existing) existing.quantity = Math.min(max, existing.quantity + quantity);
    else {
      lines.push({
        key, productId: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image || '',
        options, quantity: Math.min(max, quantity), max, madeToOrder: Boolean(product.madeToOrder),
      });
    }
    write(storeId, lines);
    window.dispatchEvent(new CustomEvent(ADDED_EVENT, { detail: { storeId, name: product.name } }));
  },
  setQuantity(key, quantity) {
    write(
      storeId,
      snapshot(storeId).map((l) => (l.key === key ? { ...l, quantity: Math.max(1, Math.min(l.max || 99, quantity)) } : l))
    );
  },
  remove(key) {
    write(storeId, snapshot(storeId).filter((l) => l.key !== key));
  },
  clear() {
    write(storeId, []);
  },
});

export function useCart(storeId) {
  const lines = useSyncExternalStore(subscribe, () => snapshot(storeId), () => EMPTY);
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = lines.reduce((n, l) => n + l.price * l.quantity, 0);
  return { lines, count, subtotal, ...cartActions(storeId) };
}

export const CART_ADDED_EVENT = ADDED_EVENT;
